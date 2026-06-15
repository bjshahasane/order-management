import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const refresh = localStorage.getItem('refresh_token');
        const { data } = await axios.post(`${BASE_URL}/auth/refresh/`, { refresh });
        localStorage.setItem('access_token', data.access);
        original.headers.Authorization = `Bearer ${data.access}`;
        return api(original);
      } catch {
        localStorage.clear();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/auth/login/', credentials),
  register: (data) => api.post('/accounts/register/', data),
  profile: () => api.get('/accounts/profile/'),
  updateProfile: (data) => api.patch('/accounts/profile/', data),
};

export const ordersAPI = {
  getAll: (params) => api.get('/orders/list/', { params }),
  getOne: (id) => api.get(`/orders/list/${id}/`),
  create: (data) => api.post('/orders/list/', data),
  update: (id, data) => api.patch(`/orders/list/${id}/`, data),
  delete: (id) => api.delete(`/orders/list/${id}/`),
  dashboardStats: () => api.get('/orders/list/dashboard_stats/'),
  getCustomers: (params) => api.get('/orders/customers/', { params }),
  createCustomer: (data) => api.post('/orders/customers/', data),
};

export const productsAPI = {
  getAll: (params) => api.get('/products/items/', { params }),
  getOne: (id) => api.get(`/products/items/${id}/`),
  create: (data) => api.post('/products/items/', data),
  update: (id, data) => api.patch(`/products/items/${id}/`, data),
  delete: (id) => api.delete(`/products/items/${id}/`),
  getCategories: () => api.get('/products/categories/'),
  createCategory: (data) => api.post('/products/categories/', data),
};

export default api;