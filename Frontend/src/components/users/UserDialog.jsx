import { useEffect, useState } from 'react';

import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Button,
    MenuItem,
    Stack,
    Alert,
    CircularProgress
} from '@mui/material';

import userService from '../../services/userService';

const initialForm = {
    name: '',
    username: '',
    email: '',
    password: '',
    role_id: ''
};

export default function UserDialog({
                                       open,
                                       onClose,
                                       onSaved,
                                       user,
                                       roles,
                                       currentUserId
                                   }) {
    const [form, setForm] = useState(initialForm);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [errors, setErrors] = useState({});

    const isEditing = !!user;
    const isSelf = user?.id === currentUserId;

    useEffect(() => {
        if (open) {
            setForm(user ? {
                name: user.name,
                username: user.username,
                email: user.email,
                password: '',
                role_id: user.role_id
            } : { ...initialForm });

            setError('');
            setErrors({});
        }
    }, [open, user]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));

        setErrors(previous => ({
            ...previous,
            [name]: undefined
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setSaving(true);
        setError('');
        setErrors({});

        try {
            const payload = {
                ...form,
                role_id: Number(form.role_id)
            };

            if (isEditing && !payload.password) {
                delete payload.password;
            }

            if (isEditing) {
                await userService.update(user.id, payload);
            } else {
                await userService.create(payload);
            }

            onSaved();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'No se pudo guardar el usuario'
            );

            setErrors(err.response?.data?.errors || {});
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog
            open={open}
            onClose={saving ? undefined : onClose}
            fullWidth
            maxWidth="sm"
        >
            <form onSubmit={handleSubmit}>
                <DialogTitle>
                    {isEditing
                        ? 'Editar usuario'
                        : 'Nuevo usuario'}
                </DialogTitle>

                <DialogContent>
                    <Stack spacing={2} sx={{ mt: 1 }}>

                        {error && (
                            <Alert severity="error">
                                {error}
                            </Alert>
                        )}

                        <TextField
                            label="Nombre completo"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            error={!!errors.name}
                            helperText={errors.name?.[0]}
                            required
                            fullWidth
                        />

                        <TextField
                            label="Nombre de usuario"
                            name="username"
                            value={form.username}
                            onChange={handleChange}
                            error={!!errors.username}
                            helperText={errors.username?.[0]}
                            required
                            fullWidth
                        />

                        <TextField
                            label="Correo electrónico"
                            name="email"
                            type="email"
                            value={form.email}
                            onChange={handleChange}
                            error={!!errors.email}
                            helperText={errors.email?.[0]}
                            required
                            fullWidth
                        />

                        <TextField
                            label="Contraseña"
                            name="password"
                            type="password"
                            autoComplete="new-password"
                            value={form.password}
                            onChange={handleChange}
                            error={!!errors.password}
                            helperText={
                                errors.password?.[0] ||
                                (isEditing
                                    ? 'Dejar vacía para conservar la actual'
                                    : 'Mínimo 12 caracteres')
                            }
                            required={!isEditing}
                            fullWidth
                        />

                        <TextField
                            select
                            label="Rol"
                            name="role_id"
                            value={form.role_id}
                            onChange={handleChange}
                            error={!!errors.role_id}
                            helperText={
                                errors.role_id?.[0] ||
                                (isSelf
                                    ? 'No puedes cambiar tu propio rol'
                                    : '')
                            }
                            disabled={isSelf}
                            required
                            fullWidth
                        >
                            {roles.map(role => (
                                <MenuItem
                                    key={role.id}
                                    value={role.id}
                                >
                                    {role.nombre}
                                </MenuItem>
                            ))}
                        </TextField>

                    </Stack>
                </DialogContent>

                <DialogActions sx={{ p: 3 }}>
                    <Button
                        onClick={onClose}
                        disabled={saving}
                    >
                        Cancelar
                    </Button>

                    <Button
                        type="submit"
                        variant="contained"
                        disabled={saving}
                    >
                        {saving
                            ? <CircularProgress size={24} />
                            : 'Guardar usuario'}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
}