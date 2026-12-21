<?php

namespace Tests\Unit;

use App\Support\FechaNegocio;
use Carbon\CarbonImmutable;
use Tests\TestCase;

class FechaNegocioTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        config([
            'negocio.timezone' => 'America/El_Salvador',
        ]);
    }

    protected function tearDown(): void
    {
        CarbonImmutable::setTestNow();

        parent::tearDown();
    }

    public function test_zona_horaria_del_negocio(): void
    {
        $this->assertSame(
            'America/El_Salvador',
            FechaNegocio::zonaHoraria()
        );
    }

    public function test_laravel_conserva_utc(): void
    {
        $this->assertSame(
            'UTC',
            config('app.timezone')
        );
    }

    public function test_fecha_local_diferente_de_utc(): void
    {
        CarbonImmutable::setTestNow(
            CarbonImmutable::parse(
                '2026-12-21 02:00:00',
                'UTC'
            )
        );

        $this->assertSame(
            '2026-12-20',
            FechaNegocio::hoy()
        );
    }

    public function test_segundo_anterior_a_medianoche(): void
    {
        CarbonImmutable::setTestNow(
            CarbonImmutable::parse(
                '2026-12-21 05:59:59',
                'UTC'
            )
        );

        $this->assertSame(
            '2026-12-20',
            FechaNegocio::hoy()
        );
    }

    public function test_cambio_de_dia_en_el_salvador(): void
    {
        CarbonImmutable::setTestNow(
            CarbonImmutable::parse(
                '2026-12-21 06:00:00',
                'UTC'
            )
        );

        $this->assertSame(
            '2026-12-21',
            FechaNegocio::hoy()
        );
    }

    public function test_mismo_instante_temporal(): void
    {
        $utc = CarbonImmutable::parse(
            '2026-12-21 02:00:00',
            'UTC'
        );

        CarbonImmutable::setTestNow($utc);

        $this->assertSame(
            $utc->timestamp,
            FechaNegocio::ahora()->timestamp
        );
    }
}
