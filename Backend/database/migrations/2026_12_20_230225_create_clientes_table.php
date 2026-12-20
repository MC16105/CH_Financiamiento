<?php

use App\Traits\HasBaseColumns;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    use HasBaseColumns;

    public function up(): void
    {
        Schema::create('clientes', function (Blueprint $table) {

            $this->baseColumns($table);

            $table->string('tipo_persona', 10);

            // Persona natural
            $table->string('nombres', 100)->nullable();
            $table->string('apellidos', 100)->nullable();

            // Persona jurídica
            $table->string('razon_social', 200)->nullable();

            // Identificación
            $table->string('documento', 20)->unique();
            $table->string('nrc', 20)->nullable();

            // Contacto
            $table->string('telefono', 20);
            $table->string('email', 150);
            $table->text('direccion');

            // Ubicación
            $table->string('municipio', 100);
            $table->string('departamento', 50);

            // Relaciones
            $table->foreignId('gestor_id')
                ->nullable()
                ->constrained('users')
                ->restrictOnDelete();

            $table->foreignId('creado_por')
                ->constrained('users')
                ->restrictOnDelete();

            // Índices
            $table->index('tipo_persona');
            $table->index('gestor_id');
            $table->index('creado_por');
            $table->index(['apellidos', 'nombres']);
            $table->index('razon_social');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('clientes');
    }
};
