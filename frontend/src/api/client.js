
import axios from 'axios';

// En Docker, Nginx redirige /api al backend.
// En desarrollo, VITE_API_URL puede sobrescribir esta dirección.
const baseURL = import.meta.env.VITE_API_URL || '/api';

const client = axios.create({
  baseURL,
  timeout: 20000,
});

// Agrega el token JWT a las peticiones autenticadas.
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('ferret_token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Convierte los errores de la API en mensajes entendibles.
export function getErrorMessage(error) {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }

  if (error.response?.data?.error) {
    return error.response.data.error;
  }

  if (error.response?.status === 403) {
    return 'No tienes permiso para realizar esta acción.';
  }

  if (error.response?.status === 401) {
    return 'Tu sesión ha expirado o tus credenciales son incorrectas.';
  }

  if (error.code === 'ERR_NETWORK') {
    return 'No se pudo conectar con el servidor. Intenta nuevamente.';
  }

  return error.message || 'Ocurrió un error inesperado.';
}

export default client;