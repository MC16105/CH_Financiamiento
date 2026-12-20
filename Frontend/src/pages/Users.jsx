import { useEffect, useState } from 'react';

import {
    Box,
    Typography,
    Button,
    Card,
    CardContent,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    InputAdornment,
    Chip,
    IconButton,
    Tooltip,
    Alert,
    Snackbar,
    CircularProgress,
    Stack,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions
} from '@mui/material';

import {
    Add,
    Search,
    Edit,
    PowerSettingsNew,
    People,
    PersonOff,
    HowToReg
} from '@mui/icons-material';

import { useAuth } from '../context/AuthContext';
import userService from '../services/userService';
import UserDialog from '../components/users/UserDialog';

export default function Users() {
    const { user: currentUser } = useAuth();

    const [users, setUsers] = useState([]);
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [error, setError] = useState('');

    const [dialogOpen, setDialogOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);

    const [statusUser, setStatusUser] = useState(null);
    const [statusSaving, setStatusSaving] = useState(false);

    const [notification, setNotification] = useState('');

    const loadData = async () => {
        setLoading(true);
        setError('');

        try {
            const [usersData, rolesData] = await Promise.all([
                userService.getAll(),
                userService.getRoles()
            ]);

            setUsers(usersData);
            setRoles(rolesData);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Error al cargar los usuarios'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const filteredUsers = users.filter(user => {
        const term = search.trim().toLowerCase();

        return [
            user.name,
            user.username,
            user.email,
            user.role?.nombre
        ].some(value =>
            String(value ?? '')
                .toLowerCase()
                .includes(term)
        );
    });

    const activeUsers = users.filter(user => user.activo).length;

    const indicators = [
        {
            label: 'Total usuarios',
            value: users.length,
            icon: People,
            color: 'primary.main'
        },
        {
            label: 'Activos',
            value: activeUsers,
            icon: HowToReg,
            color: 'success.main'
        },
        {
            label: 'Inactivos',
            value: users.length - activeUsers,
            icon: PersonOff,
            color: 'text.secondary'
        }
    ];

    const handleCreate = () => {
        setSelectedUser(null);
        setDialogOpen(true);
    };

    const handleEdit = (user) => {
        setSelectedUser(user);
        setDialogOpen(true);
    };

    const handleSaved = () => {
        setDialogOpen(false);
        setNotification('Usuario guardado correctamente');
        loadData();
    };

    const handleStatusChange = async () => {
        if (!statusUser) return;

        setStatusSaving(true);
        setError('');

        try {
            await userService.updateStatus(
                statusUser.id,
                !statusUser.activo
            );

            setNotification(
                statusUser.activo
                    ? 'Usuario desactivado'
                    : 'Usuario activado'
            );

            setStatusUser(null);
            await loadData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'No se pudo cambiar el estado'
            );

            setStatusUser(null);
        } finally {
            setStatusSaving(false);
        }
    };

    return (
        <Box>
            <Stack
                direction={{ xs: 'column', sm: 'row' }}
                justifyContent="space-between"
                alignItems={{ xs: 'stretch', sm: 'center' }}
                spacing={2}
                sx={{ mb: 3 }}
            >
                <Box>
                    <Typography variant="h4" fontWeight={700}>
                        Usuarios
                    </Typography>

                    <Typography color="text.secondary">
                        Administración de cuentas y permisos
                    </Typography>
                </Box>

                <Button
                    variant="contained"
                    startIcon={<Add />}
                    onClick={handleCreate}
                    disabled={loading || roles.length === 0}
                >
                    Nuevo usuario
                </Button>
            </Stack>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            <Box sx={{
                display: 'grid',
                gridTemplateColumns: {
                    xs: '1fr',
                    sm: 'repeat(3, 1fr)'
                },
                gap: 2,
                mb: 3
            }}>
                {indicators.map(item => (
                    <Card key={item.label}>
                        <CardContent>
                            <item.icon sx={{
                                fontSize: 35,
                                color: item.color
                            }} />

                            <Typography color="text.secondary">
                                {item.label}
                            </Typography>

                            <Typography variant="h4" fontWeight={700}>
                                {loading || error ? '—' : item.value}
                            </Typography>
                        </CardContent>
                    </Card>
                ))}
            </Box>

            <Card>
                <CardContent>
                    <TextField
                        placeholder="Buscar usuario..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        size="small"
                        fullWidth
                        sx={{ mb: 3, maxWidth: 400 }}
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Search />
                                    </InputAdornment>
                                )
                            }
                        }}
                    />

                    {loading ? (
                        <Box sx={{ textAlign: 'center', py: 5 }}>
                            <CircularProgress />
                        </Box>
                    ) : (
                        <TableContainer>
                            <Table sx={{ minWidth: 750 }}>
                                <TableHead>
                                    <TableRow sx={{
                                        bgcolor: 'background.default'
                                    }}>
                                        <TableCell>Nombre</TableCell>
                                        <TableCell>Usuario</TableCell>
                                        <TableCell>Correo</TableCell>
                                        <TableCell>Rol</TableCell>
                                        <TableCell>Estado</TableCell>
                                        <TableCell align="center">
                                            Acciones
                                        </TableCell>
                                    </TableRow>
                                </TableHead>

                                <TableBody>
                                    {filteredUsers.map(user => (
                                        <TableRow key={user.id} hover>
                                            <TableCell>
                                                {user.name}
                                            </TableCell>

                                            <TableCell>
                                                {user.username}
                                            </TableCell>

                                            <TableCell>
                                                {user.email}
                                            </TableCell>

                                            <TableCell>
                                                <Chip
                                                    label={user.role?.nombre || 'Sin rol'}
                                                    size="small"
                                                    color={
                                                        user.role?.nombre === 'ADMIN'
                                                            ? 'secondary'
                                                            : 'info'
                                                    }
                                                    variant="outlined"
                                                />
                                            </TableCell>

                                            <TableCell>
                                                <Chip
                                                    label={
                                                        user.activo
                                                            ? 'Activo'
                                                            : 'Inactivo'
                                                    }
                                                    color={
                                                        user.activo
                                                            ? 'success'
                                                            : 'default'
                                                    }
                                                    size="small"
                                                />
                                            </TableCell>

                                            <TableCell align="center">
                                                <Tooltip title="Editar usuario">
                                                    <IconButton
                                                        color="primary"
                                                        onClick={() => handleEdit(user)}
                                                    >
                                                        <Edit />
                                                    </IconButton>
                                                </Tooltip>

                                                <Tooltip title={
                                                             user.id === currentUser?.id
                                                                 ? 'No puedes desactivar tu cuenta'
                                                                 : user.activo
                                                                     ? 'Desactivar usuario'
                                                                     : 'Activar usuario'
                                                         }>
                                                    <span>
                                                        <IconButton
                                                            color={
                                                                user.activo
                                                                    ? 'error'
                                                                    : 'success'
                                                            }
                                                            disabled={
                                                                user.id === currentUser?.id
                                                            }
                                                            onClick={() => setStatusUser(user)}
                                                        >
                                                            <PowerSettingsNew />
                                                        </IconButton>
                                                    </span>
                                                </Tooltip>
                                            </TableCell>
                                        </TableRow>
                                    ))}

                                    {filteredUsers.length === 0 && (
                                        <TableRow>
                                            <TableCell
                                                colSpan={6}
                                                align="center"
                                                sx={{ py: 4 }}
                                            >
                                                {error
                                                    ? 'Datos no disponibles'
                                                    : 'No se encontraron usuarios'}
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}
                </CardContent>
            </Card>

            <UserDialog
                open={dialogOpen}
                onClose={() => setDialogOpen(false)}
                onSaved={handleSaved}
                user={selectedUser}
                roles={roles}
                currentUserId={currentUser?.id}
            />

            <Dialog
                open={!!statusUser}
                onClose={
                    statusSaving
                        ? undefined
                        : () => setStatusUser(null)
                }
            >
                <DialogTitle>
                    {statusUser?.activo
                        ? 'Desactivar usuario'
                        : 'Activar usuario'}
                </DialogTitle>

                <DialogContent>
                    <DialogContentText>
                        ¿Deseas {statusUser?.activo
                        ? 'desactivar'
                        : 'activar'} la cuenta de{' '}
                        {statusUser?.name}?
                    </DialogContentText>
                </DialogContent>

                <DialogActions>
                    <Button
                        disabled={statusSaving}
                        onClick={() => setStatusUser(null)}
                    >
                        Cancelar
                    </Button>

                    <Button
                        variant="contained"
                        color={
                            statusUser?.activo
                                ? 'error'
                                : 'success'
                        }
                        disabled={statusSaving}
                        onClick={handleStatusChange}
                    >
                        Confirmar
                    </Button>
                </DialogActions>
            </Dialog>

            <Snackbar
                open={!!notification}
                autoHideDuration={4000}
                onClose={() => setNotification('')}
            >
                <Alert
                    severity="success"
                    variant="filled"
                    onClose={() => setNotification('')}
                >
                    {notification}
                </Alert>
            </Snackbar>
        </Box>
    );
}