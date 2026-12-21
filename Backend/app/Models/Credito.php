<?php

namespace App\Models;

use App\Enums\EstadoCredito;
use App\Models\Base\BaseEntity;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Credito extends BaseEntity
{
    protected $table = 'creditos';

    protected $fillable = [
        'codigo',
        'cliente_id',
        'monto',
        'tasa_interes',
        'plazo_meses',
        'cuota_mensual',
        'total_intereses',
        'total_pagar',
        'saldo_pendiente',
        'fecha_solicitud',
        'fecha_aprobacion',
        'fecha_desembolso',
        'fecha_primer_pago',
        'estado',
        'observaciones',
        'creado_por',
        'aprobado_por',
        'activo'
    ];

    protected $attributes = [
        'activo' => true,
        'estado' => 'PENDIENTE',
        'cuota_mensual' => '0.00',
        'total_intereses' => '0.00',
        'total_pagar' => '0.00',
        'saldo_pendiente' => '0.00'
    ];

    protected function casts(): array
    {
        return array_merge(parent::casts(), [
            'cliente_id' => 'integer',
            'monto' => 'decimal:2',
            'tasa_interes' => 'decimal:4',
            'plazo_meses' => 'integer',
            'cuota_mensual' => 'decimal:2',
            'total_intereses' => 'decimal:2',
            'total_pagar' => 'decimal:2',
            'saldo_pendiente' => 'decimal:2',
            'fecha_solicitud' => 'date:Y-m-d',
            'fecha_aprobacion' => 'date:Y-m-d',
            'fecha_desembolso' => 'date:Y-m-d',
            'fecha_primer_pago' => 'date:Y-m-d',
            'estado' => EstadoCredito::class,
            'creado_por' => 'integer',
            'aprobado_por' => 'integer'
        ]);
    }

    // Relaciones

    public function cliente(): BelongsTo
    {
        return $this->belongsTo(Cliente::class);
    }

    public function cuotas(): HasMany
    {
        return $this->hasMany(Cuota::class)
            ->orderBy('numero_cuota');
    }

    public function creador(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'creado_por'
        );
    }

    public function aprobador(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'aprobado_por'
        );
    }

    // Métodos de dominio

    public function esPendiente(): bool
    {
        return $this->estado === EstadoCredito::PENDIENTE;
    }

    public function esAprobado(): bool
    {
        return $this->estado === EstadoCredito::APROBADO;
    }

    public function esVigente(): bool
    {
        return $this->estado === EstadoCredito::VIGENTE;
    }

    public function esLiquidado(): bool
    {
        return $this->estado === EstadoCredito::LIQUIDADO;
    }

    public function puedeEditar(): bool
    {
        return $this->activo && $this->esPendiente();
    }

    public function puedeAprobar(): bool
    {
        return $this->activo && $this->esPendiente();
    }

    public function puedeRecibirPagos(): bool
    {
        return $this->activo && $this->esVigente();
    }
}

