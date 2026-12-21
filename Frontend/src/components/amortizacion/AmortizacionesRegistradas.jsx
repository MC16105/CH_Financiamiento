import { useEffect, useState } from 'react';

import {
    Box,
    Stack,
    Typography,
    TextField,
    MenuItem,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TablePagination,
    Chip,
    IconButton,
    Tooltip,
    Alert,
    CircularProgress,
    InputAdornment,
} from '@mui/material';

import SearchIcon from '@mui/icons-material/Search';
import VisibilityIcon from '@mui/icons-material/Visibility';
import RefreshIcon from '@mui/icons-material/Refresh';

import { creditosApi } from '../../api/creditosApi';

import {
    formatearMoneda,
    formatearPorcentaje,
} from '../../utils/formatters';

import CreditoDetalle from '../creditos/CreditoDetalle';

const ESTADOS = [
    { value: 'VIGENTE', label: 'Vigentes' },
    { value: 'APROBADO', label: 'Aprobados' },
    { value: 'LIQUIDADO', label: 'Liquidados' },
];

const COLORES = {
    VIGENTE: 'success',
    APROBADO: 'info',
    LIQUIDADO: 'secondary',
};

export default function AmortizacionesRegistradas() {
    const [creditos, setCreditos] = useState([]);
    const [total, setTotal] = useState(0);

    const [busqueda, setBusqueda] = useState('');
    const [estado, setEstado] = useState('VIGENTE');

    const [page, setPage] = useState(0);
    const [perPage, setPerPage] = useState(15);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [recarga, setRecarga] = useState(0);

    const [creditoSeleccionado, setCreditoSeleccionado] =
        useState(null);

    useEffect(() => {
        let vigente = true;

        setLoading(true);
        setError('');
        setCreditos([]);
        setTotal(0);

        const timer = setTimeout(async () => {
            try {
                const respuesta = await creditosApi.listar({
                    search: busqueda.trim(),
                    estado,
                    page: page + 1,
                    per_page: perPage,
                });

                if (!vigente) return;

                if (!Array.isArray(respuesta.data)) {
                    throw new Error(
                        'Respuesta de créditos no válida.'
                    );
                }

                setCreditos(respuesta.data);
                setTotal(respuesta.total ?? 0);

            } catch (err) {
                if (!vigente) return;

                setCreditos([]);
                setTotal(0);

                const status = err.response?.status;

                if (status === 403) {
                    setError(
                        'No tiene permisos para consultar estos créditos.'
                    );
                } else if (status === 401) {
                    setError(
                        'Su sesión ha expirado.'
                    );
                } else {
                    setError(
                        'No fue posible cargar las amortizaciones.'
                    );
                }
            } finally {
                if (vigente) {
                    setLoading(false);
                }
            }
        }, 350);

        return () => {
            vigente = false;
            clearTimeout(timer);
        };
    }, [busqueda, estado, page, perPage, recarga]);

    const cambiarBusqueda = (event) => {
        setBusqueda(event.target.value);
        setPage(0);
    };

    const cambiarEstado = (event) => {
        setEstado(event.target.value);
        setPage(0);
    };

    return (
        <Stack spacing={3}>

            {/* Encabezado */}
            <Box>
                <Typography variant="h6" fontWeight={600}>
                    Amortizaciones registradas
                </Typography>

                <Typography
                    variant="body2"
                    color="text.secondary"
                >
                    Consulte las tablas de amortización
                    generadas durante la aprobación de créditos.
                </Typography>
            </Box>

            {/* Filtros */}
            <Stack
                direction={{ xs: 'column', md: 'row' }}
                spacing={2}
                alignItems={{ xs: 'stretch', md: 'center' }}
            >
                <TextField
                    fullWidth
                    size="small"
                    label="Buscar crédito"
                    placeholder="Código o cliente"
                    value={busqueda}
                    onChange={cambiarBusqueda}
                    slotProps={{
                        input: {
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon />
                                </InputAdornment>
                            ),
                        },
                    }}
                />

                <TextField
                    select
                    size="small"
                    label="Estado"
                    value={estado}
                    onChange={cambiarEstado}
                    sx={{ minWidth: 200 }}
                >
                    {ESTADOS.map((item) => (
                        <MenuItem
                            key={item.value}
                            value={item.value}
                        >
                            {item.label}
                        </MenuItem>
                    ))}
                </TextField>

                <Tooltip title="Actualizar">
                    <IconButton
                        color="success"
                        aria-label="Actualizar amortizaciones"
                        onClick={() => setRecarga((v) => v + 1)}
                    >
                        <RefreshIcon />
                    </IconButton>
                </Tooltip>
            </Stack>

            {/* Errores */}
            {error && (
                <Alert severity="error">
                    {error}
                </Alert>
            )}

            {/* Tabla */}
            <Paper
                variant="outlined"
                sx={{
                    borderRadius: 3,
                    overflow: 'hidden',
                }}
            >
                <TableContainer>
                    <Table sx={{ minWidth: 900 }}>

                        <TableHead>
                            <TableRow
                                sx={{
                                    bgcolor: 'success.dark',
                                    '& .MuiTableCell-root': {
                                        color: '#fff',
                                        fontWeight: 600,
                                    },
                                }}
                            >
                                <TableCell>
                                    Código / Cliente
                                </TableCell>

                                <TableCell align="right">
                                    Capital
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

                                <TableCell align="center">
                                    Estado
                                </TableCell>

                                <TableCell align="center">
                                    Consultar
                                </TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={8}
                                        align="center"
                                        sx={{ py: 5 }}
                                    >
                                        <CircularProgress
                                            color="success"
                                            size={30}
                                        />
                                    </TableCell>
                                </TableRow>
                            ) : creditos.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={8}
                                        align="center"
                                        sx={{ py: 5 }}
                                    >
                                        <Typography
                                            color="text.secondary"
                                        >
                                            {error
                                                ? 'No se pudieron cargar los registros.'
                                                : 'No se encontraron amortizaciones.'}
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                creditos.map((credito) => (
                                    <TableRow
                                        key={credito.id}
                                        hover
                                    >
                                        <TableCell>
                                            <Typography
                                                variant="body2"
                                                fontWeight={500}
                                            >
                                                {credito.cliente?.nombre_completo
                                                    ?? `Cliente #${credito.cliente_id}`}
                                            </Typography>

                                            <Typography
                                                variant="caption"
                                                color="text.secondary"
                                            >
                                                {credito.codigo}
                                            </Typography>
                                        </TableCell>

                                        <TableCell align="right">
                                            {formatearMoneda(
                                                credito.monto
                                            )}
                                        </TableCell>

                                        <TableCell align="right">
                                            {formatearPorcentaje(
                                                credito.tasa_interes
                                            )}
                                        </TableCell>

                                        <TableCell align="center">
                                            {credito.plazo_meses} meses
                                        </TableCell>

                                        <TableCell align="right">
                                            {formatearMoneda(
                                                credito.cuota_mensual
                                            )}
                                        </TableCell>

                                        <TableCell align="right">
                                            {formatearMoneda(
                                                credito.saldo_pendiente
                                            )}
                                        </TableCell>

                                        <TableCell align="center">
                                            <Chip
                                                label={credito.estado}
                                                color={
                                                    COLORES[credito.estado]
                                                    ?? 'default'
                                                }
                                                variant="outlined"
                                                size="small"
                                            />
                                        </TableCell>

                                        <TableCell align="center">
                                            <Tooltip title="Consultar amortización">
                                                <IconButton
                                                    color="success"
                                                    aria-label={`Consultar ${credito.codigo}`}
                                                    onClick={() =>
                                                        setCreditoSeleccionado(
                                                            credito
                                                        )
                                                    }
                                                >
                                                    <VisibilityIcon />
                                                </IconButton>
                                            </Tooltip>
                                        </TableCell>
                                    </TableRow>
                                ))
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
                    labelRowsPerPage="Filas por página:"
                    labelDisplayedRows={({ from, to, count }) =>
                        `${from}–${to} de ${count}`
                    }
                    onPageChange={(_, nuevaPagina) =>
                        setPage(nuevaPagina)
                    }
                    onRowsPerPageChange={(event) => {
                        setPerPage(Number(event.target.value));
                        setPage(0);
                    }}
                />
            </Paper>

            {/* Detalle reutilizado */}
            <CreditoDetalle
                open={Boolean(creditoSeleccionado)}
                creditoId={creditoSeleccionado?.id ?? null}
                onClose={() => setCreditoSeleccionado(null)}
            />

        </Stack>
    );
}