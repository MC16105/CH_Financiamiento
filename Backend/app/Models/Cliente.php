<?php

namespace App\Models;

use App\Enums\TipoPersona;
use App\Models\Base\BaseEntity;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Cliente extends BaseEntity
{
    protected $table = 'clientes';

    protected $appends = [
        'nombre_completo',
    ];
    protected $fillable = [
        'tipo_persona',
        'nombres',
        'apellidos',
        'razon_social',
        'documento',
        'nrc',
        'telefono',
        'email',
        'direccion',
        'municipio',
        'departamento',
        'gestor_id',
        'creado_por',
        'activo',
    ];

    protected function casts(): array
    {
        return array_merge(parent::casts(), [
            'tipo_persona' => TipoPersona::class,
        ]);
    }

    public function creditos(): HasMany
    {
        return $this->hasMany(Credito::class);
    }

    public function gestor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'gestor_id');
    }

    public function creador(): BelongsTo
    {
        return $this->belongsTo(User::class, 'creado_por');
    }

    public function getNombreCompletoAttribute(): string
    {
        return match ($this->tipo_persona) {
            TipoPersona::NATURAL =>
            trim($this->nombres . ' ' . $this->apellidos),

            TipoPersona::JURIDICA =>
                $this->razon_social ?? '',
        };
    }
}
