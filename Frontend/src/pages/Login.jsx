import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';

import {
    Box,
    Card,
    CardContent,
    Typography,
    TextField,
    Button,
    Alert,
    Stack,
    CircularProgress
} from '@mui/material';

import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import { useAuth } from '../context/AuthContext';

export default function Login() {
    const { login, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />;
    }

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');
        setLoading(true);

        try {
            await login(username, password);
            navigate('/dashboard', { replace: true });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'No se pudo conectar con el servidor'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box sx={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            p: 2
        }}>
            <Card sx={{ width: '100%', maxWidth: 420 }}>
                <CardContent sx={{ p: 4 }}>
                    <Stack spacing={3}>
                        <Box textAlign="center">
                            <AccountBalanceIcon
                                color="primary"
                                sx={{ fontSize: 55 }}
                            />

                            <Typography variant="h5" fontWeight={700}>
                                CH Financiamiento
                            </Typography>

                            <Typography color="text.secondary">
                                Sistema de Gestión de Créditos
                            </Typography>
                        </Box>

                        {error && (
                            <Alert severity="error">{error}</Alert>
                        )}

                        <Box component="form" onSubmit={handleSubmit}>
                            <Stack spacing={2}>
                                <TextField
                                    label="Usuario"
                                    value={username}
                                    onChange={e => setUsername(e.target.value)}
                                    autoComplete="username"
                                    required
                                    fullWidth
                                />

                                <TextField
                                    label="Contraseña"
                                    type="password"
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    autoComplete="current-password"
                                    required
                                    fullWidth
                                />

                                <Button
                                    type="submit"
                                    variant="contained"
                                    size="large"
                                    disabled={loading}
                                    fullWidth
                                >
                                    {loading
                                        ? <CircularProgress size={24} />
                                        : 'Iniciar sesión'}
                                </Button>
                            </Stack>
                        </Box>

                        <Typography
                            variant="caption"
                            textAlign="center"
                            color="text.secondary"
                        >
                            Acceso exclusivo para personal autorizado
                        </Typography>
                    </Stack>
                </CardContent>
            </Card>
        </Box>
    );
}