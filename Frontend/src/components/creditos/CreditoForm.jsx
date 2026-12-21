
import { useEffect, useState } from 'react';

import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Autocomplete,
    Button,
    Box,
    Stack,
    Typography,
    Alert,
    Chip,
    CircularProgress
} from '@mui/material';

import SaveIcon from '@mui/icons-material/Save';
import RequestQuoteIcon from '@mui/icons-material/RequestQuote';

import { creditosApi } from '../../api/creditosApi';
import { clientesApi } from '../../api/clientesApi';

const FORM_INICIAL = {
    monto: '',
    tasa_interes: '',
    plazo_meses: '',
    observaciones: ''
};

export default function CreditoForm({
                                        open,
                                        onClose,
                                        onSaved,
                                        credito = null
                                    }) {
    const editando = Boolean(credito?.id);

    const [form, setForm] = useState({
        ...FORM_INICIAL
    });

    const [cliente, setCliente] = useState(null);
    const [clientes, setClientes] = useState([]);
    const [busqueda, setBusqueda] = useState('');

    const [loadingClientes, setLoadingClientes] =
        useState(false);

    const [errorClientes, setErrorClientes] =
        useState('');

    const [guardando, setGuardando] = useState(false);
    const [errores, setErrores] = useState({});
    const [errorGeneral, setErrorGeneral] = useState('');

    const bloqueado =
        editando && credito.estado !== 'PENDIENTE';

    // Inicializar formulario
    useEffect(() => {
        if (!open) return;

        setErrores({});
        setErrorGeneral('');
        setErrorClientes('');
        setBusqueda('');
        setClientes([]);

        if (credito) {
            setForm({
                monto: String(credito.monto ?? ''),
                tasa_interes: String(
                    credito.tasa_interes ?? ''
                ),
                plazo_meses: String(
                    credito.plazo_meses ?? ''
                ),
                observaciones:
                    credito.observaciones ?? ''
            });

            setCliente(credito.cliente ?? null);

        } else {
            setForm({ ...FORM_INICIAL });
            setCliente(null);
        }

    }, [open, credito]);

    // Buscar clientes activos con debounce
    useEffect(() => {
        if (!open || editando) return;

        let cancelado = false;

        setLoadingClientes(true);
        setErrorClientes('');
        setClientes([]);

        const temporizador = setTimeout(async () => {
            try {
                const respuesta = await clientesApi.listar({
                    search: busqueda.trim(),
                    activo: 1,
                    per_page: 15
                });

                if (!cancelado) {
                    setClientes(respuesta.data ?? []);
                }

            } catch {
                if (!cancelado) {
                    setClientes([]);

                    setErrorClientes(
                        'No fue posible consultar los clientes.'
                    );
                }

            } finally {
                if (!cancelado) {
                    setLoadingClientes(false);
                }
            }

        }, 350);

        return () => {
            cancelado = true;
            clearTimeout(temporizador);
        };

    }, [open, editando, busqueda]);

    const cambiarCampo = (event) => {
        const { name, value } = event.target;

        setForm((anterior) => ({
            ...anterior,
            [name]: value
        }));

        setErrores((anteriores) => ({
            ...anteriores,
            [name]: undefined
        }));

        setErrorGeneral('');
    };

    const seleccionarCliente = (_, valor) => {
        setCliente(valor);

        setErrores((anteriores) => ({
            ...anteriores,
            cliente_id: undefined
        }));

        setErrorGeneral('');
    };

    const cerrar = () => {
        if (!guardando) {
            onClose();
        }
    };

    const guardar = async (event) => {
        event.preventDefault();

        if (guardando || bloqueado) return;

        setErrores({});
        setErrorGeneral('');

        if (!editando && !cliente?.id) {
            setErrores({
                cliente_id: [
                    'Debe seleccionar un cliente.'
                ]
            });

            return;
        }

        setGuardando(true);

        let respuesta;

        try {
            const datos = {
                monto: form.monto.trim(),

                tasa_interes:
                    form.tasa_interes.trim(),

                plazo_meses:
                    Number(form.plazo_meses),

                observaciones:
                    form.observaciones.trim() || null
            };

            if (editando) {
                // cliente_id NO se envía al editar
                respuesta = await creditosApi.actualizar(
                    credito.id,
                    datos
                );

            } else {
                respuesta = await creditosApi.crear({
                    ...datos,
                    cliente_id: cliente.id
                });
            }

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
                        'No tiene permisos para esta operación.'
                    );
                    break;

                case 409:
                    setErrorGeneral(
                        data?.message ??
                        'El estado del crédito ha cambiado.'
                    );
                    break;

                default:
                    setErrorGeneral(
                        data?.message ??
                        'No fue posible guardar la solicitud.'
                    );
            }

            return;

        } finally {
            setGuardando(false);
        }

        onSaved?.(respuesta);
        onClose();
    };

    const opcionesClientes =
        cliente &&
        !clientes.some((item) => item.id === cliente.id)
            ? [cliente, ...clientes]
            : clientes;

    return (
        <Dialog
            open={open}
            onClose={cerrar}
            fullWidth
            maxWidth="md"
            disableEscapeKeyDown={guardando}
        >
            <Box
                component="form"
                onSubmit={guardar}
            >
                <DialogTitle>
                    <Stack
                        direction="row"
                        spacing={2}
                        alignItems="center"
                    >
                        <RequestQuoteIcon
                            color="success"
                            sx={{ fontSize: 35 }}
                        />

                        <Box>
                            <Typography
                                variant="h6"
                                component="span"
                                fontWeight={600}
                            >
                                {editando
                                    ? 'Editar solicitud'
                                    : 'Nueva solicitud de crédito'}
                            </Typography>

                            <Typography
                                variant="body2"
                                color="text.secondary"
                            >
                                {editando
                                    ? credito.codigo
                                    : 'Registro de financiamiento'}
                            </Typography>
                        </Box>
                    </Stack>
                </DialogTitle>

                <DialogContent dividers>

                    {errorGeneral && (
                        <Alert
                            severity="error"
                            sx={{ mb: 2 }}
                        >
                            {errorGeneral}
                        </Alert>
                    )}

                    {bloqueado && (
                        <Alert
                            severity="warning"
                            sx={{ mb: 2 }}
                        >
                            Solo pueden editarse créditos
                            en estado PENDIENTE.
                        </Alert>
                    )}

                    <Stack spacing={3}>

                        {editando ? (
                            <TextField
                                label="Cliente"
                                value={
                                    credito.cliente
                                        ?.nombre_completo ??
                                    `Cliente #${credito.cliente_id}`
                                }
                                fullWidth
                                disabled
                                helperText={
                                    'El cliente no puede modificarse.'
                                }
                            />
                        ) : (
                            <Autocomplete
                                options={opcionesClientes}
                                value={cliente}
                                onChange={seleccionarCliente}
                                onInputChange={(_, valor, motivo) => {
                                    if (
                                        motivo === 'input' ||
                                        motivo === 'clear'
                                    ) {
                                        setBusqueda(valor);
                                    }
                                }}
                                loading={loadingClientes}
                                disabled={guardando}
                                filterOptions={(opciones) =>
                                    opciones
                                }
                                isOptionEqualToValue={
                                    (opcion, valor) =>
                                        opcion.id === valor.id
                                }
                                getOptionLabel={(opcion) =>
                                    [
                                        opcion.nombre_completo,
                                        opcion.documento
                                    ].filter(Boolean).join(' — ')
                                }
                                noOptionsText={
                                    errorClientes ||
                                    'No se encontraron clientes'
                                }
                                loadingText="Buscando clientes..."
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        label="Buscar cliente"
                                        placeholder={
                                            'Nombre o documento'
                                        }
                                        required
                                        error={Boolean(
                                            errores.cliente_id ||
                                            errorClientes
                                        )}
                                        helperText={
                                            errores.cliente_id?.[0] ||
                                            errorClientes ||
                                            'Seleccione un cliente activo'
                                        }
                                    />
                                )}
                            />
                        )}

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
                            <TextField
                                label="Monto solicitado ($)"
                                name="monto"
                                type="number"
                                value={form.monto}
                                onChange={cambiarCampo}
                                required
                                fullWidth
                                disabled={guardando || bloqueado}
                                error={Boolean(errores.monto)}
                                helperText={errores.monto?.[0]}
                                slotProps={{
                                    htmlInput: {
                                        min: '0.01',
                                        step: '0.01'
                                    }
                                }}
                            />

                            <TextField
                                label="Interés mensual (%)"
                                name="tasa_interes"
                                type="number"
                                value={form.tasa_interes}
                                onChange={cambiarCampo}
                                required
                                fullWidth
                                disabled={guardando || bloqueado}
                                error={Boolean(
                                    errores.tasa_interes
                                )}
                                helperText={
                                    errores.tasa_interes?.[0]
                                }
                                slotProps={{
                                    htmlInput: {
                                        min: 0,
                                        max: 100,
                                        step: '0.0001'
                                    }
                                }}
                            />

                            <TextField
                                label="Plazo en meses"
                                name="plazo_meses"
                                type="number"
                                value={form.plazo_meses}
                                onChange={cambiarCampo}
                                required
                                fullWidth
                                disabled={guardando || bloqueado}
                                error={Boolean(
                                    errores.plazo_meses
                                )}
                                helperText={
                                    errores.plazo_meses?.[0] ??
                                    'Entre 1 y 120 meses'
                                }
                                slotProps={{
                                    htmlInput: {
                                        min: 1,
                                        max: 120,
                                        step: 1
                                    }
                                }}
                            />

                            <Box
                                sx={{
                                    border: 1,
                                    borderColor: 'divider',
                                    borderRadius: 1,
                                    p: 1.5
                                }}
                            >
                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    display="block"
                                    mb={0.5}
                                >
                                    Estado de la solicitud
                                </Typography>

                                <Chip
                                    label={
                                        credito?.estado ??
                                        'PENDIENTE'
                                    }
                                    color={
                                        bloqueado
                                            ? 'default'
                                            : 'warning'
                                    }
                                    size="small"
                                    variant="outlined"
                                />
                            </Box>
                        </Box>

                        <TextField
                            label="Observaciones"
                            name="observaciones"
                            value={form.observaciones}
                            onChange={cambiarCampo}
                            multiline
                            minRows={3}
                            fullWidth
                            disabled={guardando || bloqueado}
                            error={Boolean(
                                errores.observaciones
                            )}
                            helperText={
                                errores.observaciones?.[0] ??
                                'Información adicional (opcional)'
                            }
                        />

                        <Alert severity="info">
                            La tabla de amortización se
                            generará automáticamente al
                            aprobar la solicitud de crédito.
                        </Alert>

                    </Stack>
                </DialogContent>

                <DialogActions sx={{ p: 2 }}>
                    <Button
                        type="button"
                        onClick={cerrar}
                        color="inherit"
                        disabled={guardando}
                    >
                        Cancelar
                    </Button>

                    <Button
                        type="submit"
                        variant="contained"
                        color="success"
                        disabled={guardando || bloqueado}
                        startIcon={
                            guardando
                                ? <CircularProgress
                                    size={18}
                                    color="inherit"
                                />
                                : <SaveIcon />
                        }
                    >
                        {guardando
                            ? 'Guardando...'
                            : editando
                                ? 'Guardar cambios'
                                : 'Registrar solicitud'}
                    </Button>
                </DialogActions>
            </Box>
        </Dialog>
    );
}
