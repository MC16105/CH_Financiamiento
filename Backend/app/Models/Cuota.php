<?php

namespace App\Models;

use App\Enums\EstadoCuota;
use App\Models\Base\BaseEntity;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Cuota extends BaseEntity
{
    protected $table = 'cuotas';

    protected $fillable = [
        'credito_id',
        'numero_cuota',
        'fecha_vencimiento',
        'saldo_inicial',
        'capital',
        'interes',
        'monto_cuota',
        'saldo_final',
        'monto_pagado',
        'estado',
        'activo'
    ];

    protected $attributes = [
        'activo' => true,
        'estado' => 'PENDIENTE',
        'monto_pagado' => '0.00'
    ];

    protected function casts(): array
    {
        return array_merge(parent::casts(), [
            'credito_id' => 'integer',
            'numero_cuota' => 'integer',
            'fecha_vencimiento' => 'date:Y-m-d',
            'saldo_inicial' => 'decimal:2',
            'capital' => 'decimal:2',
            'interes' => 'decimal:2',
            'monto_cuota' => 'decimal:2',
            'saldo_final' => 'decimal:2',
            'monto_pagado' => 'decimal:2',
            'estado' => EstadoCuota::class
        ]);
    }

    // Relaciones

    public function credito(): BelongsTo
    {
        return $this->belongsTo(Credito::class);
    }

    // Métodos de dominio

    public function esPendiente(): bool
    {
        return $this->estado === EstadoCuota::PENDIENTE;
    }

    public function esParcial(): bool
    {
        return $this->estado === EstadoCuota::PARCIAL;
    }

    public function esPagada(): bool
    {
        return $this->estado === EstadoCuota::PAGADA;
    }

    public function esVencida(): bool
    {
        return $this->estado === EstadoCuota::VENCIDA;
    }

    public function puedeRecibirPagos(): bool
    {
        return $this->activo && in_array(
                $this->estado,
                [
                    EstadoCuota::PENDIENTE,
                    EstadoCuota::PARCIAL,
                    EstadoCuota::VENCIDA
                ],
                true
            );
    }
}
