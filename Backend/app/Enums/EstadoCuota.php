<?php

namespace App\Enums;

enum EstadoCuota: string
{
    case PENDIENTE = 'PENDIENTE';
    case PARCIAL = 'PARCIAL';
    case PAGADA = 'PAGADA';
    case VENCIDA = 'VENCIDA';
    case CANCELADA = 'CANCELADA';
}
