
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

import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';

import { creditosApi } from '../../api/creditosApi';

import {
    formatearMoneda,
    formatearPorcentaje
} from '../../utils/formatters';

import { ESTADO_CREDITO } from '../../constants/creditos';

export default function RechazarCreditoDialog({
                                                  open,
                                                  onClose,
                                                  onSaved,
                                                  credito = null
                                              }) {
    const [motivo, setMotivo] = useState('');
    const [confirmado, setConfirmado] = useState(false);

    const [rechazando, setRechazando] = useState(false);

    const [errores, setErrores] = useState({});
    const [errorGeneral, setErrorGeneral] = useState('');
    const [conflicto, setConflicto] = useState(false);

    const pendiente =
        credito?.estado === ESTADO_CREDITO.PENDIENTE;

    useEffect(() => {
        if (!open) return;

        setMotivo('');
        setConfirmado(false);
        setErrores({});
        setErrorGeneral('');
        setConflicto(false);

    }, [open, credito]);

    const cambiarMotivo = (event) => {
        setMotivo(event.target.value);

        setConfirmado(false);
        setErrores({});
        setErrorGeneral('');
    };

    const cerrar = () => {
        if (!rechazando) {
            onClose();
        }
    };

    const rechazar = async () => {
        if (
            rechazando ||
            !credito ||
            !pendiente ||
            !confirmado ||
            conflicto
        ) {
            return;
        }

        setErrores({});
        setErrorGeneral('');

        if (!motivo.trim()) {
            setErrores({
                motivo: [
                    'Debe indicar el motivo del rechazo.'
                ]
            });

            return;
        }

        setRechazando(true);

        let respuesta;

        try {
            respuesta = await creditosApi.rechazar(
                credito.id,
                motivo.trim()
            );

        } catch (error) {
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
                        'No tiene permisos para rechazar créditos.'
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
                        'El estado del crédito ha cambiado. Actualice el listado.'
                    );
                    break;

                default:
                    setErrorGeneral(
                        data?.message ??
                        'No fue posible rechazar la solicitud.'
                    );
            }

            return;

        } finally {
            setRechazando(false);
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
            disableEscapeKeyDown={rechazando}
        >
            <DialogTitle>
                <Stack
                    direction="row"
                    spacing={2}
                    alignItems="center"
                >
                    <CancelOutlinedIcon
                        color="error"
                        sx={{ fontSize: 38 }}
                    />

                    <Box sx={{ minWidth: 0 }}>
                        <Typography
                            variant="h6"
                            component="span"
                            fontWeight={600}
                        >
                            Rechazar solicitud de crédito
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

                        {!pendiente && (
                            <Alert severity="warning">
                                Solo pueden rechazarse créditos
                                en estado PENDIENTE.
                            </Alert>
                        )}

                        <Paper
                            variant="outlined"
                            sx={{ p: 2, borderRadius: 2 }}
                        >
                            <Stack
                                direction="row"
                                justifyContent="space-between"
                                alignItems="center"
                                mb={2}
                            >
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    Estado actual
                                </Typography>

                                <Chip
                                    label={credito.estado}
                                    color={
                                        pendiente
                                            ? 'warning'
                                            : 'default'
                                    }
                                    size="small"
                                    variant="outlined"
                                />
                            </Stack>

                            <Typography
                                variant="caption"
                                color="text.secondary"
                            >
                                Cliente
                            </Typography>

                            <Typography
                                variant="h6"
                                fontWeight={600}
                                mb={2}
                            >
                                {credito.cliente?.nombre_completo ??
                                    `Cliente #${credito.cliente_id}`}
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
                                <Box>
                                    <Typography
                                        variant="caption"
                                        color="text.secondary"
                                    >
                                        Monto solicitado
                                    </Typography>

                                    <Typography
                                        variant="h5"
                                        fontWeight={600}
                                    >
                                        {formatearMoneda(
                                            credito.monto
                                        )}
                                    </Typography>
                                </Box>

                                <Box>
                                    <Typography
                                        variant="caption"
                                        color="text.secondary"
                                    >
                                        Plazo solicitado
                                    </Typography>

                                    <Typography
                                        variant="h5"
                                        fontWeight={600}
                                    >
                                        {credito.plazo_meses} meses
                                    </Typography>
                                </Box>

                                <Box>
                                    <Typography
                                        variant="caption"
                                        color="text.secondary"
                                    >
                                        Interés mensual
                                    </Typography>

                                    <Typography fontWeight={600}>
                                        {formatearPorcentaje(
                                            credito.tasa_interes
                                        )}
                                    </Typography>
                                </Box>
                            </Box>
                        </Paper>

                        <TextField
                            label="Motivo del rechazo"
                            value={motivo}
                            onChange={cambiarMotivo}
                            multiline
                            minRows={4}
                            fullWidth
                            required
                            disabled={
                                rechazando ||
                                !pendiente ||
                                conflicto
                            }
                            error={Boolean(errores.motivo)}
                            helperText={
                                errores.motivo?.[0] ??
                                'Indique la razón por la que se rechaza la solicitud.'
                            }
                        />

                        <Alert severity="warning">
                            La solicitud pasará al estado
                            RECHAZADO y no podrá editarse,
                            aprobarse ni desembolsarse.

                            El registro permanecerá disponible
                            para consultas históricas.
                        </Alert>

                        <FormControlLabel
                            control={
                                <Checkbox
                                    color="error"
                                    checked={confirmado}
                                    onChange={(event) =>
                                        setConfirmado(
                                            event.target.checked
                                        )
                                    }
                                    disabled={
                                        rechazando ||
                                        !pendiente ||
                                        !motivo.trim() ||
                                        conflicto
                                    }
                                />
                            }
                            label={
                                'Confirmo el rechazo de esta solicitud.'
                            }
                        />

                    </Stack>
                )}

            </DialogContent>

            <DialogActions sx={{ p: 2 }}>
                <Button
                    onClick={cerrar}
                    color="inherit"
                    disabled={rechazando}
                >
                    Cancelar
                </Button>

                <Button
                    variant="contained"
                    color="error"
                    onClick={rechazar}
                    disabled={
                        rechazando ||
                        !pendiente ||
                        !motivo.trim() ||
                        !confirmado ||
                        conflicto
                    }
                    startIcon={
                        rechazando
                            ? <CircularProgress
                                size={18}
                                color="inherit"
                            />
                            : <CancelOutlinedIcon />
                    }
                >
                    {rechazando
                        ? 'Rechazando...'
                        : 'Confirmar rechazo'}
                </Button>
            </DialogActions>

        </Dialog>
    );
}
