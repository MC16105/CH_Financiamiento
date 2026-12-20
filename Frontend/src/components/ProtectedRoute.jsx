import { Navigate, Outlet } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ roles = [] }) {
    const {
        loading,
        isAuthenticated,
        hasRole
    } = useAuth();

    if (loading) {
        return (
            <Box sx={{
                minHeight: '100vh',
                display: 'grid',
                placeItems: 'center'
            }}>
                <CircularProgress />
            </Box>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (roles.length > 0 && !hasRole(...roles)) {
        return <Navigate to="/unauthorized" replace />;
    }

    return <Outlet />;
}