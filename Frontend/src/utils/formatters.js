const formatoMoneda = new Intl.NumberFormat('es-SV', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
});

export function formatearMoneda(valor) {
    if (valor === null || valor === undefined || valor === '') {
        return '—';
    }

    const numero = Number(valor);

    return Number.isFinite(numero)
        ? formatoMoneda.format(numero)
        : '—';
}

export function formatearFecha(fecha) {
    if (!fecha) return '—';

    const coincidencia = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha);

    if (!coincidencia) return '—';

    const [, anio, mes, dia] = coincidencia;

    return `${dia}/${mes}/${anio}`;
}

export function formatearPorcentaje(valor) {
    if (valor === null || valor === undefined || valor === '') {
        return '—';
    }

    const numero = Number(valor);

    return Number.isFinite(numero)
        ? `${numero.toFixed(2)}%`
        : '—';
}