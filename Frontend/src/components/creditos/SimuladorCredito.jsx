import { obtenerMananaSV } from '../../utils/fechas';
import { useState } from 'react';

import {
    Box,
    Paper,
    Typography,
    TextField,
    Button,
    Alert,
    Stack,
    Divider,
    CircularProgress
} from '@mui/material';

import CalculateIcon from '@mui/icons-material/Calculate';
import RestartAltIcon from '@mui/icons-material/RestartAlt';

import { creditosApi } from '../../api/creditosApi';
import AmortizacionTable from './AmortizacionTable';

const FORM_INICIAL = {
    monto: '',
    tasa_interes: '',
    plazo_meses: '',
    fecha_primer_pago: ''
};

export default function SimuladorCredito() {

    const [form, setForm] = useState({
        ...FORM_INICIAL
    });

    const [resultado, setResultado] = useState(null);
    const [errores, setErrores] = useState({});
    const [errorGeneral, setErrorGeneral] = useState('');
    const [loading, setLoading] = useState(false);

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
        setResultado(null);
    };

    const limpiar = () => {
        setForm({ ...FORM_INICIAL });
        setResultado(null);
        setErrores({});
        setErrorGeneral('');
    };

    const simular = async (event) => {
        event.preventDefault();

        if (loading) return;

        setLoading(true);
        setErrores({});
        setErrorGeneral('');
        setResultado(null);

        try {
            const datos = {
                monto: form.monto.trim(),
                tasa_interes: form.tasa_interes.trim(),
                plazo_meses: Number(form.plazo_meses),
                fecha_primer_pago: form.fecha_primer_pago
            };

            const respuesta = await creditosApi.simular(datos);

            setResultado(respuesta);

        } catch (error) {
            const status = error.response?.status;
            const data = error.response?.data;

            if (status === 422) {
                setErrores(data?.errors ?? {});

                setErrorGeneral(
                    'Verifique los datos ingresados.'
                );

            } else if (status === 401) {
                setErrorGeneral(
                    'Su sesión ha expirado.'
                );

            } else if (status === 403) {
                setErrorGeneral(
                    'No tiene permisos para simular créditos.'
                );

            } else {
                setErrorGeneral(
                    data?.message ??
                    'No fue posible realizar la simulación.'
                );
            }

        } finally {
            setLoading(false);
        }
    };

    return (
        <Box>

            <Paper
                variant="outlined"
                sx={{
                    p: { xs: 2, md: 3 },
                    borderRadius: 3,
                    mb: 3
                }}
            >
                <Stack
                    direction="row"
                    spacing={2}
                    alignItems="center"
                    mb={3}
                >
                    <CalculateIcon
                        color="success"
                        sx={{ fontSize: 40 }}
                    />

                    <Box>
                        <Typography
                            variant="h5"
                            fontWeight={600}
                        >
                            Simulador de créditos
                        </Typography>

                        <Typography
                            variant="body2"
                            color="text.secondary"
                        >
                            Calcule las condiciones financieras
                            antes de registrar una solicitud.
                        </Typography>
                    </Box>
                </Stack>

                {errorGeneral && (
                    <Alert
                        severity="error"
                        sx={{ mb: 2 }}
                    >
                        {errorGeneral}
                    </Alert>
                )}

                <Box
                    component="form"
                    onSubmit={simular}
                >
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
                            disabled={loading}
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
                            disabled={loading}
                            error={Boolean(
                                errores.tasa_interes
                            )}
                            helperText={
                                errores.tasa_interes?.[0]
                            }
                            slotProps={{
                                htmlInput: {
                                    min: '0',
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
                            disabled={loading}
                            error={Boolean(
                                errores.plazo_meses
                            )}
                            helperText={
                                errores.plazo_meses?.[0]
                                ?? 'Máximo 120 meses'
                            }
                            slotProps={{
                                htmlInput: {
                                    min: 1,
                                    max: 120,
                                    step: 1
                                }
                            }}
                        />

                        <TextField
                            label="Fecha del primer pago"
                            name="fecha_primer_pago"
                            type="date"
                            value={form.fecha_primer_pago}
                            onChange={cambiarCampo}
                            required
                            fullWidth
                            disabled={loading}
                            error={Boolean(
                                errores.fecha_primer_pago
                            )}
                            helperText={
                                errores.fecha_primer_pago?.[0]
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
                    </Box>

                    <Stack
                        direction={{
                            xs: 'column',
                            sm: 'row'
                        }}
                        spacing={2}
                        justifyContent="flex-end"
                        mt={3}
                    >
                        <Button
                            type="button"
                            variant="outlined"
                            color="inherit"
                            startIcon={<RestartAltIcon />}
                            onClick={limpiar}
                            disabled={loading}
                        >
                            Limpiar
                        </Button>

                        <Button
                            type="submit"
                            variant="contained"
                            color="success"
                            disabled={loading}
                            startIcon={
                                loading
                                    ? <CircularProgress
                                        size={18}
                                        color="inherit"
                                    />
                                    : <CalculateIcon />
                            }
                        >
                            {loading
                                ? 'Calculando...'
                                : 'Calcular amortización'}
                        </Button>
                    </Stack>

                </Box>

                <Divider sx={{ my: 3 }} />

                <Alert severity="info">
                    La simulación no registra créditos
                    ni genera obligaciones de pago.
                </Alert>

            </Paper>

            {resultado && (
                <Paper
                    variant="outlined"
                    sx={{
                        p: { xs: 2, md: 3 },
                        borderRadius: 3
                    }}
                >
                    <AmortizacionTable
                        cuotas={resultado.cuotas}
                        resumen={resultado}
                        mostrarPagos={false}
                    />
                </Paper>
            )}

        </Box>
    );
}
