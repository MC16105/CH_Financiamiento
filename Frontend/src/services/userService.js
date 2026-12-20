import api from '../api/axios';

const userService = {
    async getAll() {
        const { data } = await api.get('/users');
        return data;
    },

    async getRoles() {
        const { data } = await api.get('/roles');
        return data;
    },

    async create(user) {
        const { data } = await api.post('/users', user);
        return data;
    },

    async update(id, user) {
        const { data } = await api.put(`/users/${id}`, user);
        return data;
    },

    async updateStatus(id, activo) {
        const { data } = await api.patch(
            `/users/${id}/status`,
            { activo }
        );

        return data;
    }
};

export default userService;