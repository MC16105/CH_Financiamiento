
import { useEffect, useState } from 'react';

import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    Box,
    Stack,
    Paper,
    Alert,
    Chip,
    Checkbox,
    FormControlLabel,
    CircularProgress
} from '@mui/material';

import PaymentsIcon from '@mui/icons-material/Payments';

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

function CampoFinanciero({ titulo, valor }) {
    return (
        <Box>
            <Typography
                variant="caption"
                color="text.secondary"
            >
                {titulo}
            </Typography>

            <Typography
                variant="h6"
                fontWeight={600}
            >
                {valor}
            </Typography>
        </Box>
    );
}

export default function DesembolsarCreditoDialog({
                                                     open,
                                                     onClose,
                                                     onSaved,
                                                     credito = null
                                                 }) {
    const [confirmado, setConfirmado] = useState(false);

    const [desembolsando, setDesembolsando] =
        useState(false);

    const [errorGeneral, setErrorGeneral] = useState('');
    const [conflicto, setConflicto] = useState(false);

    const aprobado =
        credito?.estado === ESTADO_CREDITO.APROBADO;

    useEffect(() => {
        if (!open) return;

        setConfirmado(false);
        setErrorGeneral('');
        setConflicto(false);

    }, [open, credito]);

    const cerrar = () => {
        if (!desembolsando) {
            onClose();
        }
    };

    const desembolsar = async () => {
        if (
            desembolsando ||
            !credito ||
            !aprobado ||
            !confirmado ||
            conflicto
        ) {
            return;
        }

        setErrorGeneral('');
        setDesembolsando(true);

        let respuesta;

        try {
            respuesta = await creditosApi.desembolsar(
                credito.id
            );

        } catch (error) {
            const status = error.response?.status;
            const data = error.response?.data;

            switch (status) {
                case 401:
                    setErrorGeneral(
                        'Su sesión ha expirado.'
                    );
                    break;

                case 403:
                    setErrorGeneral(
                        'No tiene permisos para desembolsar créditos.'
                    );
                    break;

                case 404:
                    setConflicto(true);

                    setErrorGeneral(
                        'El crédito solicitado no existe.'
                    );
                    break;

                case 409:
                    setConflicto(true);
                    setConfirmado(false);

                    setErrorGeneral(
                        data?.message ??
                        'El crédito ya no se encuentra disponible para desembolso. Actualice el listado.'
                    );
                    break;

                case 422:
                    setErrorGeneral(
                        Object.values(data?.errors ?? {})
                            .flat()
                            .join(' ') ||
                        data?.message ||
                        'No se cumplen las condiciones para el desembolso.'
                    );
                    break;

                default:
                    setConflicto(true);
                    setConfirmado(false);

                    setErrorGeneral(
                        'No fue posible confirmar el resultado del desembolso. Consulte el estado del crédito antes de intentar nuevamente.'
                    );
            }

            return;

        } finally {
            setDesembolsando(false);
        }

        onSaved?.(respuesta);
        onClose();
    };

    return (
        <Dialog
            open={open}
            onClose={cerrar}
            fullWidth
            maxWidth="sm"
            disableEscapeKeyDown={desembolsando}
        >
            <DialogTitle>
                <Stack
                    direction="row"
                    spacing={2}
                    alignItems="center"
                >
                    <PaymentsIcon
                        color="success"
                        sx={{ fontSize: 38 }}
                    />

                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                        <Typography
                            variant="h6"
                            component="span"
                            fontWeight={600}
                        >
                            Desembolsar crédito
                        </Typography>

                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ overflowWrap: 'anywhere' }}
                        >
                            {credito?.codigo}
                        </Typography>
                    </Box>
                </Stack>
            </DialogTitle>

            <DialogContent dividers>

                {credito && (
                    <Stack spacing={3}>

                        {errorGeneral && (
                            <Alert severity="error">
                                {errorGeneral}
                            </Alert>
                        )}

                        {!aprobado && (
                            <Alert severity="warning">
                                Solo pueden desembolsarse
                                créditos en estado APROBADO.
                            </Alert>
                        )}

                        <Stack
                            direction="row"
                            justifyContent="space-between"
                            alignItems="center"
                        >
                            <Typography
                                color="text.secondary"
                                variant="body2"
                            >
                                Estado actual
                            </Typography>

                            <Chip
                                label={credito.estado}
                                color={
                                    COLORES_ESTADO_CREDITO[
                                        credito.estado
                                        ] ?? 'default'
                                }
                                variant="outlined"
                                size="small"
                            />
                        </Stack>

                        {/* BENEFICIARIO */}

                        <Box>
                            <Typography
                                variant="caption"
                                color="text.secondary"
                            >
                                Beneficiario
                            </Typography>

                            <Typography
                                variant="h6"
                                fontWeight={600}
                            >
                                {credito.cliente?.nombre_completo ??
                                    `Cliente #${credito.cliente_id}`}
                            </Typography>

                            <Typography
                                variant="body2"
                                color="text.secondary"
                            >
                                {credito.cliente?.documento ?? '—'}
                            </Typography>
                        </Box>

                        {/* MONTO DEL DESEMBOLSO */}

                        <Paper
                            variant="outlined"
                            sx={{
                                p: 3,
                                borderRadius: 2,
                                borderColor: 'success.main',
                                textAlign: 'center'
                            }}
                        >
                            <Typography color="text.secondary">
                                Monto a entregar al cliente
                            </Typography>

                            <Typography
                                variant="h3"
                                fontWeight={700}
                                color="success.main"
                                sx={{ my: 1 }}
                            >
                                {formatearMoneda(
                                    credito.monto
                                )}
                            </Typography>

                            <Typography
                                variant="caption"
                                color="text.secondary"
                            >
                                USD — Dólares estadounidenses
                            </Typography>
                        </Paper>

                        {/* CONDICIONES FINANCIERAS */}

                        <Paper
                            variant="outlined"
                            sx={{ p: 2, borderRadius: 2 }}
                        >
                            <Typography
                                variant="subtitle1"
                                fontWeight={600}
                                mb={2}
                            >
                                Condiciones del crédito
                            </Typography>

                            <Box
                                sx={{
                                    display: 'grid',
                                    gridTemplateColumns: {
                                        xs: '1fr',
                                        sm: 'repeat(2, 1fr)'
                                    },
                                    gap: 2
                                }}
                            >
                                <CampoFinanciero
                                    titulo="Interés mensual"
                                    valor={formatearPorcentaje(
                                        credito.tasa_interes
                                    )}
                                />

                                <CampoFinanciero
                                    titulo="Plazo"
                                    valor={
                                        `${credito.plazo_meses} meses`
                                    }
                                />

                                <CampoFinanciero
                                    titulo="Cuota mensual"
                                    valor={formatearMoneda(
                                        credito.cuota_mensual
                                    )}
                                />

                                <CampoFinanciero
                                    titulo="Total intereses"
                                    valor={formatearMoneda(
                                        credito.total_intereses
                                    )}
                                />

                                <CampoFinanciero
                                    titulo="Total a pagar"
                                    valor={formatearMoneda(
                                        credito.total_pagar
                                    )}
                                />

                                <CampoFinanciero
                                    titulo="Fecha del primer pago"
                                    valor={formatearFecha(
                                        credito.fecha_primer_pago
                                    )}
                                />

                                <CampoFinanciero
                                    titulo="Fecha de aprobación"
                                    valor={formatearFecha(
                                        credito.fecha_aprobacion
                                    )}
                                />
                            </Box>
                        </Paper>

                        {aprobado && (
                            <Alert severity="success">
                                La tabla de amortización fue
                                generada durante la aprobación.
                                No se generarán nuevas cuotas.
                            </Alert>
                        )}

                        <Alert severity="warning">
                            Confirme esta operación únicamente
                            cuando el dinero haya sido entregado
                            al cliente.

                            El crédito pasará al estado VIGENTE
                            y quedará habilitado para recibir pagos.
                        </Alert>

                        <FormControlLabel
                            control={
                                <Checkbox
                                    color="success"
                                    checked={confirmado}
                                    onChange={(event) =>
                                        setConfirmado(
                                            event.target.checked
                                        )
                                    }
                                    disabled={
                                        desembolsando ||
                                        !aprobado ||
                                        conflicto
                                    }
                                />
                            }
                            label={
                                'Confirmo que el cliente ha recibido el monto autorizado.'
                            }
                        />

                    </Stack>
                )}

            </DialogContent>

            <DialogActions sx={{ p: 2 }}>
                <Button
                    onClick={cerrar}
                    color="inherit"
                    disabled={desembolsando}
                >
                    Cancelar
                </Button>

                <Button
                    variant="contained"
                    color="success"
                    onClick={desembolsar}
                    disabled={
                        desembolsando ||
                        !aprobado ||
                        !confirmado ||
                        conflicto
                    }
                    startIcon={
                        desembolsando
                            ? <CircularProgress
                                size={18}
                                color="inherit"
                            />
                            : <PaymentsIcon />
                    }
                >
                    {desembolsando
                        ? 'Registrando desembolso...'
                        : 'Confirmar desembolso'}
                </Button>
            </DialogActions>

        </Dialog>
    );
}
