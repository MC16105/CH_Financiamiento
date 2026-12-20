import {
    Container,
    Typography,
    Card,
    CardContent,
    Button,
    Chip,
    Stack
} from '@mui/material';

import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
    const { user, logout } = useAuth();

    return (
        <Container maxWidth="md" sx={{ py: 5 }}>
            <Card>
                <CardContent>
                    <Stack spacing={3}>
                        <Typography variant="h4">
                            Bienvenido, {user.name}
                        </Typography>

                        <Chip
                            label={user.role.nombre}
                            color="primary"
                            sx={{ alignSelf: 'flex-start' }}
                        />

                        <Typography>
                            CH Financiamiento — Dashboard
                        </Typography>

                        <Button
                            variant="outlined"
                            color="error"
                            onClick={async () => {
                                try {
                                    await logout();
                                } catch {
                                    // La sesión local ya fue eliminada.
                                }
                            }}
                        >
                            Cerrar sesión
                        </Button>
                    </Stack>
                </CardContent>
            </Card>
        </Container>
    );
}