import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5001/api',
});

// Injection automatique du JWT sur chaque requête sortante
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Détection globale d'une session expirée (401) sur les routes métier protégées
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';

    // On exclut /auth/* pour ne pas interférer avec les erreurs de login/OTP/verify
    if (status === 401 && !url.includes('/auth/') && localStorage.getItem('token')) {
      localStorage.removeItem('token');
      window.dispatchEvent(new CustomEvent('nc:session-expired'));
    }

    return Promise.reject(error);
  }
);

export default api;