import axios from 'axios';

const apiClient = axios.create({
  baseURL: '/api',
  timeout: 30000, // IoTDA sync commands can take up to 20s
  headers: { 'Content-Type': 'application/json' },
});

// Response interceptor: unwrap data, normalize errors
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.error ||
      error.message ||
      'Network error';
    console.error('[API]', message);
    return Promise.reject(new Error(message));
  },
);

export default apiClient;
