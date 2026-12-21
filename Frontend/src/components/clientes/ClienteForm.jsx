import { useEffect, useState } from 'react';
import {Alert,Button,Dialog,DialogTitle,DialogContent,DialogActions,TextField,MenuItem,Stack,Box} from '@mui/material';

import { clientesApi } from '../../api/clientesApi';

const initialForm = {
    tipo_persona: 'NATURAL',
    nombres: '',
    apellidos: '',
    razon_social: '',
    documento: '',
    nrc: '',
    telefono: '',
    email: '',
    direccion: '',
    municipio: '',
    departamento: '',
    gestor_id: ''
};

export default function ClienteForm({open,onClose,onSaved,cliente = null}) {
    const [form, setForm] = useState(initialForm);
    const [gestores, setGestores] = useState([]);
    const [errors, setErrors] = useState({});
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const isEditing = Boolean(cliente);
    const isNatural = form.tipo_persona === 'NATURAL';

    useEffect(() => {
        if (!open) return;

        const values = Object.fromEntries(
            Object.keys(initialForm).map(key => [
                key,
                cliente?.[key] ?? initialForm[key]
            ])
        );

        setForm(values);
        setErrors({});
        setError('');

        clientesApi.obtenerGestores()
            .then(setGestores)
            .catch(() => {
                setError('No se pudieron cargar los gestores.');
            });
    }, [open, cliente]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm(prev => ({
            ...prev,
            [name]: value
        }));

        setErrors(prev => ({
            ...prev,
            [name]: undefined
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setLoading(true);
        setErrors({});
        setError('');

        const payload = {
            ...form,
            nombres: isNatural ? form.nombres : null,
            apellidos: isNatural ? form.apellidos : null,
            razon_social: isNatural ? null : form.razon_social,
            nrc: form.nrc.trim() || null,
            gestor_id: form.gestor_id
                ? Number(form.gestor_id)
                : null
        };

        try {
            if (isEditing) {
                await clientesApi.actualizar(cliente.id, payload);
            } else {
                await clientesApi.crear(payload);
            }

            onSaved();
            onClose();

        } catch (err) {
            setErrors(err.response?.data?.errors || {});

            setError(
                err.response?.data?.message ||
                'No se pudo guardar el cliente.'
            );

        } finally {
            setLoading(false);
        }
    };

    const field = (name, label, required = true, extra = {}) => (
        <TextField
            name={name}
            label={label}
            value={form[name]}
            onChange={handleChange}
            required={required}
            fullWidth
            error={Boolean(errors[name])}
            helperText={errors[name]?.[0]}
            {...extra}
        />
    );

    return (
        <Dialog
            open={open}
            onClose={loading ? undefined : onClose}
            fullWidth
            maxWidth="md"
        >
            <Box component="form" onSubmit={handleSubmit}>
                <DialogTitle>
                    {isEditing ? 'Editar cliente' : 'Nuevo cliente'}
                </DialogTitle>

                <DialogContent dividers>
                    <Stack spacing={2.5}>

                        {error && (
                            <Alert severity="error">
                                {error}
                            </Alert>
                        )}

                        <TextField
                            select
                            fullWidth
                            label="Tipo de persona"
                            name="tipo_persona"
                            value={form.tipo_persona}
                            onChange={handleChange}
                        >
                            <MenuItem value="NATURAL">
                                Persona natural
                            </MenuItem>

                            <MenuItem value="JURIDICA">
                                Persona jurídica
                            </MenuItem>
                        </TextField>

                        {isNatural ? (
                            <Stack
                                direction={{ xs: 'column', sm: 'row' }}
                                spacing={2}
                            >
                                {field('nombres', 'Nombres')}
                                {field('apellidos', 'Apellidos')}
                            </Stack>
                        ) : (
                            field('razon_social', 'Razón social')
                        )}

                        <Stack
                            direction={{ xs: 'column', sm: 'row' }}
                            spacing={2}
                        >
                            {field(
                                'documento',
                                isNatural ? 'DUI / NIT' : 'NIT'
                            )}

                            {field('nrc', 'NRC', !isNatural)}
                        </Stack>

                        <Stack
                            direction={{ xs: 'column', sm: 'row' }}
                            spacing={2}
                        >
                            {field('telefono', 'Teléfono')}

                            {field('email', 'Correo electrónico', true, {
                                type: 'email'
                            })}
                        </Stack>

                        {field('direccion', 'Dirección', true, {
                            multiline: true,
                            rows: 2
                        })}

                        <Stack
                            direction={{ xs: 'column', sm: 'row' }}
                            spacing={2}
                        >
                            {field('departamento', 'Departamento')}
                            {field('municipio', 'Municipio')}
                        </Stack>

                        <TextField
                            select
                            fullWidth
                            label="Gestor asignado"
                            name="gestor_id"
                            value={form.gestor_id}
                            onChange={handleChange}
                            error={Boolean(errors.gestor_id)}
                            helperText={errors.gestor_id?.[0]}
                        >
                            <MenuItem value="">
                                Sin asignar
                            </MenuItem>

                            {gestores.map(gestor => (
                                <MenuItem
                                    key={gestor.id}
                                    value={gestor.id}
                                >
                                    {gestor.name}
                                </MenuItem>
                            ))}
                        </TextField>

                    </Stack>
                </DialogContent>

                <DialogActions sx={{ p: 2 }}>
                    <Button
                        onClick={onClose}
                        disabled={loading}
                    >
                        Cancelar
                    </Button>

                    <Button
                        type="submit"
                        variant="contained"
                        disabled={loading}
                    >
                        {loading ? 'Guardando...' : 'Guardar cliente'}
                    </Button>
                </DialogActions>
            </Box>
        </Dialog>
    );
}
