<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreClienteRequest;
use App\Http\Requests\UpdateClienteRequest;
use App\Models\Cliente;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ClienteController extends Controller
{
    private function verificarAcceso(
        User $user,
        ?Cliente $cliente = null,
        bool $escritura = false
    ): void {
        abort_unless($user->activo, 403);

        $rol = $user->role?->nombre;

        abort_unless(
            in_array($rol, ['ADMIN', 'PRODUCCION', 'GESTOR'], true),
            403
        );

        if ($escritura) {
            abort_unless($rol === 'PRODUCCION', 403);
        }

        if ($rol === 'GESTOR' && $cliente !== null) {
            abort_unless(
                (int) $cliente->gestor_id === (int) $user->id,
                403
            );
        }
    }

    public function index(Request $request): JsonResponse
    {
        $user = $request->user('api');

        $this->verificarAcceso($user);

        $filtros = $request->validate([
            'search' => ['nullable', 'string', 'max:200'],
            'tipo_persona' => ['nullable', 'in:NATURAL,JURIDICA'],
            'activo' => ['sometimes', 'boolean'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ]);

        $query = Cliente::query()->with([
            'gestor:id,name,username',
            'creador:id,name,username',
        ]);

        // El gestor solamente consulta sus clientes.
        if ($user->role->nombre === 'GESTOR') {
            $query->where('gestor_id', $user->id);
        }

        // Búsqueda general.
        if (!empty($filtros['search'])) {
            $search = $filtros['search'];

            $query->where(function ($q) use ($search) {
                $q->where('nombres', 'ilike', "%{$search}%")
                    ->orWhere('apellidos', 'ilike', "%{$search}%")
                    ->orWhere('razon_social', 'ilike', "%{$search}%")
                    ->orWhere('documento', 'ilike', "%{$search}%")
                    ->orWhere('nrc', 'ilike', "%{$search}%");
            });
        }

        // Filtro por tipo de persona.
        if (!empty($filtros['tipo_persona'])) {
            $query->where(
                'tipo_persona',
                $filtros['tipo_persona']
            );
        }

        // Filtro por estado.
        if (array_key_exists('activo', $filtros)) {
            $query->where(
                'activo',
                $request->boolean('activo')
            );
        }

        return response()->json(
            $query->orderByDesc('id')
                ->paginate($filtros['per_page'] ?? 15)
        );
    }

    public function store(
        StoreClienteRequest $request
    ): JsonResponse {
        $user = $request->user('api');

        $this->verificarAcceso($user, escritura: true);

        $datos = $request->validated();

        $datos['creado_por'] = $user->id;
        $datos['activo'] = true;

        $cliente = Cliente::create($datos);

        return response()->json([
            'message' => 'Cliente registrado correctamente',
            'cliente' => $cliente->load([
                'gestor:id,name,username',
                'creador:id,name,username',
            ]),
        ], 201);
    }

    public function show(
        Request $request,
        Cliente $cliente
    ): JsonResponse {
        $this->verificarAcceso(
            $request->user('api'),
            $cliente
        );

        return response()->json(
            $cliente->load([
                'gestor:id,name,username',
                'creador:id,name,username',
            ])
        );
    }

    public function update(
        UpdateClienteRequest $request,
        Cliente $cliente
    ): JsonResponse {
        $this->verificarAcceso(
            $request->user('api'),
            $cliente,
            true
        );

        $datos = $request->validated();

        // Limpiar campos que no correspondan al tipo.
        if ($datos['tipo_persona'] === 'NATURAL') {
            $datos['razon_social'] = null;
        } else {
            $datos['nombres'] = null;
            $datos['apellidos'] = null;
        }

        $cliente->update($datos);

        return response()->json([
            'message' => 'Cliente actualizado correctamente',
            'cliente' => $cliente->fresh()->load([
                'gestor:id,name,username',
                'creador:id,name,username',
            ]),
        ]);
    }

    public function updateStatus(
        Request $request,
        Cliente $cliente
    ): JsonResponse {
        $this->verificarAcceso(
            $request->user('api'),
            $cliente,
            true
        );

        $datos = $request->validate([
            'activo' => ['required', 'boolean'],
        ]);

        if ($datos['activo']) {
            $cliente->activar();
        } else {
            $cliente->desactivar();
        }

        return response()->json([
            'message' => 'Estado actualizado correctamente',
            'cliente' => $cliente->fresh(),
        ]);
    }
}
