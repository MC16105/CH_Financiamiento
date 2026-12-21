export const ESTADO_CREDITO = Object.freeze({
    PENDIENTE: 'PENDIENTE',
    APROBADO: 'APROBADO',
    RECHAZADO: 'RECHAZADO',
    VIGENTE: 'VIGENTE',
    LIQUIDADO: 'LIQUIDADO',
    CANCELADO: 'CANCELADO'
});

export const COLORES_ESTADO_CREDITO = Object.freeze({
    PENDIENTE: 'warning',
    APROBADO: 'info',
    RECHAZADO: 'error',
    VIGENTE: 'success',
    LIQUIDADO: 'secondary',
    CANCELADO: 'default'
});

export const ESTADOS_CREDITO =
    Object.values(ESTADO_CREDITO);