<?php

namespace Database\Seeders;

use App\Models\Role;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            [
                'nombre' => 'ADMIN',
                'descripcion' => 'Administración y supervisión',
            ],
            [
                'nombre' => 'PRODUCCION',
                'descripcion' => 'Operaciones crediticias',
            ],
            [
                'nombre' => 'GESTOR',
                'descripcion' => 'Gestión de rutas y cobros',
            ],
        ];

        foreach ($roles as $role) {
            Role::updateOrCreate(
                ['nombre' => $role['nombre']],
                ['descripcion' => $role['descripcion']]
            );
        }
    }
}
