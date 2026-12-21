import api from './axios';

export const clientesApi = {

    listar: async (params = {}) => {
        const response = await api.get('/clientes', {
            params
        });

        return response.data;
    },

    obtener: async (id) => {
        const response = await api.get(`/clientes/${id}`);

        return response.data;
    },

    crear: async (cliente) => {
        const response = await api.post('/clientes', cliente);

        return response.data;
    },

    actualizar: async (id, cliente) => {
        const response = await api.put(
            `/clientes/${id}`,
            cliente
        );

        return response.data;
    },

    cambiarEstado: async (id, activo) => {
        const response = await api.patch(
            `/clientes/${id}/status`,
            { activo }
        );

        return response.data;
    },

    obtenerGestores: async () => {
        const response = await api.get('/gestores');

        return response.data;
    }
};