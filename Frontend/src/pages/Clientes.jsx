import { useEffect, useState } from 'react';

import {Box,Typography,Button,Card,CardContent,TextField,MenuItem,Stack,Alert,Snackbar,
    InputAdornment,Dialog,DialogTitle,DialogContent,DialogContentText,DialogActions,Divider} from '@mui/material';

import {Add,Search,People,Person,Business} from '@mui/icons-material';

import { useAuth } from '../context/AuthContext';
import { clientesApi } from '../api/clientesApi';

import ClienteForm from '../components/clientes/ClienteForm';
import ClienteTable from '../components/clientes/ClienteTable';

export default function Clientes() {

    const { user } = useAuth();

    const canEdit = user?.role?.nombre === 'PRODUCCION';

    const [clientes, setClientes] = useState([]);
    const [total, setTotal] = useState(0);

    const [stats, setStats] = useState({
        total: 0,
        naturales: 0,
        juridicas: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [notification, setNotification] = useState('');

    // Filtros
    const [search, setSearch] = useState('');
    const [tipo, setTipo] = useState('');
    const [estado, setEstado] = useState('');

    // Paginación
    const [page, setPage] = useState(0);
    const [perPage, setPerPage] = useState(15);
    const [revision, setRevision] = useState(0);

    // Diálogos
    const [formOpen, setFormOpen] = useState(false);
    const [selectedCliente, setSelectedCliente] = useState(null);
    const [viewCliente, setViewCliente] = useState(null);
    const [statusCliente, setStatusCliente] = useState(null);
    const [statusSaving, setStatusSaving] = useState(false);

    // Cargar clientes y aplicar filtros
    useEffect(() => {
        let cancelled = false;

        setLoading(true);
        setError('');

        const timer = setTimeout(async () => {
            try {
                const params = {
                    page: page + 1,
                    per_page: perPage
                };

                if (search.trim()) {
                    params.search = search.trim();
                }

                if (tipo) {
                    params.tipo_persona = tipo;
                }

                if (estado !== '') {
                    params.activo = Number(estado);
                }

                const data = await clientesApi.listar(params);

                if (cancelled) return;

                const lastPage = Math.max(
                    0,
                    Math.ceil(data.total / perPage) - 1
                );

                if (page > lastPage) {
                    setPage(lastPage);
                    return;
                }

                setClientes(data.data);
                setTotal(data.total);

            } catch (err) {
                if (cancelled) return;

                setClientes([]);
                setTotal(0);

                setError(
                    err.response?.data?.message ||
                    'No se pudieron cargar los clientes.'
                );
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }, 350);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };

    }, [search, tipo, estado, page, perPage, revision, user?.id]);

    // Indicadores generales de la cartera
    useEffect(() => {
        let cancelled = false;

        setStats(null);

        Promise.all([
            clientesApi.listar({ per_page: 1 }),
            clientesApi.listar({
                tipo_persona: 'NATURAL',
                per_page: 1
            }),
            clientesApi.listar({
                tipo_persona: 'JURIDICA',
                per_page: 1
            })
        ])
            .then(([todos, naturales, juridicas]) => {
                if (!cancelled) {
                    setStats({
                        total: todos.total,
                        naturales: naturales.total,
                        juridicas: juridicas.total
                    });
                }
            })
            .catch(() => {
                if (!cancelled) setStats(null);
            });

        return () => {
            cancelled = true;
        };

    }, [revision, user?.id]);

    const refresh = () => {
        setRevision(prev => prev + 1);
    };

    const handleCreate = () => {
        setSelectedCliente(null);
        setFormOpen(true);
    };

    const handleEdit = cliente => {
        setSelectedCliente(cliente);
        setFormOpen(true);
    };

    const handleSaved = () => {
        setFormOpen(false);
        setNotification('Cliente guardado correctamente.');
        refresh();
    };

    const handleStatus = async () => {
        if (!statusCliente || statusSaving) return;

        setStatusSaving(true);
        setError('');

        try {
            await clientesApi.cambiarEstado(
                statusCliente.id,
                !statusCliente.activo
            );

            setNotification(
                statusCliente.activo
                    ? 'Cliente desactivado correctamente.'
                    : 'Cliente activado correctamente.'
            );

            setStatusCliente(null);
            refresh();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'No se pudo actualizar el estado.'
            );

            setStatusCliente(null);
        } finally {
            setStatusSaving(false);
        }
    };

    const indicadores = [
        {
            label: 'Total clientes',
            value: stats?.total,
            icon: People,
            color: 'primary.main'
        },
        {
            label: 'Personas naturales',
            value: stats?.naturales,
            icon: Person,
            color: 'secondary.main'
        },
        {
            label: 'Personas jurídicas',
            value: stats?.juridicas,
            icon: Business,
            color: 'info.main'
        }
    ];

    return (
        <Box>

            {/* Encabezado */}
            <Stack
                direction={{ xs: 'column', sm: 'row' }}
                justifyContent="space-between"
                alignItems={{ xs: 'stretch', sm: 'center' }}
                spacing={2}
                sx={{ mb: 3 }}
            >
                <Box>
                    <Typography variant="h4" fontWeight={700}>
                        Clientes
                    </Typography>

                    <Typography color="text.secondary">
                        {user?.role?.nombre === 'GESTOR'
                            ? 'Consulta de clientes asignados'
                            : 'Administración de cartera de clientes'
                        }
                    </Typography>
                </Box>

                {canEdit && (
                    <Button
                        variant="contained"
                        startIcon={<Add />}
                        onClick={handleCreate}
                    >
                        Nuevo cliente
                    </Button>
                )}
            </Stack>

            {/* Mensajes de error */}
            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            {/* Indicadores */}
            <Box sx={{
                display: 'grid',
                gridTemplateColumns: {
                    xs: '1fr',
                    sm: 'repeat(3, 1fr)'
                },
                gap: 2,
                mb: 3
            }}>
                {indicadores.map(item => (
                    <Card key={item.label}>
                        <CardContent>
                            <item.icon sx={{
                                fontSize: 36,
                                color: item.color
                            }} />

                            <Typography color="text.secondary">
                                {item.label}
                            </Typography>

                            <Typography variant="h4" fontWeight={700}>
                                {item.value ?? '—'}
                            </Typography>
                        </CardContent>
                    </Card>
                ))}
            </Box>

            {/* Filtros y tabla */}
            <Card>
                <CardContent>

                    <Stack
                        direction={{ xs: 'column', md: 'row' }}
                        spacing={2}
                        sx={{ mb: 3 }}
                    >
                        <TextField
                            placeholder="Buscar nombre, DUI, NIT o NRC..."
                            value={search}
                            onChange={event => {
                                setSearch(event.target.value);
                                setPage(0);
                            }}
                            size="small"
                            fullWidth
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

                        <TextField
                            select
                            label="Tipo de persona"
                            value={tipo}
                            onChange={event => {
                                setTipo(event.target.value);
                                setPage(0);
                            }}
                            size="small"
                            sx={{ minWidth: 190 }}
                        >
                            <MenuItem value="">Todos</MenuItem>
                            <MenuItem value="NATURAL">
                                Natural
                            </MenuItem>
                            <MenuItem value="JURIDICA">
                                Jurídica
                            </MenuItem>
                        </TextField>

                        <TextField
                            select
                            label="Estado"
                            value={estado}
                            onChange={event => {
                                setEstado(event.target.value);
                                setPage(0);
                            }}
                            size="small"
                            sx={{ minWidth: 150 }}
                        >
                            <MenuItem value="">Todos</MenuItem>
                            <MenuItem value="1">Activos</MenuItem>
                            <MenuItem value="0">Inactivos</MenuItem>
                        </TextField>

                        <Button
                            variant="outlined"
                            onClick={() => {
                                setSearch('');
                                setTipo('');
                                setEstado('');
                                setPage(0);
                            }}
                        >
                            Limpiar
                        </Button>
                    </Stack>

                    <ClienteTable
                        clientes={clientes}
                        loading={loading}
                        total={total}
                        page={page}
                        perPage={perPage}
                        canEdit={canEdit}
                        onPageChange={setPage}
                        onPerPageChange={value => {
                            setPerPage(value);
                            setPage(0);
                        }}
                        onView={setViewCliente}
                        onEdit={handleEdit}
                        onStatus={setStatusCliente}
                    />

                </CardContent>
            </Card>

            {/* Formulario de creación y edición */}
            {canEdit && (
                <ClienteForm
                    open={formOpen}
                    onClose={() => setFormOpen(false)}
                    onSaved={handleSaved}
                    cliente={selectedCliente}
                />
            )}

            {/* Detalle del cliente */}
            <Dialog
                open={Boolean(viewCliente)}
                onClose={() => setViewCliente(null)}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle>
                    Información del cliente
                </DialogTitle>

                <DialogContent dividers>
                    {viewCliente && (
                        <Stack spacing={2}>
                            <Typography
                                variant="h6"
                                color="primary.main"
                                fontWeight={700}
                            >
                                {viewCliente.nombre_completo}
                            </Typography>

                            <Divider />

                            {[
                                ['Tipo de persona', viewCliente.tipo_persona],
                                ['DUI / NIT', viewCliente.documento],
                                ['NRC', viewCliente.nrc],
                                ['Teléfono', viewCliente.telefono],
                                ['Correo', viewCliente.email],
                                ['Dirección', viewCliente.direccion],
                                ['Departamento', viewCliente.departamento],
                                ['Municipio', viewCliente.municipio],
                                ['Gestor', viewCliente.gestor?.name],
                                ['Registrado por', viewCliente.creador?.name],
                                ['Estado', viewCliente.activo
                                    ? 'Activo'
                                    : 'Inactivo'
                                ]
                            ].map(([label, value]) => (
                                <Box key={label}>
                                    <Typography
                                        variant="caption"
                                        color="text.secondary"
                                    >
                                        {label}
                                    </Typography>

                                    <Typography>
                                        {value ?? 'No registrado'}
                                    </Typography>
                                </Box>
                            ))}
                        </Stack>
                    )}
                </DialogContent>

                <DialogActions>
                    <Button onClick={() => setViewCliente(null)}>
                        Cerrar
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Confirmación de cambio de estado */}
            <Dialog
                open={Boolean(statusCliente)}
                onClose={
                    statusSaving
                        ? undefined
                        : () => setStatusCliente(null)
                }
            >
                <DialogTitle>
                    {statusCliente?.activo
                        ? 'Desactivar cliente'
                        : 'Activar cliente'
                    }
                </DialogTitle>

                <DialogContent>
                    <DialogContentText>
                        ¿Deseas {statusCliente?.activo
                        ? 'desactivar'
                        : 'activar'
                    } a {statusCliente?.nombre_completo}?
                    </DialogContentText>
                </DialogContent>

                <DialogActions>
                    <Button
                        disabled={statusSaving}
                        onClick={() => setStatusCliente(null)}
                    >
                        Cancelar
                    </Button>

                    <Button
                        variant="contained"
                        disabled={statusSaving}
                        color={statusCliente?.activo ? 'error' : 'success'}
                        onClick={handleStatus}
                    >
                        {statusSaving ? 'Procesando...' : 'Confirmar'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Notificaciones */}
            <Snackbar
                open={Boolean(notification)}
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
