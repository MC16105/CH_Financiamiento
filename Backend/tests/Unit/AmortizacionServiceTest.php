<?php

namespace Tests\Unit;

use App\Services\AmortizacionService;
use InvalidArgumentException;
use PHPUnit\Framework\TestCase;

class AmortizacionServiceTest extends TestCase
{
    private AmortizacionService $service;

    protected function setUp(): void
    {
        parent::setUp();

        $this->service = new AmortizacionService();
    }

    public function test_credito_de_doce_meses(): void
    {
        $resultado = $this->service->calcular(
            '699.00',
            '8.00',
            12,
            '2027-01-20'
        );

        $this->assertSame(
            '92.75',
            $resultado['cuota_mensual']
        );

        $this->assertSame(
            '414.03',
            $resultado['total_intereses']
        );

        $this->assertSame(
            '1113.03',
            $resultado['total_pagar']
        );

        $this->assertCount(12, $resultado['cuotas']);

        $this->assertSame(
            '0.00',
            $resultado['cuotas'][11]['saldo_final']
        );
    }

    public function test_credito_de_seis_meses(): void
    {
        $resultado = $this->service->calcular(
            '343.19',
            '8.00',
            6,
            '2027-01-20'
        );

        $this->assertSame(
            '74.24',
            $resultado['cuota_mensual']
        );

        $this->assertSame(
            '102.23',
            $resultado['total_intereses']
        );

        $this->assertSame(
            '445.42',
            $resultado['total_pagar']
        );

        $this->assertCount(6, $resultado['cuotas']);

        $this->assertSame(
            '0.00',
            $resultado['cuotas'][5]['saldo_final']
        );
    }

    public function test_credito_sin_intereses(): void
    {
        $resultado = $this->service->calcular(
            '600.00',
            '0.00',
            6,
            '2027-01-20'
        );

        $this->assertSame(
            '100.00',
            $resultado['cuota_mensual']
        );

        $this->assertSame(
            '0.00',
            $resultado['total_intereses']
        );

        $this->assertSame(
            '600.00',
            $resultado['total_pagar']
        );
    }

    public function test_ajuste_de_ultima_cuota(): void
    {
        $resultado = $this->service->calcular(
            '100.00',
            '0.00',
            3,
            '2027-01-31'
        );

        $this->assertSame(
            '33.33',
            $resultado['cuotas'][0]['monto_cuota']
        );

        $this->assertSame(
            '33.33',
            $resultado['cuotas'][1]['monto_cuota']
        );

        $this->assertSame(
            '33.34',
            $resultado['cuotas'][2]['monto_cuota']
        );

        $this->assertSame(
            '0.00',
            $resultado['cuotas'][2]['saldo_final']
        );
    }

    public function test_vencimientos_fin_de_mes(): void
    {
        $resultado = $this->service->calcular(
            '100.00',
            '0.00',
            3,
            '2027-01-31'
        );

        $this->assertSame(
            '2027-01-31',
            $resultado['cuotas'][0]['fecha_vencimiento']
        );

        $this->assertSame(
            '2027-02-28',
            $resultado['cuotas'][1]['fecha_vencimiento']
        );

        $this->assertSame(
            '2027-03-31',
            $resultado['cuotas'][2]['fecha_vencimiento']
        );
    }

    public function test_consistencia_financiera(): void
    {
        $resultado = $this->service->calcular(
            '699.00',
            '8.00',
            12,
            '2027-01-20'
        );

        $capitalTotal = '0.00';
        $interesTotal = '0.00';
        $pagosTotal = '0.00';
        $saldoAnterior = $resultado['monto'];

        foreach ($resultado['cuotas'] as $cuota) {

            $this->assertSame(
                $saldoAnterior,
                $cuota['saldo_inicial']
            );

            $this->assertSame(
                $cuota['monto_cuota'],
                bcadd(
                    $cuota['capital'],
                    $cuota['interes'],
                    2
                )
            );

            $this->assertSame(
                $cuota['saldo_final'],
                bcsub(
                    $cuota['saldo_inicial'],
                    $cuota['capital'],
                    2
                )
            );

            $this->assertGreaterThanOrEqual(
                0,
                bccomp($cuota['saldo_final'], '0', 2)
            );

            $capitalTotal = bcadd(
                $capitalTotal,
                $cuota['capital'],
                2
            );

            $interesTotal = bcadd(
                $interesTotal,
                $cuota['interes'],
                2
            );

            $pagosTotal = bcadd(
                $pagosTotal,
                $cuota['monto_cuota'],
                2
            );

            $saldoAnterior = $cuota['saldo_final'];
        }

        $this->assertSame(
            $resultado['monto'],
            $capitalTotal
        );

        $this->assertSame(
            $resultado['total_intereses'],
            $interesTotal
        );

        $this->assertSame(
            $resultado['total_pagar'],
            $pagosTotal
        );

        $this->assertSame('0.00', $saldoAnterior);
    }

    public function test_rechaza_monto_negativo(): void
    {
        $this->expectException(
            InvalidArgumentException::class
        );

        $this->service->calcular(
            '-500.00',
            '8.00',
            12,
            '2027-01-20'
        );
    }

    public function test_rechaza_monto_cero(): void
    {
        $this->expectException(
            InvalidArgumentException::class
        );

        $this->service->calcular(
            '0.00',
            '8.00',
            12,
            '2027-01-20'
        );
    }

    public function test_rechaza_interes_negativo(): void
    {
        $this->expectException(
            InvalidArgumentException::class
        );

        $this->service->calcular(
            '500.00',
            '-8.00',
            12,
            '2027-01-20'
        );
    }

    public function test_rechaza_plazo_cero(): void
    {
        $this->expectException(
            InvalidArgumentException::class
        );

        $this->service->calcular(
            '500.00',
            '8.00',
            0,
            '2027-01-20'
        );
    }

    public function test_rechaza_plazo_excesivo(): void
    {
        $this->expectException(
            InvalidArgumentException::class
        );

        $this->service->calcular(
            '500.00',
            '8.00',
            121,
            '2027-01-20'
        );
    }


    public function test_rechaza_fecha_inexistente(): void
    {
        $this->expectException(
            InvalidArgumentException::class
        );

        $this->service->calcular(
            '500.00',
            '8.00',
            6,
            '2027-02-30'
        );
    }

    public function test_rechaza_formato_fecha_invalido(): void
    {
        $this->expectException(
            InvalidArgumentException::class
        );

        $this->service->calcular(
            '500.00',
            '8.00',
            6,
            '20/01/2027'
        );
    }

    public function test_rechaza_desbordamiento_monetario(): void
    {
        $this->expectException(
            InvalidArgumentException::class
        );

        $this->expectExceptionMessage(
            'El resultado supera la capacidad monetaria permitida.'
        );

        $this->service->calcular(
            '999999999999.99',
            '8.00',
            12,
            '2027-01-20'
        );
    }

}


