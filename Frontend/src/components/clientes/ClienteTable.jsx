import {Table,TableBody,TableCell,TableContainer,TableHead,TableRow,TablePagination,Chip,IconButton,Tooltip,Typography,Stack,CircularProgress,Box
} from '@mui/material';

import {Edit,Visibility,PowerSettingsNew,Person,Business} from '@mui/icons-material';

export default function ClienteTable({clientes,loading,total,page,perPage,onPageChange,onPerPageChange,onView,onEdit,onStatus,canEdit}) {
    if (loading) {
        return (
            <Box sx={{ textAlign: 'center', py: 6 }}>
                <CircularProgress />
                <Typography color="text.secondary" sx={{ mt: 2 }}>
                    Cargando clientes...
                </Typography>
            </Box>
        );
    }

    return (
        <>
            <TableContainer>
                <Table sx={{ minWidth: 950 }}>
                    <TableHead>
                        <TableRow sx={{ bgcolor: 'background.default' }}>
                            <TableCell>Cliente</TableCell>
                            <TableCell>Documento</TableCell>
                            <TableCell>Tipo de persona</TableCell>
                            <TableCell>Teléfono</TableCell>
                            <TableCell>Gestor</TableCell>
                            <TableCell>Estado</TableCell>
                            <TableCell align="center">
                                Acciones
                            </TableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {clientes.map(cliente => (
                            <TableRow key={cliente.id} hover>

                                <TableCell>
                                    <Stack
                                        direction="row"
                                        spacing={1.5}
                                        alignItems="center"
                                    >
                                        {cliente.tipo_persona === 'NATURAL'
                                            ? <Person color="primary" />
                                            : <Business color="primary" />
                                        }

                                        <Box>
                                            <Typography fontWeight={600}>
                                                {cliente.nombre_completo}
                                            </Typography>

                                            <Typography
                                                variant="caption"
                                                color="text.secondary"
                                            >
                                                {cliente.email}
                                            </Typography>
                                        </Box>
                                    </Stack>
                                </TableCell>

                                <TableCell>
                                    {cliente.documento}
                                </TableCell>

                                <TableCell>
                                    <Chip
                                        label={
                                            cliente.tipo_persona === 'NATURAL'
                                                ? 'Natural'
                                                : 'Jurídica'
                                        }
                                        color={
                                            cliente.tipo_persona === 'NATURAL'
                                                ? 'secondary'
                                                : 'info'
                                        }
                                        variant="outlined"
                                        size="small"
                                    />
                                </TableCell>

                                <TableCell>
                                    {cliente.telefono}
                                </TableCell>

                                <TableCell>
                                    {cliente.gestor?.name || 'Sin asignar'}
                                </TableCell>

                                <TableCell>
                                    <Chip
                                        label={
                                            cliente.activo
                                                ? 'Activo'
                                                : 'Inactivo'
                                        }
                                        color={
                                            cliente.activo
                                                ? 'success'
                                                : 'default'
                                        }
                                        size="small"
                                    />
                                </TableCell>

                                <TableCell align="center">
                                    <Stack
                                        direction="row"
                                        justifyContent="center"
                                    >
                                        <Tooltip title="Ver información">
                                            <IconButton
                                                color="info"
                                                onClick={() => onView(cliente)}
                                            >
                                                <Visibility />
                                            </IconButton>
                                        </Tooltip>

                                        {canEdit && (
                                            <>
                                                <Tooltip title="Editar cliente">
                                                    <IconButton
                                                        color="primary"
                                                        onClick={() => onEdit(cliente)}
                                                    >
                                                        <Edit />
                                                    </IconButton>
                                                </Tooltip>

                                                <Tooltip title={
                                                             cliente.activo
                                                                 ? 'Desactivar'
                                                                 : 'Activar'
                                                         }>
                                                    <IconButton
                                                        color={
                                                            cliente.activo
                                                                ? 'error'
                                                                : 'success'
                                                        }
                                                        onClick={() => onStatus(cliente)}
                                                    >
                                                        <PowerSettingsNew />
                                                    </IconButton>
                                                </Tooltip>
                                            </>
                                        )}
                                    </Stack>
                                </TableCell>

                            </TableRow>
                        ))}

                        {clientes.length === 0 && (
                            <TableRow>
                                <TableCell
                                    colSpan={7}
                                    align="center"
                                    sx={{ py: 5 }}
                                >
                                    <Typography color="text.secondary">
                                        No se encontraron clientes.
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            <TablePagination
                component="div"
                count={total}
                page={page}
                rowsPerPage={perPage}
                rowsPerPageOptions={[5, 10, 15, 25, 50]}
                onPageChange={(_, newPage) => onPageChange(newPage)}
                onRowsPerPageChange={event =>
                    onPerPageChange(Number(event.target.value))
                }
                labelRowsPerPage="Filas por página:"
                labelDisplayedRows={({ from, to, count }) =>
                    `${from}–${to} de ${count}`
                }
            />
        </>
    );
}
