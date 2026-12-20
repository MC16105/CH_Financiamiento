import {
    Box,
    Card,
    CardContent,
    Typography
} from '@mui/material';

import {
    AccountBalanceWallet,
    People,
    Payments,
    CreditCard
} from '@mui/icons-material';

import { useAuth } from '../context/AuthContext';

const indicators = [
    {
        title: 'Capital colocado',
        value: '$0.00',
        icon: AccountBalanceWallet,
        color: 'primary.main'
    },
    {
        title: 'Créditos activos',
        value: '0',
        icon: CreditCard,
        color: 'secondary.main'
    },
    {
        title: 'Clientes',
        value: '0',
        icon: People,
        color: 'info.main'
    },
    {
        title: 'Pagos recibidos',
        value: '$0.00',
        icon: Payments,
        color: 'success.main'
    }
];

export default function Dashboard() {
    const { user } = useAuth();

    return (
        <Box>
            <Typography variant="h4" fontWeight={700}>
                Dashboard
            </Typography>

            <Typography color="text.secondary" sx={{ mb: 3 }}>
                Bienvenido, {user?.name}
            </Typography>

            <Box sx={{
                display: 'grid',
                gridTemplateColumns: {
                    xs: '1fr',
                    sm: 'repeat(2, 1fr)',
                    lg: 'repeat(4, 1fr)'
                },
                gap: 3
            }}>
                {indicators.map(item => (
                    <Card key={item.title}>
                        <CardContent>
                            <item.icon sx={{
                                fontSize: 40,
                                color: item.color
                            }} />

                            <Typography color="text.secondary">
                                {item.title}
                            </Typography>

                            <Typography variant="h4" fontWeight={700}>
                                {item.value}
                            </Typography>
                        </CardContent>
                    </Card>
                ))}
            </Box>

            <Card sx={{ mt: 3 }}>
                <CardContent>
                    <Typography variant="h6">
                        Actividad reciente
                    </Typography>

                    <Typography color="text.secondary" sx={{ mt: 2 }}>
                        Indicadores provisionales.
                        Módulos financieros en desarrollo.
                    </Typography>
                </CardContent>
            </Card>
        </Box>
    );
}