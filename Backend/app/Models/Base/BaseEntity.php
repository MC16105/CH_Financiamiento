<?php

namespace App\Models\Base;

use Illuminate\Database\Eloquent\Model;

abstract class BaseEntity extends Model
{
    protected $primaryKey = 'id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = true;

    protected $attributes = [
        'activo' => true,
    ];

    protected function casts(): array
    {
        return [
            'activo' => 'boolean',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }

    public function activar(): bool
    {
        return $this->update([
            'activo' => true,
        ]);
    }

    public function desactivar(): bool
    {
        return $this->update([
            'activo' => false,
        ]);
    }
}
