<?php

namespace App\Services;

use Carbon\CarbonImmutable;
use InvalidArgumentException;

class AmortizacionService
{
    private const PRECISION = 30;

    public function calcular(
        string $monto,
        string $tasaInteres,
        int $plazoMeses,
        string $fechaPrimerPago
    ): array {

        $this->validar(
            $monto,
            $tasaInteres,
            $plazoMeses
        );

        $monto = $this->redondear($monto);

        // Convertir porcentaje a tasa decimal.
        // Ejemplo: 8% = 0.08
        $tasa = bcdiv(
            $tasaInteres,
            '100',
            self::PRECISION
        );

        $cuotaMensual = $this->calcularCuota(
            $monto,
            $tasa,
            $plazoMeses
        );

        $saldo = $monto;
        $totalIntereses = '0.00';
        $totalPagar = '0.00';

        $cuotas = [];

        $fechaBase = CarbonImmutable::parse(
            $fechaPrimerPago
        );

        for ($i = 1; $i <= $plazoMeses; $i++) {

            $saldoInicial = $saldo;

            $interes = $this->redondear(
                bcmul(
                    $saldoInicial,
                    $tasa,
                    self::PRECISION
                )
            );

            // Ajustar la última cuota.
            if ($i === $plazoMeses) {

                $capital = $saldoInicial;

            } else {

                $capital = bcsub(
                    $cuotaMensual,
                    $interes,
                    2
                );

                if (
                    bccomp($capital, '0', 2) <= 0 ||
                    bccomp($capital, $saldoInicial, 2) >= 0
                ) {
                    throw new InvalidArgumentException(
                        'El monto, tasa y plazo no permiten '
                        . 'generar cuotas válidas con dos decimales.'
                    );
                }
            }

            $montoCuota = bcadd(
                $capital,
                $interes,
                2
            );

            $saldo = bcsub(
                $saldoInicial,
                $capital,
                2
            );

            $totalIntereses = bcadd(
                $totalIntereses,
                $interes,
                2
            );

            $totalPagar = bcadd(
                $totalPagar,
                $montoCuota,
                2
            );

            $cuotas[] = [
                'numero_cuota' => $i,

                'fecha_vencimiento' => $fechaBase
                    ->addMonthsNoOverflow($i - 1)
                    ->toDateString(),

                'saldo_inicial' => $saldoInicial,
                'capital' => $capital,
                'interes' => $interes,
                'monto_cuota' => $montoCuota,
                'saldo_final' => $saldo,
                'monto_pagado' => '0.00',
                'estado' => 'PENDIENTE',
                'activo' => true
            ];
        }

        return [
            'monto' => $monto,
            'tasa_interes' => bcadd(
                $tasaInteres,
                '0',
                4
            ),
            'plazo_meses' => $plazoMeses,
            'cuota_mensual' => $cuotaMensual,
            'total_intereses' => $totalIntereses,
            'total_pagar' => $totalPagar,
            'saldo_pendiente' => $totalPagar,
            'cuotas' => $cuotas
        ];
    }

    private function calcularCuota(
        string $monto,
        string $tasa,
        int $plazo
    ): string {

        // Crédito sin intereses.
        if (bccomp($tasa, '0', self::PRECISION) === 0) {

            return $this->redondear(
                bcdiv(
                    $monto,
                    (string) $plazo,
                    self::PRECISION
                )
            );
        }

        // Sistema de amortización francés.
        $factor = bcpow(
            bcadd('1', $tasa, self::PRECISION),
            (string) $plazo,
            self::PRECISION
        );

        $numerador = bcmul(
            bcmul(
                $monto,
                $tasa,
                self::PRECISION
            ),
            $factor,
            self::PRECISION
        );

        $denominador = bcsub(
            $factor,
            '1',
            self::PRECISION
        );

        return $this->redondear(
            bcdiv(
                $numerador,
                $denominador,
                self::PRECISION
            )
        );
    }

    private function redondear(string $valor): string
    {
        return bcround(
            $valor,
            2,
            \RoundingMode::HalfAwayFromZero
        );
    }

    private function validar(
        string $monto,
        string $tasa,
        int $plazo
    ): void {

        if (
            !preg_match('/^\d+(\.\d{1,2})?$/D', $monto) ||
            bccomp($monto, '0', 2) <= 0 ||
            bccomp($monto, '999999999999.99', 2) > 0
        ) {
            throw new InvalidArgumentException(
                'El monto del crédito no es válido.'
            );
        }

        if (
            !preg_match('/^\d+(\.\d{1,4})?$/D', $tasa) ||
            bccomp($tasa, '0', 4) < 0 ||
            bccomp($tasa, '100', 4) > 0
        ) {
            throw new InvalidArgumentException(
                'La tasa de interés no es válida.'
            );
        }

        if ($plazo < 1 || $plazo > 120) {

            throw new InvalidArgumentException(
                'El plazo debe estar entre 1 y 120 meses.'
            );
        }
    }
}
