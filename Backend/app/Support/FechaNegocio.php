<?php

namespace App\Support;

use Carbon\CarbonImmutable;

final class FechaNegocio
{
    public static function zonaHoraria(): string
    {
        return config('negocio.timezone');
    }

    public static function ahora(): CarbonImmutable
    {
        return CarbonImmutable::now(
            self::zonaHoraria()
        );
    }

    public static function hoy(): string
    {
        return self::ahora()->toDateString();
    }
}
