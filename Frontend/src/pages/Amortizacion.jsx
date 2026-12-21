import { useState } from 'react';

import {
    Box,
    Typography,
    Paper,
    Tabs,
    Tab,
    Alert,
    Stack,
} from '@mui/material';

import CalculateIcon from '@mui/icons-material/Calculate';
import TableChartIcon from '@mui/icons-material/TableChart';
import SimuladorCredito from '../components/creditos/SimuladorCredito';
import { useAuth } from '../context/AuthContext';
import AmortizacionesRegistradas
    from '../components/amortizacion/AmortizacionesRegistradas';
export default function Amortizacion() {
    const { user } = useAuth();

    const rol = user?.role?.nombre;
    const puedeSimular = rol === 'PRODUCCION';

    const [tab, setTab] = useState('simulador');

    const tabActiva = puedeSimular
        ? tab
        : 'registradas';

    return (
        <Box>
            <Stack spacing={3}>

                {/* Encabezado */}
                <Box>
                    <Typography
                        variant="h4"
                        fontWeight={600}
                    >
                        Amortización
                    </Typography>

                    <Typography color="text.secondary">
                        Simulación y consulta de financiamientos
                    </Typography>
                </Box>

                {/* Información según rol */}
                {!puedeSimular && (
                    <Alert severity="info">
                        {rol === 'GESTOR'
                            ? 'Puede consultar las amortizaciones de sus clientes asignados.'
                            : 'El módulo se encuentra disponible en modo de consulta.'}
                    </Alert>
                )}

                {/* Navegación */}
                <Paper
                    variant="outlined"
                    sx={{
                        borderRadius: 3,
                        overflow: 'hidden',
                    }}
                >
                    <Tabs
                        value={tabActiva}
                        onChange={(_, value) => setTab(value)}
                        textColor="primary"
                        indicatorColor="primary"
                        variant="scrollable"
                        scrollButtons="auto"
                        sx={{
                            borderBottom: 1,
                            borderColor: 'divider',
                            px: 2,
                        }}
                    >
                        {puedeSimular && (
                            <Tab
                                value="simulador"
                                icon={<CalculateIcon />}
                                iconPosition="start"
                                label="Simulador financiero"
                            />
                        )}

                        <Tab
                            value="registradas"
                            icon={<TableChartIcon />}
                            iconPosition="start"
                            label="Amortizaciones registradas"
                        />
                    </Tabs>

                    {/* Contenido */}
                    <Box sx={{ p: { xs: 2, md: 3 } }}>

                        {tabActiva === 'simulador' &&
                            puedeSimular && (
                                <SimuladorCredito />
                            )}

                        {tabActiva === 'registradas' && (
                            <AmortizacionesRegistradas />
                        )}

                    </Box>
                </Paper>

            </Stack>
        </Box>
    );
}