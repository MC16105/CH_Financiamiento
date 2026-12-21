
import { useEffect, useState } from 'react';

import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Box,
    Stack,
    Typography,
    Paper,
    Chip,
    Alert,
    Divider,
    CircularProgress,
    IconButton
} from '@mui/material';

import CloseIcon from '@mui/icons-material/Close';
import PersonIcon from '@mui/icons-material/Person';
import RequestQuoteIcon from '@mui/icons-material/RequestQuote';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';

import { creditosApi } from '../../api/creditosApi';

import {
    formatearMoneda,
    formatearFecha,
    formatearPorcentaje
} from '../../utils/formatters';

import {
    ESTADO_CREDITO,
    COLORES_ESTADO_CREDITO
} from '../../constants/creditos';

import AmortizacionTable from './AmortizacionTable';

function CampoDetalle({ titulo, valor }) {
    return (
        <Box>
            <Typography
                variant="caption"
                color="text.secondary"
            >
                {titulo}
            </Typography>

            <Typography
                variant="body1"
                fontWeight={500}
                sx={{ overflowWrap: 'anywhere' }}
            >
                {valor ?? '—'}
            </Typography>
        </Box>
    );
}

function IndicadorFinanciero({
                                 titulo,
                                 valor,
                                 destacado = false
                             }) {
    return (
        <Paper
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
                {titulo}
            </Typography>

            <Typography
                variant="h5"
                fontWeight={600}
                color={
                    destacado
                        ? 'success.main'
                        : 'text.primary'
                }
            >
                {valor}
            </Typography>
        </Paper>
    );
}

export default function CreditoDetalle({
                                           open,
                                           onClose,
                                           creditoId = null
                                       }) {
    const [credito, setCredito] = useState(null);
    const [cuotas, setCuotas] = useState([]);

    const [loading, setLoading] = useState(false);
    const [loadingCuotas, setLoadingCuotas] =
        useState(false);

    const [error, setError] = useState('');
    const [errorCuotas, setErrorCuotas] = useState('');

    useEffect(() => {
        if (!open || !creditoId) return;

        let cancelado = false;

        const cargarDetalle = async () => {
            setLoading(true);
            setLoadingCuotas(false);
            setError('');
            setErrorCuotas('');
            setCredito(null);
            setCuotas([]);

            let detalle;

            try {
                const respuesta =
                    await creditosApi.obtener(creditoId);

                detalle = respuesta.data ?? respuesta;

                if (cancelado) return;

                setCredito(detalle);

            } catch (error) {
                if (cancelado) return;

                const status = error.response?.status;

                if (status === 403) {
                    setError(
                        'No tiene permisos para consultar este crédito.'
                    );

                } else if (status === 404) {
                    setError(
                        'El crédito solicitado no existe.'
                    );

                } else if (status === 401) {
                    setError(
                        'Su sesión ha expirado.'
                    );

                } else {
                    setError(
                        'No fue posible consultar el crédito.'
                    );
                }

                return;

            } finally {
                if (!cancelado) {
                    setLoading(false);
                }
            }

            const tieneAmortizacion = [
                ESTADO_CREDITO.APROBADO,
                ESTADO_CREDITO.VIGENTE,
                ESTADO_CREDITO.LIQUIDADO,
                ESTADO_CREDITO.CANCELADO
            ].includes(detalle.estado);

            if (!tieneAmortizacion || cancelado) {
                return;
            }

            setLoadingCuotas(true);

            try {
                const respuesta =
                    await creditosApi.obtenerCuotas(
                        creditoId
                    );

                if (cancelado) return;

                const registros =
                    respuesta.cuotas ??
                    respuesta.data?.cuotas ??
                    respuesta.data ??
                    respuesta;

                if (!Array.isArray(registros)) {
                    throw new Error(
                        'Formato de cuotas inesperado'
                    );
                }

                setCuotas(registros);

            } catch {
                if (!cancelado) {
                    setErrorCuotas(
                        'No fue posible cargar la tabla de amortización.'
                    );
                }

            } finally {
                if (!cancelado) {
                    setLoadingCuotas(false);
                }
            }
        };

        cargarDetalle();

        return () => {
            cancelado = true;
        };

    }, [open, creditoId]);

    const tieneAmortizacion = [
        ESTADO_CREDITO.APROBADO,
        ESTADO_CREDITO.VIGENTE,
        ESTADO_CREDITO.LIQUIDADO,
        ESTADO_CREDITO.CANCELADO
    ].includes(credito?.estado);

    const gridDetalle = {
        display: 'grid',
        gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            md: 'repeat(3, 1fr)'
        },
        gap: 3
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            fullWidth
            maxWidth="lg"
        >
            <DialogTitle>
                <Stack
                    direction="row"
                    spacing={2}
                    alignItems="center"
                >
                    <RequestQuoteIcon
                        color="success"
                        sx={{ fontSize: 38 }}
                    />

                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                        <Typography
                            variant="h6"
                            component="span"
                            fontWeight={600}
                        >
                            Detalle del crédito
                        </Typography>

                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ overflowWrap: 'anywhere' }}
                        >
                            {credito?.codigo ?? 'CH Financiamiento'}
                        </Typography>
                    </Box>

                    <IconButton
                        onClick={onClose}
                        aria-label="Cerrar detalle"
                    >
                        <CloseIcon />
                    </IconButton>
                </Stack>
            </DialogTitle>

            <DialogContent dividers>

                {loading ? (
                    <Stack
                        alignItems="center"
                        spacing={2}
                        py={6}
                    >
                        <CircularProgress color="success" />

                        <Typography color="text.secondary">
                            Consultando crédito...
                        </Typography>
                    </Stack>

                ) : error ? (
                    <Alert severity="error">
                        {error}
                    </Alert>

                ) : credito && (
                    <Stack spacing={3}>

                        <Stack
                            direction="row"
                            alignItems="center"
                            justifyContent="space-between"
                        >
                            <Typography
                                variant="h6"
                                fontWeight={600}
                            >
                                Crédito #{credito.id}
                            </Typography>

                            <Chip
                                label={credito.estado}
                                color={
                                    COLORES_ESTADO_CREDITO[
                                        credito.estado
                                        ] ?? 'default'
                                }
                                variant="outlined"
                            />
                        </Stack>

                        {/* INFORMACIÓN DEL CLIENTE */}

                        <Paper
                            variant="outlined"
                            sx={{ p: 3, borderRadius: 2 }}
                        >
                            <Stack
                                direction="row"
                                alignItems="center"
                                spacing={1}
                                mb={3}
                            >
                                <PersonIcon color="success" />

                                <Typography
                                    variant="h6"
                                    fontWeight={600}
                                >
                                    Información del cliente
                                </Typography>
                            </Stack>

                            <Box sx={gridDetalle}>
                                <CampoDetalle
                                    titulo="Nombre / Razón social"
                                    valor={
                                        credito.cliente
                                            ?.nombre_completo ??
                                        `Cliente #${credito.cliente_id}`
                                    }
                                />

                                <CampoDetalle
                                    titulo="Documento"
                                    valor={
                                        credito.cliente?.documento
                                    }
                                />

                                <CampoDetalle
                                    titulo="Tipo de persona"
                                    valor={
                                        credito.cliente?.tipo_persona
                                    }
                                />

                                <CampoDetalle
                                    titulo="Teléfono"
                                    valor={
                                        credito.cliente?.telefono
                                    }
                                />

                                <CampoDetalle
                                    titulo="Correo electrónico"
                                    valor={
                                        credito.cliente?.email
                                    }
                                />

                                <CampoDetalle
                                    titulo="Gestor asignado"
                                    valor={
                                        credito.cliente?.gestor?.name ??
                                        (
                                            credito.cliente?.gestor_id
                                                ? `Gestor #${credito.cliente.gestor_id}`
                                                : '—'
                                        )
                                    }
                                />
                            </Box>
                        </Paper>

                        {/* INFORMACIÓN FINANCIERA */}

                        <Box>
                            <Stack
                                direction="row"
                                alignItems="center"
                                spacing={1}
                                mb={2}
                            >
                                <AccountBalanceWalletIcon
                                    color="success"
                                />

                                <Typography
                                    variant="h6"
                                    fontWeight={600}
                                >
                                    Información financiera
                                </Typography>
                            </Stack>

                            <Box
                                sx={{
                                    display: 'grid',
                                    gridTemplateColumns: {
                                        xs: '1fr',
                                        sm: 'repeat(2, 1fr)',
                                        md: 'repeat(3, 1fr)'
                                    },
                                    gap: 2
                                }}
                            >
                                <IndicadorFinanciero
                                    titulo="Monto solicitado"
                                    valor={formatearMoneda(
                                        credito.monto
                                    )}
                                    destacado
                                />

                                <IndicadorFinanciero
                                    titulo="Tasa de interés mensual"
                                    valor={formatearPorcentaje(
                                        credito.tasa_interes
                                    )}
                                />

                                <IndicadorFinanciero
                                    titulo="Plazo"
                                    valor={
                                        `${credito.plazo_meses} meses`
                                    }
                                />

                                {tieneAmortizacion && (
                                    <>
                                        <IndicadorFinanciero
                                            titulo="Cuota mensual"
                                            valor={formatearMoneda(
                                                credito.cuota_mensual
                                            )}
                                        />

                                        <IndicadorFinanciero
                                            titulo="Total intereses"
                                            valor={formatearMoneda(
                                                credito.total_intereses
                                            )}
                                        />

                                        <IndicadorFinanciero
                                            titulo="Total a pagar"
                                            valor={formatearMoneda(
                                                credito.total_pagar
                                            )}
                                        />
                                    </>
                                )}
                            </Box>

                            {tieneAmortizacion && (
                                <Paper
                                    variant="outlined"
                                    sx={{
                                        p: 3,
                                        mt: 2,
                                        borderRadius: 2,
                                        borderColor: 'success.main'
                                    }}
                                >
                                    <Typography
                                        color="text.secondary"
                                    >
                                        Saldo pendiente de pago
                                    </Typography>

                                    <Typography
                                        variant="h4"
                                        color="success.main"
                                        fontWeight={700}
                                    >
                                        {formatearMoneda(
                                            credito.saldo_pendiente
                                        )}
                                    </Typography>
                                </Paper>
                            )}
                        </Box>

                        {/* FECHAS DEL CRÉDITO */}

                        <Paper
                            variant="outlined"
                            sx={{ p: 3, borderRadius: 2 }}
                        >
                            <Stack
                                direction="row"
                                spacing={1}
                                alignItems="center"
                                mb={3}
                            >
                                <CalendarMonthIcon color="success" />

                                <Typography
                                    variant="h6"
                                    fontWeight={600}
                                >
                                    Fechas del crédito
                                </Typography>
                            </Stack>

                            <Box sx={gridDetalle}>
                                <CampoDetalle
                                    titulo="Fecha de solicitud"
                                    valor={formatearFecha(
                                        credito.fecha_solicitud
                                    )}
                                />

                                <CampoDetalle
                                    titulo="Fecha de aprobación"
                                    valor={formatearFecha(
                                        credito.fecha_aprobacion
                                    )}
                                />

                                <CampoDetalle
                                    titulo="Fecha de desembolso"
                                    valor={formatearFecha(
                                        credito.fecha_desembolso
                                    )}
                                />

                                <CampoDetalle
                                    titulo="Fecha del primer pago"
                                    valor={formatearFecha(
                                        credito.fecha_primer_pago
                                    )}
                                />
                            </Box>
                        </Paper>

                        {/* CONTROL ADMINISTRATIVO */}

                        <Paper
                            variant="outlined"
                            sx={{ p: 3, borderRadius: 2 }}
                        >
                            <Typography
                                variant="h6"
                                fontWeight={600}
                                mb={2}
                            >
                                Control administrativo
                            </Typography>

                            <Box sx={gridDetalle}>
                                <CampoDetalle
                                    titulo="Registrado por"
                                    valor={
                                        credito.creador?.name ??
                                        (
                                            credito.creado_por
                                                ? `Usuario #${credito.creado_por}`
                                                : '—'
                                        )
                                    }
                                />

                                <CampoDetalle
                                    titulo="Aprobado por"
                                    valor={
                                        credito.aprobador?.name ??
                                        (
                                            credito.aprobado_por
                                                ? `Usuario #${credito.aprobado_por}`
                                                : '—'
                                        )
                                    }
                                />
                            </Box>

                            <Divider sx={{ my: 2 }} />

                            <Typography
                                variant="caption"
                                color="text.secondary"
                            >
                                Observaciones
                            </Typography>

                            <Typography
                                variant="body2"
                                sx={{
                                    mt: 1,
                                    whiteSpace: 'pre-wrap',
                                    overflowWrap: 'anywhere'
                                }}
                            >
                                {credito.observaciones ||
                                    'Sin observaciones.'}
                            </Typography>
                        </Paper>

                        {/* TABLA DE AMORTIZACIÓN */}

                        {tieneAmortizacion ? (
                            errorCuotas ? (
                                <Alert severity="error">
                                    {errorCuotas}
                                </Alert>
                            ) : (
                                <AmortizacionTable
                                    cuotas={cuotas}
                                    loading={loadingCuotas}
                                    mostrarPagos={true}
                                />
                            )

                        ) : (
                            <Alert
                                severity={
                                    credito.estado ===
                                    ESTADO_CREDITO.RECHAZADO
                                        ? 'warning'
                                        : 'info'
                                }
                            >
                                {credito.estado ===
                                ESTADO_CREDITO.RECHAZADO
                                    ? 'La solicitud fue rechazada.'
                                    : 'La amortización se generará al aprobar la solicitud.'}
                            </Alert>
                        )}

                    </Stack>
                )}

            </DialogContent>

            <DialogActions sx={{ p: 2 }}>
                <Button
                    onClick={onClose}
                    variant="outlined"
                    color="inherit"
                >
                    Cerrar
                </Button>
            </DialogActions>

        </Dialog>
    );
}
