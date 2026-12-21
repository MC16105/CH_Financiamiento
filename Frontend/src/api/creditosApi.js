import api from './axios';

export const creditosApi = {

    // Listar créditos
    async listar(params = {}) {
        const response = await api.get('/creditos', {
            params
        });

        return response.data;
    },

    // Obtener crédito por ID
    async obtener(id) {
        const response = await api.get(`/creditos/${id}`);

        return response.data;
    },

    // Simular amortización
    async simular(datos) {
        const response = await api.post(
            '/creditos/simular',
            datos
        );

        return response.data;
    },

    // Registrar solicitud
    async crear(datos) {
        const response = await api.post('/creditos', datos);

        return response.data;
    },

    // Actualizar solicitud pendiente
    async actualizar(id, datos) {
        const response = await api.put(
            `/creditos/${id}`,
            datos
        );

        return response.data;
    },

    // Aprobar crédito
    async aprobar(id, fechaPrimerPago) {
        const response = await api.patch(
            `/creditos/${id}/aprobar`,
            {
                fecha_primer_pago: fechaPrimerPago
            }
        );

        return response.data;
    },

    // Rechazar crédito
    async rechazar(id, motivo) {
        const response = await api.patch(
            `/creditos/${id}/rechazar`,
            {
                motivo
            }
        );

        return response.data;
    },

    // Desembolsar crédito
    async desembolsar(id) {
        const response = await api.patch(
            `/creditos/${id}/desembolsar`
        );

        return response.data;
    },

    // Obtener tabla de amortización
    async obtenerCuotas(id) {
        const response = await api.get(
            `/creditos/${id}/cuotas`
        );

        return response.data;
    }
};