<?php

namespace App\Enums;

enum EstadoCredito: string
{
    case PENDIENTE = 'PENDIENTE';
    case APROBADO = 'APROBADO';
    case RECHAZADO = 'RECHAZADO';
    case VIGENTE = 'VIGENTE';
    case LIQUIDADO = 'LIQUIDADO';
    case CANCELADO = 'CANCELADO';
}
