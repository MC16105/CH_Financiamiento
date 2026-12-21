<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('creditos', function (Blueprint $table) {

            // Identificación
            $table->id();

            $table->string('codigo', 50)->unique();

            // Relaciones
            $table->foreignId('cliente_id')
                ->constrained('clientes')
                ->restrictOnDelete();

            // Información financiera
            $table->decimal('monto', 14, 2);
            $table->decimal('tasa_interes', 8, 4);
            $table->unsignedInteger('plazo_meses');

            $table->decimal('cuota_mensual', 14, 2)
                ->default(0);

            $table->decimal('total_intereses', 14, 2)
                ->default(0);

            $table->decimal('total_pagar', 14, 2)
                ->default(0);

            $table->decimal('saldo_pendiente', 14, 2)
                ->default(0);

            // Fechas
            $table->date('fecha_solicitud');

            $table->date('fecha_aprobacion')
                ->nullable();

            $table->date('fecha_desembolso')
                ->nullable();

            $table->date('fecha_primer_pago')
                ->nullable();

            // Estado
            $table->string('estado', 20)
                ->default('PENDIENTE');

            $table->text('observaciones')
                ->nullable();

            // Auditoría
            $table->foreignId('creado_por')
                ->constrained('users')
                ->restrictOnDelete();

            $table->foreignId('aprobado_por')
                ->nullable()
                ->constrained('users')
                ->restrictOnDelete();

            // BaseEntity
            $table->boolean('activo')->default(true);

            $table->timestamps();

            // Índices
            $table->index('cliente_id');
            $table->index('estado');
            $table->index('fecha_solicitud');
            $table->index('activo');
        });

        // Restricciones PostgreSQL

        DB::statement("
            ALTER TABLE creditos
            ADD CONSTRAINT chk_creditos_monto
            CHECK (monto > 0)
        ");

        DB::statement("
            ALTER TABLE creditos
            ADD CONSTRAINT chk_creditos_tasa
            CHECK (
                tasa_interes >= 0
                AND tasa_interes <= 100
            )
        ");

        DB::statement("
            ALTER TABLE creditos
            ADD CONSTRAINT chk_creditos_plazo
            CHECK (
                plazo_meses >= 1
                AND plazo_meses <= 120
            )
        ");

        DB::statement("
            ALTER TABLE creditos
            ADD CONSTRAINT chk_creditos_valores
            CHECK (
                cuota_mensual >= 0
                AND total_intereses >= 0
                AND total_pagar >= 0
                AND saldo_pendiente >= 0
                AND saldo_pendiente <= total_pagar
            )
        ");

        DB::statement("
            ALTER TABLE creditos
            ADD CONSTRAINT chk_creditos_estado
            CHECK (
                estado IN (
                    'PENDIENTE',
                    'APROBADO',
                    'RECHAZADO',
                    'VIGENTE',
                    'LIQUIDADO',
                    'CANCELADO'
                )
            )
        ");

        DB::statement("
            ALTER TABLE creditos
            ADD CONSTRAINT chk_creditos_fechas
            CHECK (
                (
                    fecha_aprobacion IS NULL
                    OR fecha_aprobacion >= fecha_solicitud
                )
                AND
                (
                    fecha_desembolso IS NULL
                    OR (
                        fecha_aprobacion IS NOT NULL
                        AND fecha_desembolso >= fecha_aprobacion
                    )
                )
                AND
                (
                    fecha_primer_pago IS NULL
                    OR fecha_desembolso IS NULL
                    OR fecha_primer_pago > fecha_desembolso
                )
            )
        ");
    }

    public function down(): void
    {
        Schema::dropIfExists('creditos');
    }
};
