
import {
    Box,
    Paper,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    Alert,
    CircularProgress
} from '@mui/material';

import {
    formatearMoneda,
    formatearFecha
} from '../../utils/formatters';

const coloresEstado = {
    PENDIENTE: 'warning',
    PARCIAL: 'info',
    PAGADA: 'success',
    VENCIDA: 'error',
    CANCELADA: 'default'
};

export default function AmortizacionTable({
                                              cuotas = [],
                                              resumen = null,
                                              loading = false,
                                              mostrarPagos = false
                                          }) {

    if (loading) {
        return (
            <Box
                display="flex"
                justifyContent="center"
                alignItems="center"
                py={5}
            >
                <CircularProgress color="success" />
            </Box>
        );
    }

    if (!Array.isArray(cuotas) || cuotas.length === 0) {
        return (
            <Alert severity="info">
                No hay cuotas de amortización disponibles.
            </Alert>
        );
    }

    const indicadores = resumen
        ? [
            {
                titulo: 'Monto financiado',
                valor: resumen.monto
            },
            {
                titulo: 'Cuota mensual',
                valor: resumen.cuota_mensual
            },
            {
                titulo: 'Total intereses',
                valor: resumen.total_intereses
            },
            {
                titulo: 'Total a pagar',
                valor: resumen.total_pagar
            }
        ]
        : [];

    return (
        <Box>

            <Typography
                variant="h6"
                fontWeight={600}
                mb={2}
            >
                Tabla de amortización
            </Typography>

            {resumen && (
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: {
                            xs: '1fr',
                            sm: 'repeat(2, 1fr)',
                            lg: 'repeat(4, 1fr)'
                        },
                        gap: 2,
                        mb: 3
                    }}
                >
                    {indicadores.map((indicador) => (
                        <Paper
                            key={indicador.titulo}
                            variant="outlined"
                            sx={{
                                p: 2,
                                borderRadius: 2
                            }}
                        >
                            <Typography
                                variant="body2"
                                color="text.secondary"
                            >
                                {indicador.titulo}
                            </Typography>

                            <Typography
                                variant="h5"
                                fontWeight={600}
                                color="success.main"
                            >
                                {formatearMoneda(
                                    indicador.valor
                                )}
                            </Typography>
                        </Paper>
                    ))}
                </Box>
            )}

            <TableContainer
                component={Paper}
                variant="outlined"
                sx={{
                    borderRadius: 2,
                    maxHeight: 520
                }}
            >
                <Table
                    stickyHeader
                    size="small"
                    sx={{
                        minWidth: mostrarPagos ? 1150 : 850
                    }}
                >
                    <TableHead>
                        <TableRow
                            sx={{
                                '& th': {
                                    bgcolor: 'success.dark',
                                    color: 'common.white',
                                    fontWeight: 600,
                                    whiteSpace: 'nowrap'
                                }
                            }}
                        >
                            <TableCell align="center">
                                N.º
                            </TableCell>

                            <TableCell>
                                Vencimiento
                            </TableCell>

                            <TableCell align="right">
                                Saldo inicial
                            </TableCell>

                            <TableCell align="right">
                                Capital
                            </TableCell>

                            <TableCell align="right">
                                Interés
                            </TableCell>

                            <TableCell align="right">
                                Cuota
                            </TableCell>

                            <TableCell align="right">
                                Saldo final
                            </TableCell>

                            {mostrarPagos && (
                                <>
                                    <TableCell align="right">
                                        Pagado
                                    </TableCell>

                                    <TableCell align="center">
                                        Estado
                                    </TableCell>
                                </>
                            )}
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {cuotas.map((cuota) => (
                            <TableRow
                                key={
                                    cuota.id ??
                                    cuota.numero_cuota
                                }
                                hover
                            >
                                <TableCell align="center">
                                    {cuota.numero_cuota}
                                </TableCell>

                                <TableCell>
                                    {formatearFecha(
                                        cuota.fecha_vencimiento
                                    )}
                                </TableCell>

                                <TableCell align="right">
                                    {formatearMoneda(
                                        cuota.saldo_inicial
                                    )}
                                </TableCell>

                                <TableCell align="right">
                                    {formatearMoneda(
                                        cuota.capital
                                    )}
                                </TableCell>

                                <TableCell align="right">
                                    {formatearMoneda(
                                        cuota.interes
                                    )}
                                </TableCell>

                                <TableCell
                                    align="right"
                                    sx={{ fontWeight: 600 }}
                                >
                                    {formatearMoneda(
                                        cuota.monto_cuota
                                    )}
                                </TableCell>

                                <TableCell
                                    align="right"
                                    sx={{
                                        fontWeight: 600,
                                        color:
                                            Number(
                                                cuota.saldo_final
                                            ) === 0
                                                ? 'success.main'
                                                : 'text.primary'
                                    }}
                                >
                                    {formatearMoneda(
                                        cuota.saldo_final
                                    )}
                                </TableCell>

                                {mostrarPagos && (
                                    <>
                                        <TableCell align="right">
                                            {formatearMoneda(
                                                cuota.monto_pagado
                                            )}
                                        </TableCell>

                                        <TableCell align="center">
                                            <Chip
                                                size="small"
                                                variant="outlined"
                                                label={
                                                    cuota.estado ??
                                                    'SIN ESTADO'
                                                }
                                                color={
                                                    coloresEstado[
                                                        cuota.estado
                                                        ] ?? 'default'
                                                }
                                            />
                                        </TableCell>
                                    </>
                                )}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Typography
                variant="caption"
                color="text.secondary"
                display="block"
                mt={2}
            >
                Cuotas programadas: {cuotas.length}
            </Typography>

            {mostrarPagos && resumen && (
                <Alert
                    severity="info"
                    sx={{ mt: 2 }}
                >
                    Saldo pendiente de pago:{' '}
                    <strong>
                        {formatearMoneda(
                            resumen.saldo_pendiente
                        )}
                    </strong>
                </Alert>
            )}

        </Box>
    );
}
