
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
    TablePagination,
    Chip,
    Stack,
    Tooltip,
    IconButton,
    CircularProgress
} from '@mui/material';

import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import PaymentsIcon from '@mui/icons-material/Payments';
import RequestQuoteIcon from '@mui/icons-material/RequestQuote';

import {
    formatearMoneda,
    formatearFecha,
    formatearPorcentaje
} from '../../utils/formatters';

import {
    ESTADO_CREDITO,
    COLORES_ESTADO_CREDITO
} from '../../constants/creditos';

export default function CreditoTable({
                                         creditos = [],
                                         loading = false,
                                         total = 0,
                                         page = 0,
                                         perPage = 15,

                                         onPageChange,
                                         onPerPageChange,

                                         onView,
                                         onEdit,
                                         onApprove,
                                         onReject,
                                         onDisburse,

                                         canEdit = false
                                     }) {

    return (
        <Paper
            variant="outlined"
            sx={{
                borderRadius: 3,
                overflow: 'hidden'
            }}
        >
            <TableContainer>
                <Table
                    size="small"
                    sx={{ minWidth: 1200 }}
                >
                    <TableHead>
                        <TableRow
                            sx={{
                                '& th': {
                                    bgcolor: 'success.dark',
                                    color: 'common.white',
                                    fontWeight: 600,
                                    whiteSpace: 'nowrap',
                                    py: 2
                                }
                            }}
                        >
                            <TableCell>
                                Código / Cliente
                            </TableCell>

                            <TableCell align="right">
                                Monto
                            </TableCell>

                            <TableCell align="right">
                                Interés mensual
                            </TableCell>

                            <TableCell align="center">
                                Plazo
                            </TableCell>

                            <TableCell align="right">
                                Cuota mensual
                            </TableCell>

                            <TableCell align="right">
                                Saldo pendiente
                            </TableCell>

                            <TableCell>
                                Fecha solicitud
                            </TableCell>

                            <TableCell align="center">
                                Estado
                            </TableCell>

                            <TableCell align="center">
                                Acciones
                            </TableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>

                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={9}>
                                    <Stack
                                        alignItems="center"
                                        spacing={2}
                                        py={6}
                                    >
                                        <CircularProgress
                                            color="success"
                                        />

                                        <Typography
                                            color="text.secondary"
                                        >
                                            Cargando créditos...
                                        </Typography>
                                    </Stack>
                                </TableCell>
                            </TableRow>

                        ) : creditos.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={9}>
                                    <Stack
                                        alignItems="center"
                                        spacing={1}
                                        py={6}
                                    >
                                        <RequestQuoteIcon
                                            sx={{
                                                fontSize: 55,
                                                color: 'text.disabled'
                                            }}
                                        />

                                        <Typography
                                            variant="h6"
                                            color="text.secondary"
                                        >
                                            No se encontraron créditos
                                        </Typography>

                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                        >
                                            Intente modificar los
                                            filtros de búsqueda.
                                        </Typography>
                                    </Stack>
                                </TableCell>
                            </TableRow>

                        ) : (
                            creditos.map((credito) => {

                                const pendiente =
                                    credito.estado ===
                                    ESTADO_CREDITO.PENDIENTE;

                                const aprobado =
                                    credito.estado ===
                                    ESTADO_CREDITO.APROBADO;

                                const rechazado =
                                    credito.estado ===
                                    ESTADO_CREDITO.RECHAZADO;

                                const mostrarFinanzas =
                                    !pendiente && !rechazado;

                                return (
                                    <TableRow
                                        key={credito.id}
                                        hover
                                        sx={{
                                            '& td': {
                                                py: 1.5
                                            }
                                        }}
                                    >
                                        <TableCell>
                                            <Box>
                                                <Typography
                                                    variant="body2"
                                                    fontWeight={600}
                                                >
                                                    {
                                                        credito.cliente
                                                            ?.nombre_completo
                                                        ??
                                                        `Cliente #${credito.cliente_id}`
                                                    }
                                                </Typography>

                                                <Typography
                                                    variant="caption"
                                                    color="text.secondary"
                                                >
                                                    {credito.codigo}
                                                </Typography>
                                            </Box>
                                        </TableCell>

                                        <TableCell align="right">
                                            <Typography
                                                variant="body2"
                                                fontWeight={600}
                                            >
                                                {formatearMoneda(
                                                    credito.monto
                                                )}
                                            </Typography>
                                        </TableCell>

                                        <TableCell align="right">
                                            {formatearPorcentaje(
                                                credito.tasa_interes
                                            )}
                                        </TableCell>

                                        <TableCell align="center">
                                            {credito.plazo_meses}
                                            {' meses'}
                                        </TableCell>

                                        <TableCell align="right">
                                            {mostrarFinanzas
                                                ? formatearMoneda(
                                                    credito.cuota_mensual
                                                )
                                                : '—'}
                                        </TableCell>

                                        <TableCell align="right">
                                            <Typography
                                                variant="body2"
                                                fontWeight={600}
                                                color={
                                                    mostrarFinanzas &&
                                                    Number(
                                                        credito.saldo_pendiente
                                                    ) > 0
                                                        ? 'success.main'
                                                        : 'text.primary'
                                                }
                                            >
                                                {mostrarFinanzas
                                                    ? formatearMoneda(
                                                        credito.saldo_pendiente
                                                    )
                                                    : '—'}
                                            </Typography>
                                        </TableCell>

                                        <TableCell>
                                            {formatearFecha(
                                                credito.fecha_solicitud
                                            )}
                                        </TableCell>

                                        <TableCell align="center">
                                            <Chip
                                                label={credito.estado}
                                                size="small"
                                                variant="outlined"
                                                color={
                                                    COLORES_ESTADO_CREDITO[
                                                        credito.estado
                                                        ] ?? 'default'
                                                }
                                            />
                                        </TableCell>

                                        <TableCell align="center">
                                            <Stack
                                                direction="row"
                                                spacing={0.5}
                                                justifyContent="center"
                                            >
                                                {onView && (
                                                    <Tooltip title="Ver detalle">
                                                        <IconButton
                                                            size="small"
                                                            color="default"
                                                            aria-label="Ver detalle"
                                                            onClick={() =>
                                                                onView(credito)
                                                            }
                                                        >
                                                            <VisibilityIcon
                                                                fontSize="small"
                                                            />
                                                        </IconButton>
                                                    </Tooltip>
                                                )}

                                                {canEdit && pendiente && (
                                                    <>
                                                        {onEdit && (
                                                            <Tooltip title="Editar solicitud">
                                                                <IconButton
                                                                    size="small"
                                                                    color="primary"
                                                                    aria-label="Editar solicitud"
                                                                    onClick={() =>
                                                                        onEdit(credito)
                                                                    }
                                                                >
                                                                    <EditIcon
                                                                        fontSize="small"
                                                                    />
                                                                </IconButton>
                                                            </Tooltip>
                                                        )}

                                                        {onApprove && (
                                                            <Tooltip title="Aprobar crédito">
                                                                <IconButton
                                                                    size="small"
                                                                    color="success"
                                                                    aria-label="Aprobar crédito"
                                                                    onClick={() =>
                                                                        onApprove(credito)
                                                                    }
                                                                >
                                                                    <CheckCircleOutlineIcon
                                                                        fontSize="small"
                                                                    />
                                                                </IconButton>
                                                            </Tooltip>
                                                        )}

                                                        {onReject && (
                                                            <Tooltip title="Rechazar crédito">
                                                                <IconButton
                                                                    size="small"
                                                                    color="error"
                                                                    aria-label="Rechazar crédito"
                                                                    onClick={() =>
                                                                        onReject(credito)
                                                                    }
                                                                >
                                                                    <CancelOutlinedIcon
                                                                        fontSize="small"
                                                                    />
                                                                </IconButton>
                                                            </Tooltip>
                                                        )}
                                                    </>
                                                )}

                                                {canEdit &&
                                                    aprobado &&
                                                    onDisburse && (
                                                        <Tooltip title="Desembolsar crédito">
                                                            <IconButton
                                                                size="small"
                                                                color="success"
                                                                aria-label="Desembolsar crédito"
                                                                onClick={() =>
                                                                    onDisburse(credito)
                                                                }
                                                            >
                                                                <PaymentsIcon
                                                                    fontSize="small"
                                                                />
                                                            </IconButton>
                                                        </Tooltip>
                                                    )}

                                            </Stack>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}

                    </TableBody>
                </Table>
            </TableContainer>

            <TablePagination
                component="div"
                count={total}
                page={page}
                rowsPerPage={perPage}
                rowsPerPageOptions={[5, 10, 15, 25, 50]}
                onPageChange={(_, nuevaPagina) =>
                    onPageChange(nuevaPagina)
                }
                onRowsPerPageChange={(event) =>
                    onPerPageChange(
                        Number(event.target.value)
                    )
                }
                labelRowsPerPage="Filas por página:"
                labelDisplayedRows={({ from, to, count }) =>
                    `${from}–${to} de ${count}`
                }
                getItemAriaLabel={(tipo) => ({
                    first: 'Primera página',
                    last: 'Última página',
                    next: 'Página siguiente',
                    previous: 'Página anterior'
                }[tipo])}
                sx={{
                    borderTop: 1,
                    borderColor: 'divider'
                }}
            />

        </Paper>
    );
}
