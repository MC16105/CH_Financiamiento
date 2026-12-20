<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("
            ALTER TABLE clientes
            ADD CONSTRAINT chk_clientes_tipo_persona
            CHECK (
                tipo_persona IN ('NATURAL', 'JURIDICA')
            )
        ");

        DB::statement("
            ALTER TABLE clientes
            ADD CONSTRAINT chk_clientes_datos_persona
            CHECK (
                (
                    tipo_persona = 'NATURAL'
                    AND nombres IS NOT NULL
                    AND TRIM(nombres) <> ''
                    AND apellidos IS NOT NULL
                    AND TRIM(apellidos) <> ''
                    AND razon_social IS NULL
                )
                OR
                (
                    tipo_persona = 'JURIDICA'
                    AND razon_social IS NOT NULL
                    AND TRIM(razon_social) <> ''
                    AND nrc IS NOT NULL
                    AND TRIM(nrc) <> ''
                    AND nombres IS NULL
                    AND apellidos IS NULL
                )
            )
        ");
    }

    public function down(): void
    {
        DB::statement("
            ALTER TABLE clientes
            DROP CONSTRAINT IF EXISTS
            chk_clientes_datos_persona
        ");

        DB::statement("
            ALTER TABLE clientes
            DROP CONSTRAINT IF EXISTS
            chk_clientes_tipo_persona
        ");
    }
};
