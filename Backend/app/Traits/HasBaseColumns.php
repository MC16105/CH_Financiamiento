<?php

namespace App\Traits;

use Illuminate\Database\Schema\Blueprint;

trait HasBaseColumns
{
    protected function baseColumns(Blueprint $table): void
    {
        $table->id();

        $table->boolean('activo')->default(true);

        $table->timestamps();
    }
}
