// frontend/src/api/axiosConfig.js

import axios from 'axios';

const apiClient = axios.create({
    // --- ESTA ES LA LÍNEA MODIFICADA ---
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001',
});

// Interceptor de Petición (Request)
apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    }, 
    (error) => Promise.reject(error)
);

// Interceptor de Respuesta (Response)
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            localStorage.removeItem('token');
            window.location.href = '/login';
            alert('Tu sesión ha expirado. Por favor, inicia sesión de nuevo.');
        }
        return Promise.reject(error);
    }
);

export default apiClient;