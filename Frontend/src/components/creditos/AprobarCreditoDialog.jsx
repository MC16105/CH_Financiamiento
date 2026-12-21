
import { useEffect, useState } from 'react';

import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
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

import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import CalculateIcon from '@mui/icons-material/Calculate';

import { creditosApi } from '../../api/creditosApi';

import {
    formatearMoneda,
    formatearPorcentaje
} from '../../utils/formatters';

import { obtenerMananaSV } from '../../utils/fechas';

import { ESTADO_CREDITO } from '../../constants/creditos';

import AmortizacionTable from './AmortizacionTable';

export default function AprobarCreditoDialog({
                                                 open,
                                                 onClose,
                                                 onSaved,
                                                 credito = null
                                             }) {
    const [fechaPrimerPago, setFechaPrimerPago] =
        useState('');

    const [simulacion, setSimulacion] = useState(null);
    const [confirmado, setConfirmado] = useState(false);

    const [simulando, setSimulando] = useState(false);
    const [aprobando, setAprobando] = useState(false);

    const [errores, setErrores] = useState({});
    const [errorGeneral, setErrorGeneral] = useState('');

    const [conflicto, setConflicto] = useState(false);

    const ocupado = simulando || aprobando;

    const pendiente =
        credito?.estado === ESTADO_CREDITO.PENDIENTE;

    useEffect(() => {
        if (!open) return;

        setFechaPrimerPago('');
        setSimulacion(null);
        setConfirmado(false);
        setErrores({});
        setErrorGeneral('');
        setConflicto(false);

    }, [open, credito]);

    const cambiarFecha = (event) => {
        setFechaPrimerPago(event.target.value);

        // Invalidar cualquier simulación anterior
        setSimulacion(null);
        setConfirmado(false);
        setErrores({});
        setErrorGeneral('');
    };

    const cerrar = () => {
        if (!ocupado) {
            onClose();
        }
    };

    const manejarError = (error) => {
        const status = error.response?.status;
        const data = error.response?.data;

        switch (status) {
            case 422:
                setErrores(data?.errors ?? {});
                setErrorGeneral(
                    'Verifique los datos ingresados.'
                );
                break;

            case 401:
                setErrorGeneral(
                    'Su sesión ha expirado.'
                );
                break;

            case 403:
                setErrorGeneral(
                    'No tiene permisos para esta operación.'
                );
                break;

            case 409:
                setConflicto(true);
                setSimulacion(null);
                setConfirmado(false);

                setErrorGeneral(
                    data?.message ??
                    'El estado del crédito ha cambiado. Cierre el diálogo y actualice el listado.'
                );
                break;

            default:
                setErrorGeneral(
                    data?.message ??
                    'No fue posible completar la operación.'
                );
        }
    };

    const previsualizar = async () => {
        if (
            ocupado ||
            !credito ||
            !pendiente ||
            conflicto
        ) {
            return;
        }

        setErrores({});
        setErrorGeneral('');
        setSimulacion(null);
        setConfirmado(false);

        if (
            !fechaPrimerPago ||
            fechaPrimerPago < obtenerMananaSV()
        ) {
            setErrores({
                fecha_primer_pago: [
                    'Seleccione una fecha posterior a hoy.'
                ]
            });

            return;
        }

        setSimulando(true);

        try {
            const respuesta = await creditosApi.simular({
                monto: String(credito.monto),

                tasa_interes:
                    String(credito.tasa_interes),

                plazo_meses:
                    Number(credito.plazo_meses),

                fecha_primer_pago:
                fechaPrimerPago
            });

            const resultado =
                respuesta.data ?? respuesta;

            if (
                !Array.isArray(resultado.cuotas) ||
                resultado.cuotas.length !==
                Number(credito.plazo_meses)
            ) {
                throw new Error(
                    'Respuesta de amortización inesperada'
                );
            }

            setSimulacion(resultado);

        } catch (error) {
            manejarError(error);

        } finally {
            setSimulando(false);
        }
    };

    const aprobar = async () => {
        if (
            ocupado ||
            !credito ||
            !pendiente ||
            !simulacion ||
            !confirmado ||
            conflicto
        ) {
            return;
        }

        setErrores({});
        setErrorGeneral('');
        setAprobando(true);

        let respuesta;

        try {
            // Consultar nuevamente las condiciones
            // antes de enviar la aprobación.
            const consulta =
                await creditosApi.obtener(credito.id);

            const actual = consulta.data ?? consulta;

            const condicionesCambiaron =
                actual.estado !== ESTADO_CREDITO.PENDIENTE ||
                Number(actual.monto) !== Number(credito.monto) ||
                Number(actual.tasa_interes) !==
                Number(credito.tasa_interes) ||
                Number(actual.plazo_meses) !==
                Number(credito.plazo_meses);

            if (condicionesCambiaron) {
                setConflicto(true);
                setSimulacion(null);
                setConfirmado(false);

                setErrorGeneral(
                    'Las condiciones del crédito han cambiado. Cierre el diálogo y actualice el listado.'
                );

                return;
            }

            respuesta = await creditosApi.aprobar(
                credito.id,
                fechaPrimerPago
            );

        } catch (error) {
            manejarError(error);
            return;

        } finally {
            setAprobando(false);
        }

        onSaved?.(respuesta);
        onClose();
    };

    return (
        <Dialog
            open={open}
            onClose={cerrar}
            fullWidth
            maxWidth="lg"
            disableEscapeKeyDown={ocupado}
        >
            <DialogTitle>
                <Stack
                    direction="row"
                    spacing={2}
                    alignItems="center"
                >
                    <CheckCircleOutlineIcon
                        color="success"
                        sx={{ fontSize: 38 }}
                    />

                    <Box sx={{ flexGrow: 1 }}>
                        <Typography
                            variant="h6"
                            component="span"
                            fontWeight={600}
                        >
                            Aprobar solicitud de crédito
                        </Typography>

                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ overflowWrap: 'anywhere' }}
                        >
                            {credito?.codigo}
                        </Typography>
                    </Box>

                    {credito && (
                        <Chip
                            label={credito.estado}
                            color={
                                pendiente
                                    ? 'warning'
                                    : 'default'
                            }
                            variant="outlined"
                        />
                    )}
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

                        {!pendiente && (
                            <Alert severity="warning">
                                Solo pueden aprobarse créditos
                                en estado PENDIENTE.
                            </Alert>
                        )}

                        <Paper
                            variant="outlined"
                            sx={{ p: 3, borderRadius: 2 }}
                        >
                            <Typography
                                variant="caption"
                                color="text.secondary"
                            >
                                Cliente
                            </Typography>

                            <Typography
                                variant="h6"
                                fontWeight={600}
                                mb={3}
                            >
                                {credito.cliente?.nombre_completo ??
                                    `Cliente #${credito.cliente_id}`}
                            </Typography>

                            <Box
                                sx={{
                                    display: 'grid',
                                    gridTemplateColumns: {
                                        xs: '1fr',
                                        sm: 'repeat(3, 1fr)'
                                    },
                                    gap: 2
                                }}
                            >
                                <Box>
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        Monto solicitado
                                    </Typography>

                                    <Typography
                                        variant="h5"
                                        fontWeight={600}
                                        color="success.main"
                                    >
                                        {formatearMoneda(
                                            credito.monto
                                        )}
                                    </Typography>
                                </Box>

                                <Box>
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        Interés mensual
                                    </Typography>

                                    <Typography
                                        variant="h5"
                                        fontWeight={600}
                                    >
                                        {formatearPorcentaje(
                                            credito.tasa_interes
                                        )}
                                    </Typography>
                                </Box>

                                <Box>
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        Plazo
                                    </Typography>

                                    <Typography
                                        variant="h5"
                                        fontWeight={600}
                                    >
                                        {credito.plazo_meses} meses
                                    </Typography>
                                </Box>
                            </Box>
                        </Paper>

                        <TextField
                            label="Fecha del primer pago"
                            type="date"
                            value={fechaPrimerPago}
                            onChange={cambiarFecha}
                            fullWidth
                            required
                            disabled={
                                ocupado ||
                                !pendiente ||
                                conflicto
                            }
                            error={Boolean(
                                errores.fecha_primer_pago
                            )}
                            helperText={
                                errores.fecha_primer_pago?.[0] ??
                                'Debe ser posterior a la fecha actual.'
                            }
                            slotProps={{
                                inputLabel: {
                                    shrink: true
                                },
                                htmlInput: {
                                    min: obtenerMananaSV()
                                }
                            }}
                        />

                        <Button
                            variant="outlined"
                            color="success"
                            onClick={previsualizar}
                            disabled={
                                ocupado ||
                                !pendiente ||
                                !fechaPrimerPago ||
                                conflicto
                            }
                            startIcon={
                                simulando
                                    ? <CircularProgress
                                        size={18}
                                        color="inherit"
                                    />
                                    : <CalculateIcon />
                            }
                        >
                            {simulando
                                ? 'Calculando...'
                                : 'Previsualizar amortización'}
                        </Button>

                        {simulacion && (
                            <AmortizacionTable
                                cuotas={simulacion.cuotas}
                                resumen={simulacion}
                                mostrarPagos={false}
                            />
                        )}

                        <Alert severity="warning">
                            Al aprobar la solicitud se generará
                            la tabla de amortización definitiva.

                            El crédito pasará al estado APROBADO
                            y ya no podrá editarse.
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
                                        !simulacion ||
                                        ocupado ||
                                        !pendiente ||
                                        conflicto
                                    }
                                />
                            }
                            label={
                                'Confirmo que he revisado las condiciones financieras.'
                            }
                        />

                    </Stack>
                )}

            </DialogContent>

            <DialogActions sx={{ p: 2 }}>
                <Button
                    onClick={cerrar}
                    color="inherit"
                    disabled={ocupado}
                >
                    Cancelar
                </Button>

                <Button
                    variant="contained"
                    color="success"
                    onClick={aprobar}
                    disabled={
                        ocupado ||
                        !pendiente ||
                        !simulacion ||
                        !confirmado ||
                        conflicto
                    }
                    startIcon={
                        aprobando
                            ? <CircularProgress
                                size={18}
                                color="inherit"
                            />
                            : <CheckCircleOutlineIcon />
                    }
                >
                    {aprobando
                        ? 'Aprobando...'
                        : 'Confirmar aprobación'}
                </Button>
            </DialogActions>

        </Dialog>
    );
}
