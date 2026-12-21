<?php

namespace App\Http\Controllers;

use App\Enums\EstadoCredito;
use App\Http\Requests\StoreCreditoRequest;
use App\Http\Requests\UpdateCreditoRequest;
use App\Http\Requests\AprobarCreditoRequest;
use App\Http\Requests\SimularCreditoRequest;
use App\Models\Cliente;
use App\Models\Credito;
use App\Services\AmortizacionService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use InvalidArgumentException;
use App\Support\FechaNegocio;

class CreditoController extends Controller
{
    public function __construct(
        private readonly AmortizacionService $amortizacion
    ) {}

    // ==========================================
    // SEGURIDAD
    // ==========================================

    private function verificarAcceso(
        Request $request,
        array $roles
    ): void {

        $user = $request->user('api');

        abort_unless(
            $user
            && $user->activo
            && in_array(
                $user->role?->nombre,
                $roles,
                true
            ),
            403,
            'No tiene permisos para esta operación.'
        );
    }

    private function verificarConsulta(
        Request $request,
        Credito $credito
    ): void {

        $this->verificarAcceso(
            $request,
            ['ADMIN', 'PRODUCCION', 'GESTOR']
        );

        $user = $request->user('api');

        if ($user->role?->nombre === 'GESTOR') {

            abort_unless(
                $credito->cliente()
                    ->where('gestor_id', $user->id)
                    ->exists(),
                403,
                'No tiene acceso a este crédito.'
            );
        }
    }

    // ==========================================
    // LISTAR CRÉDITOS
    // ==========================================

    public function index(
        Request $request
    ): JsonResponse {

        $this->verificarAcceso(
            $request,
            ['ADMIN', 'PRODUCCION', 'GESTOR']
        );

        $filtros = $request->validate([
            'search' => ['nullable', 'string', 'max:150'],
            'estado' => [
                'nullable',
                Rule::enum(EstadoCredito::class)
            ],
            'cliente_id' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
            'page' => ['nullable', 'integer', 'min:1']
        ]);

        $user = $request->user('api');

        $query = Credito::query()->with([
            'cliente',
            'creador:id,name,username',
            'aprobador:id,name,username'
        ]);

        if ($user->role?->nombre === 'GESTOR') {

            $query->whereHas(
                'cliente',
                fn ($q) => $q->where(
                    'gestor_id',
                    $user->id
                )
            );
        }

        if (!empty($filtros['search'])) {

            $search = '%' . trim(
                    $filtros['search']
                ) . '%';

            $query->where(function ($q) use ($search) {

                $q->where('codigo', 'ilike', $search)

                    ->orWhereHas(
                        'cliente',
                        function ($cliente) use ($search) {

                            $cliente
                                ->where('nombres', 'ilike', $search)
                                ->orWhere('apellidos', 'ilike', $search)
                                ->orWhere('razon_social', 'ilike', $search)
                                ->orWhere('documento', 'ilike', $search);
                        }
                    );
            });
        }

        if (!empty($filtros['estado'])) {

            $query->where(
                'estado',
                $filtros['estado']
            );
        }

        if (!empty($filtros['cliente_id'])) {

            $query->where(
                'cliente_id',
                $filtros['cliente_id']
            );
        }

        return response()->json(
            $query
                ->orderByDesc('id')
                ->paginate($filtros['per_page'] ?? 15)
                ->withQueryString()
        );
    }

    // ==========================================
    // CONSULTAR CRÉDITO
    // ==========================================

    public function show(
        Request $request,
        Credito $credito
    ): JsonResponse {

        $this->verificarConsulta(
            $request,
            $credito
        );

        return response()->json(
            $credito->load([
                'cliente',
                'creador:id,name,username',
                'aprobador:id,name,username',
                'cuotas'
            ])
        );
    }

    // ==========================================
    // SIMULAR CRÉDITO
    // ==========================================

    public function simular(
        SimularCreditoRequest $request
    ): JsonResponse {

        $data = $request->validated();

        $resultado = $this->calcularAmortizacion(
            (string) $data['monto'],
            (string) $data['tasa_interes'],
            (int) $data['plazo_meses'],
            $data['fecha_primer_pago']
        );

        return response()->json($resultado);
    }

    // ==========================================
    // REGISTRAR SOLICITUD
    // ==========================================

    public function store(
        StoreCreditoRequest $request
    ): JsonResponse {

        $data = $request->validated();

        $credito = DB::transaction(
            function () use ($data, $request) {

                $cliente = Cliente::query()
                    ->lockForUpdate()
                    ->findOrFail($data['cliente_id']);

                if (!$cliente->activo) {

                    throw ValidationException::withMessages([
                        'cliente_id' =>
                            'El cliente está inactivo.'
                    ]);
                }

                return Credito::create([
                    'codigo' => 'CR-' . Str::ulid(),
                    'cliente_id' => $cliente->id,
                    'monto' => $data['monto'],
                    'tasa_interes' => $data['tasa_interes'],
                    'plazo_meses' => $data['plazo_meses'],
                    'fecha_solicitud' => FechaNegocio::hoy(),
                    'observaciones' => $data['observaciones'] ?? null,
                    'estado' => EstadoCredito::PENDIENTE,
                    'creado_por' => $request->user('api')->id,
                    'activo' => true
                ]);
            }
        );

        return response()->json(
            $credito->load('cliente'),
            201
        );
    }

    // ==========================================
    // EDITAR SOLICITUD
    // ==========================================

    public function update(
        UpdateCreditoRequest $request,
        Credito $credito
    ): JsonResponse {

        $data = $request->validated();

        $actualizado = DB::transaction(
            function () use ($credito, $data) {

                $actual = Credito::query()
                    ->lockForUpdate()
                    ->findOrFail($credito->id);

                abort_unless(
                    $actual->puedeEditar(),
                    409,
                    'Solo se pueden editar créditos pendientes.'
                );

                $actual->update([
                    'monto' => $data['monto'],
                    'tasa_interes' => $data['tasa_interes'],
                    'plazo_meses' => $data['plazo_meses'],
                    'observaciones' => $data['observaciones']
                        ?? $actual->observaciones
                ]);

                return $actual->refresh();
            }
        );

        return response()->json(
            $actualizado->load('cliente')
        );
    }

    // ==========================================
    // APROBAR CRÉDITO
    // ==========================================

    public function aprobar(
        AprobarCreditoRequest $request,
        Credito $credito
    ): JsonResponse {

        $data = $request->validated();

        $aprobado = DB::transaction(
            function () use ($credito, $data, $request) {

                // Bloqueo pesimista.
                $actual = Credito::query()
                    ->lockForUpdate()
                    ->findOrFail($credito->id);

                abort_unless(
                    $actual->puedeAprobar(),
                    409,
                    'El crédito no puede ser aprobado.'
                );

                $cliente = Cliente::query()
                    ->lockForUpdate()
                    ->findOrFail($actual->cliente_id);

                abort_unless(
                    $cliente->activo,
                    409,
                    'El cliente está inactivo.'
                );

                abort_if(
                    $actual->cuotas()->exists(),
                    409,
                    'El crédito ya posee cuotas generadas.'
                );

                // Ejecutar el motor financiero.
                $resultado = $this->calcularAmortizacion(
                    $actual->monto,
                    $actual->tasa_interes,
                    $actual->plazo_meses,
                    $data['fecha_primer_pago']
                );

                // Actualizar información financiera.
                $actual->update([
                    'cuota_mensual' => $resultado['cuota_mensual'],
                    'total_intereses' => $resultado['total_intereses'],
                    'total_pagar' => $resultado['total_pagar'],
                    'saldo_pendiente' => $resultado['saldo_pendiente'],
                    'fecha_aprobacion' => FechaNegocio::hoy(),
                    'fecha_primer_pago' => $data['fecha_primer_pago'],
                    'aprobado_por' => $request->user('api')->id,
                    'estado' => EstadoCredito::APROBADO
                ]);

                // Generar todas las cuotas.
                $actual->cuotas()->createMany(
                    $resultado['cuotas']
                );

                return $actual->refresh();
            }
        );

        return response()->json(
            $aprobado->load([
                'cliente',
                'cuotas',
                'aprobador:id,name,username'
            ])
        );
    }

    // ==========================================
    // RECHAZAR CRÉDITO
    // ==========================================

    public function rechazar(
        Request $request,
        Credito $credito
    ): JsonResponse {

        $this->verificarAcceso(
            $request,
            ['PRODUCCION']
        );

        $data = $request->validate([
            'motivo' => [
                'required',
                'string',
                'max:1000'
            ]
        ]);

        $rechazado = DB::transaction(
            function () use ($credito, $data) {

                $actual = Credito::query()
                    ->lockForUpdate()
                    ->findOrFail($credito->id);

                abort_unless(
                    $actual->activo
                    && $actual->esPendiente(),
                    409,
                    'El crédito no puede ser rechazado.'
                );

                $actual->update([
                    'estado' => EstadoCredito::RECHAZADO,
                    'observaciones' => trim(
                        ($actual->observaciones ?? '')
                        . "\nMotivo de rechazo: "
                        . $data['motivo']
                    )
                ]);

                return $actual->refresh();
            }
        );

        return response()->json($rechazado);
    }

    // ==========================================
    // REGISTRAR DESEMBOLSO
    // ==========================================

    public function desembolsar(
        Request $request,
        Credito $credito
    ): JsonResponse {

        $this->verificarAcceso(
            $request,
            ['PRODUCCION']
        );

        $vigente = DB::transaction(
            function () use ($credito) {

                $actual = Credito::query()
                    ->lockForUpdate()
                    ->findOrFail($credito->id);

                abort_unless(
                    $actual->activo
                    && $actual->esAprobado(),
                    409,
                    'Solo se pueden desembolsar créditos aprobados.'
                );

                $cliente = Cliente::query()
                    ->lockForUpdate()
                    ->findOrFail($actual->cliente_id);

                abort_unless(
                    $cliente->activo,
                    409,
                    'El cliente está inactivo.'
                );

                abort_unless(
                    $actual->fecha_aprobacion
                    && $actual->fecha_primer_pago,
                    409,
                    'El crédito no tiene fechas válidas.'
                );

                abort_if(
                    FechaNegocio::hoy() < $actual->fecha_aprobacion->toDateString(),
                    409,
                    'El desembolso no puede preceder a la aprobación.'
                );

                abort_if(
                    FechaNegocio::hoy() >= $actual->fecha_primer_pago->toDateString(),
                    409,
                    'La fecha del primer pago debe ser posterior al desembolso.'
                );

                abort_unless(
                    $actual->cuotas()->count()
                    === $actual->plazo_meses,
                    409,
                    'La tabla de amortización está incompleta.'
                );

                $actual->update([
                    'fecha_desembolso' => FechaNegocio::hoy(),
                    'estado' => EstadoCredito::VIGENTE
                ]);

                return $actual->refresh();
            }
        );

        return response()->json(
            $vigente->load(['cliente', 'cuotas'])
        );
    }

    // CONSULTAR AMORTIZACIÓN

    public function cuotas(
        Request $request,
        Credito $credito
    ): JsonResponse {

        $this->verificarConsulta(
            $request,
            $credito
        );

        return response()->json([
            'credito_id' => $credito->id,
            'codigo' => $credito->codigo,
            'estado' => $credito->estado,
            'monto' => $credito->monto,
            'cuota_mensual' => $credito->cuota_mensual,
            'total_intereses' => $credito->total_intereses,
            'total_pagar' => $credito->total_pagar,
            'saldo_pendiente' => $credito->saldo_pendiente,
            'cuotas' => $credito->cuotas()->get()
        ]);
    }

    // ==========================================
    // MOTOR FINANCIERO
    // ==========================================

    private function calcularAmortizacion(
        string $monto,
        string $tasa,
        int $plazo,
        string $fecha
    ): array {

        try {

            return $this->amortizacion->calcular(
                $monto,
                $tasa,
                $plazo,
                $fecha
            );

        } catch (InvalidArgumentException $e) {

            throw ValidationException::withMessages([
                'amortizacion' => $e->getMessage()
            ]);
        }
    }
}
