<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cuotas', function (Blueprint $table) {

            // Identificación
            $table->id();

            // Relación con crédito
            $table->foreignId('credito_id')
                ->constrained('creditos')
                ->restrictOnDelete();

            $table->unsignedInteger('numero_cuota');

            $table->date('fecha_vencimiento');

            // Información financiera
            $table->decimal('saldo_inicial', 14, 2);

            $table->decimal('capital', 14, 2);

            $table->decimal('interes', 14, 2);

            $table->decimal('monto_cuota', 14, 2);

            $table->decimal('saldo_final', 14, 2);

            $table->decimal('monto_pagado', 14, 2)
                ->default(0);

            // Estado
            $table->string('estado', 20)
                ->default('PENDIENTE');

            // BaseEntity
            $table->boolean('activo')->default(true);

            $table->timestamps();

            // Restricción de cuota única
            $table->unique([
                'credito_id',
                'numero_cuota'
            ]);

            // Índices
            $table->index('fecha_vencimiento');
            $table->index('estado');
        });

        DB::statement("
            ALTER TABLE cuotas
            ADD CONSTRAINT chk_cuotas_numero
            CHECK (numero_cuota > 0)
        ");

        DB::statement("
            ALTER TABLE cuotas
            ADD CONSTRAINT chk_cuotas_valores
            CHECK (
                saldo_inicial >= 0
                AND capital >= 0
                AND interes >= 0
                AND monto_cuota > 0
                AND saldo_final >= 0
                AND monto_pagado >= 0
                AND monto_pagado <= monto_cuota
            )
        ");

        DB::statement("
            ALTER TABLE cuotas
            ADD CONSTRAINT chk_cuotas_composicion
            CHECK (
                monto_cuota = capital + interes
            )
        ");

        DB::statement("
            ALTER TABLE cuotas
            ADD CONSTRAINT chk_cuotas_saldo
            CHECK (
                saldo_final = saldo_inicial - capital
            )
        ");

        DB::statement("
            ALTER TABLE cuotas
            ADD CONSTRAINT chk_cuotas_estado
            CHECK (
                estado IN (
                    'PENDIENTE',
                    'PARCIAL',
                    'PAGADA',
                    'VENCIDA',
                    'CANCELADA'
                )
            )
        ");

        DB::statement("
            ALTER TABLE cuotas
            ADD CONSTRAINT chk_cuotas_pago_completo
            CHECK (
                (estado = 'PAGADA' AND monto_pagado = monto_cuota)
                OR
                (estado <> 'PAGADA' AND monto_pagado < monto_cuota)
            )
        ");
    }

    public function down(): void
    {
        Schema::dropIfExists('cuotas');
    }
};
