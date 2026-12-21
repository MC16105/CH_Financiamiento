export function obtenerMananaSV() {
    const partes = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/El_Salvador',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).formatToParts(new Date());

    const obtener = (tipo) =>
        partes.find((parte) => parte.type === tipo).value;

    const fecha = new Date(Date.UTC(
        Number(obtener('year')),
        Number(obtener('month')) - 1,
        Number(obtener('day')) + 1
    ));

    return fecha.toISOString().slice(0, 10);
}