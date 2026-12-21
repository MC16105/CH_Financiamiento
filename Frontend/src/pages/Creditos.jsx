import { useEffect, useState } from 'react';

import {
    Box,
    Paper,
    Stack,
    Typography,
    Button,
    TextField,
    MenuItem,
    InputAdornment,
    IconButton,
    Tooltip,
    Alert,
    Snackbar,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions
} from '@mui/material';

import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import RefreshIcon from '@mui/icons-material/Refresh';
import CalculateIcon from '@mui/icons-material/Calculate';
import RequestQuoteIcon from '@mui/icons-material/RequestQuote';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import FilterAltOffIcon from '@mui/icons-material/FilterAltOff';

import { useAuth } from '../context/AuthContext';

import { creditosApi } from '../api/creditosApi';

import {
    ESTADO_CREDITO,
    ESTADOS_CREDITO
} from '../constants/creditos';

import CreditoTable from '../components/creditos/CreditoTable';
import CreditoForm from '../components/creditos/CreditoForm';
import CreditoDetalle from '../components/creditos/CreditoDetalle';
import SimuladorCredito from '../components/creditos/SimuladorCredito';
import AprobarCreditoDialog from '../components/creditos/AprobarCreditoDialog';
import RechazarCreditoDialog from '../components/creditos/RechazarCreditoDialog';
import DesembolsarCreditoDialog from '../components/creditos/DesembolsarCreditoDialog';

const DIALOGO = Object.freeze({
    CREAR: 'CREAR',
    EDITAR: 'EDITAR',
    DETALLE: 'DETALLE',
    SIMULAR: 'SIMULAR',
    APROBAR: 'APROBAR',
    RECHAZAR: 'RECHAZAR',
    DESEMBOLSAR: 'DESEMBOLSAR'
});

function TarjetaResumen({
                            titulo,
                            valor,
                            icono,
                            color = 'success.main'
                        }) {
    return (
        <Paper
            variant="outlined"
            sx={{
                p: 2.5,
                borderRadius: 3
            }}
        >
            <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                spacing={1}
            >
                <Box>
                    <Typography
                        variant="body2"
                        color="text.secondary"
                    >
                        {titulo}
                    </Typography>

                    <Typography
                        variant="h4"
                        fontWeight={700}
                        color={color}
                        mt={1}
                    >
                        {valor}
                    </Typography>
                </Box>

                <Box sx={{ color }}>
                    {icono}
                </Box>
            </Stack>
        </Paper>
    );
}

export default function Creditos() {

    // AUTENTICACIÓN Y PERMISOS

    const { user } = useAuth();

    const rol = user?.role?.nombre;

    const canEdit = rol === 'PRODUCCION';

    // DATOS Y PAGINACIÓN

    const [creditos, setCreditos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(0);
    const [perPage, setPerPage] = useState(15);

    // FILTROS

    const [busqueda, setBusqueda] = useState('');
    const [busquedaAplicada, setBusquedaAplicada] =
        useState('');

    const [estado, setEstado] = useState('');

    // DIÁLOGOS

    const [dialogo, setDialogo] = useState(null);

    const [creditoSeleccionado, setCreditoSeleccionado] =
        useState(null);

    // ACTUALIZACIÓN DEL LISTADO

    const [revision, setRevision] = useState(0);

    // NOTIFICACIONES

    const [notificacion, setNotificacion] = useState({
        open: false,
        mensaje: '',
        severity: 'success'
    });

    const notificar = (
        mensaje,
        severity = 'success'
    ) => {
        setNotificacion({
            open: true,
            mensaje,
            severity
        });
    };

    // DEBOUNCE DE BÚSQUEDA

    useEffect(() => {
        const temporizador = setTimeout(() => {
            setBusquedaAplicada(busqueda.trim());
            setPage(0);
        }, 350);

        return () => clearTimeout(temporizador);

    }, [busqueda]);

    // CARGAR CRÉDITOS DESDE LARAVEL

    useEffect(() => {
        if (!user?.id) return;

        let cancelado = false;

        const cargarCreditos = async () => {
            setLoading(true);
            setError('');

            try {
                const parametros = {
                    page: page + 1,
                    per_page: perPage
                };

                if (busquedaAplicada) {
                    parametros.search = busquedaAplicada;
                }

                if (estado) {
                    parametros.estado = estado;
                }

                const respuesta =
                    await creditosApi.listar(parametros);

                if (cancelado) return;

                if (!Array.isArray(respuesta.data)) {
                    throw new Error(
                        'Formato de paginación inesperado'
                    );
                }

                const cantidad = Number(
                    respuesta.total ?? 0
                );

                const ultimaPagina = Math.max(
                    0,
                    Math.ceil(cantidad / perPage) - 1
                );

                setTotal(cantidad);

                // Evitar páginas inexistentes
                // después de aplicar filtros.
                if (page > ultimaPagina) {
                    setPage(ultimaPagina);
                    return;
                }

                setCreditos(respuesta.data);

            } catch (error) {
                if (cancelado) return;

                setCreditos([]);
                setTotal(0);
                setPage(0);

                const status = error.response?.status;

                if (status === 401) {
                    setError(
                        'Su sesión ha expirado.'
                    );

                } else if (status === 403) {
                    setError(
                        'No tiene permisos para consultar créditos.'
                    );

                } else {
                    setError(
                        'No fue posible cargar el listado de créditos.'
                    );
                }

            } finally {
                if (!cancelado) {
                    setLoading(false);
                }
            }
        };

        cargarCreditos();

        return () => {
            cancelado = true;
        };

    }, [
        user?.id,
        page,
        perPage,
        busquedaAplicada,
        estado,
        revision
    ]);

    const recargarCreditos = () => {
        setRevision((anterior) => anterior + 1);
    };

    // FILTROS Y PAGINACIÓN

    const cambiarEstado = (event) => {
        setEstado(event.target.value);
        setPage(0);
    };

    const cambiarPerPage = (cantidad) => {
        setPerPage(cantidad);
        setPage(0);
    };

    const limpiarFiltros = () => {
        setBusqueda('');
        setBusquedaAplicada('');
        setEstado('');
        setPage(0);
    };

    // CONTROL CENTRALIZADO DE DIÁLOGOS

    const abrirDialogo = (
        tipo,
        credito = null
    ) => {
        setCreditoSeleccionado(credito);
        setDialogo(tipo);
    };

    const cerrarDialogo = () => {
        setDialogo(null);
        setCreditoSeleccionado(null);
    };

    const cerrarOperacion = () => {
        cerrarDialogo();
        recargarCreditos();
    };

    const nuevaSolicitud = () => {
        if (!canEdit) return;

        abrirDialogo(DIALOGO.CREAR);
    };

    const abrirSimulador = () => {
        if (!canEdit) return;

        abrirDialogo(DIALOGO.SIMULAR);
    };

    const verCredito = (credito) => {
        abrirDialogo(DIALOGO.DETALLE, credito);
    };

    const editarCredito = (credito) => {
        if (
            !canEdit ||
            credito.estado !== ESTADO_CREDITO.PENDIENTE
        ) {
            return;
        }

        abrirDialogo(DIALOGO.EDITAR, credito);
    };

    const aprobarCredito = (credito) => {
        if (
            !canEdit ||
            credito.estado !== ESTADO_CREDITO.PENDIENTE
        ) {
            return;
        }

        abrirDialogo(DIALOGO.APROBAR, credito);
    };

    const rechazarCredito = (credito) => {
        if (
            !canEdit ||
            credito.estado !== ESTADO_CREDITO.PENDIENTE
        ) {
            return;
        }

        abrirDialogo(DIALOGO.RECHAZAR, credito);
    };

    const desembolsarCredito = (credito) => {
        if (
            !canEdit ||
            credito.estado !== ESTADO_CREDITO.APROBADO
        ) {
            return;
        }

        abrirDialogo(DIALOGO.DESEMBOLSAR, credito);
    };

    // NOTIFICACIONES DE OPERACIONES EXITOSAS

    const solicitudGuardada = () => {
        notificar(
            dialogo === DIALOGO.EDITAR
                ? 'Solicitud actualizada correctamente.'
                : 'Solicitud registrada correctamente.'
        );
    };

    const creditoAprobado = () => {
        notificar(
            'Crédito aprobado. Amortización generada correctamente.'
        );
    };

    const creditoRechazado = () => {
        notificar(
            'Solicitud rechazada correctamente.',
            'info'
        );
    };

    const creditoDesembolsado = () => {
        notificar(
            'Desembolso registrado. El crédito se encuentra vigente.'
        );
    };

    // RESUMEN DE LA PÁGINA ACTUAL

    const pendientes = creditos.filter(
        (credito) =>
            credito.estado === ESTADO_CREDITO.PENDIENTE
    ).length;

    const aprobados = creditos.filter(
        (credito) =>
            credito.estado === ESTADO_CREDITO.APROBADO
    ).length;

    const vigentes = creditos.filter(
        (credito) =>
            credito.estado === ESTADO_CREDITO.VIGENTE
    ).length;

    const mostrarIndicador = (valor) =>
        loading || error ? '—' : valor;

    return (
        <Box sx={{ p: { xs: 1, sm: 2, md: 3 } }}>

            <Stack spacing={3}>

                {/* ENCABEZADO */}

                <Stack
                    direction={{ xs: 'column', md: 'row' }}
                    justifyContent="space-between"
                    alignItems={{
                        xs: 'stretch',
                        md: 'center'
                    }}
                    spacing={2}
                >
                    <Box>
                        <Typography
                            variant="h4"
                            fontWeight={700}
                            color="success.dark"
                        >
                            Gestión de créditos
                        </Typography>

                        <Typography color="text.secondary">
                            Administración de solicitudes
                            y financiamientos
                        </Typography>
                    </Box>

                    {canEdit && (
                        <Stack
                            direction={{
                                xs: 'column',
                                sm: 'row'
                            }}
                            spacing={1.5}
                        >
                            <Button
                                variant="outlined"
                                color="success"
                                startIcon={<CalculateIcon />}
                                onClick={abrirSimulador}
                            >
                                Simulador
                            </Button>

                            <Button
                                variant="contained"
                                color="success"
                                startIcon={<AddIcon />}
                                onClick={nuevaSolicitud}
                            >
                                Nueva solicitud
                            </Button>
                        </Stack>
                    )}
                </Stack>

                {/* TARJETAS DE RESUMEN */}

                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: {
                            xs: '1fr',
                            sm: 'repeat(2, 1fr)',
                            lg: 'repeat(4, 1fr)'
                        },
                        gap: 2
                    }}
                >
                    <TarjetaResumen
                        titulo="Total de resultados"
                        valor={mostrarIndicador(total)}
                        color="primary.main"
                        icono={
                            <RequestQuoteIcon
                                sx={{ fontSize: 40 }}
                            />
                        }
                    />

                    <TarjetaResumen
                        titulo="Pendientes en página"
                        valor={mostrarIndicador(pendientes)}
                        color="warning.main"
                        icono={
                            <PendingActionsIcon
                                sx={{ fontSize: 40 }}
                            />
                        }
                    />

                    <TarjetaResumen
                        titulo="Aprobados en página"
                        valor={mostrarIndicador(aprobados)}
                        color="info.main"
                        icono={
                            <CheckCircleOutlineIcon
                                sx={{ fontSize: 40 }}
                            />
                        }
                    />

                    <TarjetaResumen
                        titulo="Vigentes en página"
                        valor={mostrarIndicador(vigentes)}
                        color="success.main"
                        icono={
                            <AccountBalanceWalletIcon
                                sx={{ fontSize: 40 }}
                            />
                        }
                    />
                </Box>

                {/* INFORMACIÓN DE PERMISOS */}

                {!canEdit && (
                    <Alert severity="info">
                        {rol === 'GESTOR'
                            ? 'Puede consultar los créditos de sus clientes asignados.'
                            : 'El módulo se encuentra disponible en modo de consulta.'}
                    </Alert>
                )}

                {/* FILTROS */}

                <Paper
                    variant="outlined"
                    sx={{
                        p: 2,
                        borderRadius: 3
                    }}
                >
                    <Stack
                        direction={{
                            xs: 'column',
                            md: 'row'
                        }}
                        spacing={2}
                        alignItems={{
                            xs: 'stretch',
                            md: 'center'
                        }}
                    >
                        <TextField
                            label="Buscar crédito"
                            placeholder="Código o cliente"
                            value={busqueda}
                            onChange={(event) =>
                                setBusqueda(
                                    event.target.value
                                )
                            }
                            size="small"
                            fullWidth
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment
                                            position="start"
                                        >
                                            <SearchIcon />
                                        </InputAdornment>
                                    )
                                }
                            }}
                        />

                        <TextField
                            select
                            label="Estado"
                            value={estado}
                            onChange={cambiarEstado}
                            size="small"
                            sx={{
                                minWidth: {
                                    xs: '100%',
                                    md: 200
                                }
                            }}
                        >
                            <MenuItem value="">
                                Todos los estados
                            </MenuItem>

                            {ESTADOS_CREDITO.map(
                                (item) => (
                                    <MenuItem
                                        key={item}
                                        value={item}
                                    >
                                        {item}
                                    </MenuItem>
                                )
                            )}
                        </TextField>

                        <Stack
                            direction="row"
                            spacing={1}
                            justifyContent="flex-end"
                        >
                            <Tooltip title="Limpiar filtros">
                                <IconButton
                                    onClick={limpiarFiltros}
                                    aria-label="Limpiar filtros"
                                >
                                    <FilterAltOffIcon />
                                </IconButton>
                            </Tooltip>

                            <Tooltip title="Actualizar listado">
                                <span>
                                    <IconButton
                                        color="success"
                                        onClick={recargarCreditos}
                                        disabled={loading}
                                        aria-label="Actualizar listado"
                                    >
                                        <RefreshIcon />
                                    </IconButton>
                                </span>
                            </Tooltip>
                        </Stack>
                    </Stack>
                </Paper>

                {/* ERRORES DE CONSULTA */}

                {error && (
                    <Alert
                        severity="error"
                        action={
                            <Button
                                color="inherit"
                                size="small"
                                onClick={recargarCreditos}
                            >
                                Reintentar
                            </Button>
                        }
                    >
                        {error}
                    </Alert>
                )}

                {/* TABLA PRINCIPAL */}

                <CreditoTable
                    creditos={creditos}
                    loading={loading}
                    total={total}
                    page={page}
                    perPage={perPage}

                    onPageChange={setPage}
                    onPerPageChange={cambiarPerPage}

                    onView={verCredito}
                    onEdit={editarCredito}
                    onApprove={aprobarCredito}
                    onReject={rechazarCredito}
                    onDisburse={desembolsarCredito}

                    canEdit={canEdit}
                />

                <Typography
                    variant="caption"
                    color="text.secondary"
                >
                    Los indicadores por estado corresponden
                    únicamente a los créditos de la página actual.
                </Typography>

            </Stack>

            {/* FORMULARIO DE SOLICITUD */}

            {canEdit && (
                <CreditoForm
                    open={
                        dialogo === DIALOGO.CREAR ||
                        dialogo === DIALOGO.EDITAR
                    }
                    credito={
                        dialogo === DIALOGO.EDITAR
                            ? creditoSeleccionado
                            : null
                    }
                    onClose={cerrarOperacion}
                    onSaved={solicitudGuardada}
                />
            )}

            {/* DETALLE DEL CRÉDITO */}

            <CreditoDetalle
                open={dialogo === DIALOGO.DETALLE}
                creditoId={
                    dialogo === DIALOGO.DETALLE
                        ? creditoSeleccionado?.id
                        : null
                }
                onClose={cerrarDialogo}
            />

            {/* SIMULADOR */}

            {canEdit && (
                <Dialog
                    open={dialogo === DIALOGO.SIMULAR}
                    onClose={cerrarDialogo}
                    fullWidth
                    maxWidth="lg"
                >
                    <DialogTitle>
                        Simulador de financiamiento
                    </DialogTitle>

                    <DialogContent dividers>
                        {dialogo === DIALOGO.SIMULAR && (
                            <SimuladorCredito />
                        )}
                    </DialogContent>

                    <DialogActions>
                        <Button
                            onClick={cerrarDialogo}
                            color="inherit"
                        >
                            Cerrar
                        </Button>
                    </DialogActions>
                </Dialog>
            )}

            {/* APROBACIÓN */}

            {canEdit && (
                <AprobarCreditoDialog
                    open={dialogo === DIALOGO.APROBAR}
                    credito={
                        dialogo === DIALOGO.APROBAR
                            ? creditoSeleccionado
                            : null
                    }
                    onClose={cerrarOperacion}
                    onSaved={creditoAprobado}
                />
            )}

            {/* RECHAZO */}

            {canEdit && (
                <RechazarCreditoDialog
                    open={dialogo === DIALOGO.RECHAZAR}
                    credito={
                        dialogo === DIALOGO.RECHAZAR
                            ? creditoSeleccionado
                            : null
                    }
                    onClose={cerrarOperacion}
                    onSaved={creditoRechazado}
                />
            )}

            {/* DESEMBOLSO */}

            {canEdit && (
                <DesembolsarCreditoDialog
                    open={dialogo === DIALOGO.DESEMBOLSAR}
                    credito={
                        dialogo === DIALOGO.DESEMBOLSAR
                            ? creditoSeleccionado
                            : null
                    }
                    onClose={cerrarOperacion}
                    onSaved={creditoDesembolsado}
                />
            )}

            {/* NOTIFICACIONES */}

            <Snackbar
                open={notificacion.open}
                autoHideDuration={5000}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'right'
                }}
                onClose={(_, motivo) => {
                    if (motivo === 'clickaway') return;

                    setNotificacion((anterior) => ({
                        ...anterior,
                        open: false
                    }));
                }}
            >
                <Alert
                    severity={notificacion.severity}
                    variant="filled"
                    onClose={() =>
                        setNotificacion((anterior) => ({
                            ...anterior,
                            open: false
                        }))
                    }
                    sx={{ width: '100%' }}
                >
                    {notificacion.mensaje}
                </Alert>
            </Snackbar>

        </Box>
    );
}
