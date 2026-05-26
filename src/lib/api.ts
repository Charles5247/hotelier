import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Attach token on every request
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('hotelier_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('hotelier_token');
      localStorage.removeItem('hotelier_user');
      window.location.href = '/auth/login';
    }
    return Promise.reject(err);
  }
);

// ─── Auth ─────────────────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) => api.post('/api/auth/login', { email, password }),
  register: (data: any) => api.post('/api/auth/register', data),
  me: () => api.get('/api/auth/me'),
  logout: () => api.post('/api/auth/logout'),
  updateProfile: (data: any) => api.patch('/api/auth/profile', data),
  changePassword: (data: any) => api.post('/api/auth/change-password', data),
};

// ─── Rooms ───────────────────────────────────────────────────────────────
export const roomsApi = {
  getAll: (params?: any) => api.get('/api/rooms', { params }),
  getById: (id: number) => api.get(`/api/rooms/${id}`),
  getStats: () => api.get('/api/rooms/stats'),
  create: (data: any) => api.post('/api/rooms', data),
  update: (id: number, data: any) => api.patch(`/api/rooms/${id}`, data),
  delete: (id: number) => api.delete(`/api/rooms/${id}`),
};

// ─── Bookings ─────────────────────────────────────────────────────────────
export const bookingsApi = {
  getAll: (params?: any) => api.get('/api/bookings', { params }),
  getById: (ref: string) => api.get(`/api/bookings/${ref}`),
  getStats: () => api.get('/api/bookings/stats'),
  create: (data: any) => api.post('/api/bookings', data),
  updateStatus: (id: number, status: string, notes?: string) => api.patch(`/api/bookings/${id}/status`, { status, notes }),
  cancel: (id: number) => api.delete(`/api/bookings/${id}`),
};

// ─── Key Cards ────────────────────────────────────────────────────────────
export const keyCardsApi = {
  getAll: (params?: any) => api.get('/api/keycards', { params }),
  getById: (id: number) => api.get(`/api/keycards/${id}`),
  getStats: () => api.get('/api/keycards/stats'),
  create: (data: any) => api.post('/api/keycards', data),
  update: (id: number, data: any) => api.patch(`/api/keycards/${id}`, data),
  delete: (id: number) => api.delete(`/api/keycards/${id}`),
  validate: (data: any) => api.post('/api/keycards/validate', data),
  override: (data: any) => api.post('/api/keycards/override', data),
};

// ─── Access Logs ──────────────────────────────────────────────────────────
export const accessLogsApi = {
  getAll: (params?: any) => api.get('/api/access-logs', { params }),
  getStats: () => api.get('/api/access-logs/stats'),
};

// ─── Housekeeping ─────────────────────────────────────────────────────────
export const housekeepingApi = {
  getAll: (params?: any) => api.get('/api/housekeeping', { params }),
  getStats: () => api.get('/api/housekeeping/stats'),
  create: (data: any) => api.post('/api/housekeeping', data),
  update: (id: number, data: any) => api.patch(`/api/housekeeping/${id}`, data),
  delete: (id: number) => api.delete(`/api/housekeeping/${id}`),
};

// ─── Staff ────────────────────────────────────────────────────────────────
export const staffApi = {
  getAll: () => api.get('/api/staff'),
  getById: (id: number) => api.get(`/api/staff/${id}`),
  create: (data: any) => api.post('/api/staff', data),
  update: (id: number, data: any) => api.patch(`/api/staff/${id}`, data),
  delete: (id: number) => api.delete(`/api/staff/${id}`),
};

// ─── Inventory ────────────────────────────────────────────────────────────
export const inventoryApi = {
  getAll: (params?: any) => api.get('/api/inventory', { params }),
  getStats: () => api.get('/api/inventory/stats'),
  create: (data: any) => api.post('/api/inventory', data),
  update: (id: number, data: any) => api.patch(`/api/inventory/${id}`, data),
  delete: (id: number) => api.delete(`/api/inventory/${id}`),
};

// ─── POS ──────────────────────────────────────────────────────────────────
export const posApi = {
  getAll: (params?: any) => api.get('/api/pos', { params }),
  getStats: () => api.get('/api/pos/stats'),
  create: (data: any) => api.post('/api/pos', data),
  updateStatus: (id: number, status: string) => api.patch(`/api/pos/${id}/status`, { status }),
};

// ─── Reports ──────────────────────────────────────────────────────────────
export const reportsApi = {
  overview: () => api.get('/api/reports/overview'),
  revenue: (params?: any) => api.get('/api/reports/revenue', { params }),
  occupancy: () => api.get('/api/reports/occupancy'),
  housekeeping: () => api.get('/api/reports/housekeeping'),
  keycards: () => api.get('/api/reports/keycards'),
};

// ─── Notifications ────────────────────────────────────────────────────────
export const notificationsApi = {
  getAll: (params?: any) => api.get('/api/notifications', { params }),
  getCount: () => api.get('/api/notifications/count'),
  markRead: (id: number) => api.patch(`/api/notifications/${id}/read`),
  markAllRead: () => api.patch('/api/notifications/read-all'),
  send: (data: any) => api.post('/api/notifications/send', data),
};

// ─── Admin ────────────────────────────────────────────────────────────────
export const adminApi = {
  dashboard: () => api.get('/api/admin/dashboard'),
  activity: () => api.get('/api/admin/activity'),
  seed: () => api.post('/api/admin/seed'),
};

// ─── Payments ─────────────────────────────────────────────────────────────
export const paymentsApi = {
  initiate: (data: any) => api.post('/api/payments/initiate', data),
  verify: (ref: string) => api.post(`/api/payments/verify/${ref}`),
  getAll: () => api.get('/api/payments'),
};

// ─── Coupons ──────────────────────────────────────────────────────────────
export const couponsApi = {
  getAll: () => api.get('/api/coupons'),
  validate: (code: string, amount: number) => api.post('/api/coupons/validate', { code, amount }),
  create: (data: any) => api.post('/api/coupons', data),
  update: (id: number, data: any) => api.patch(`/api/coupons/${id}`, data),
  delete: (id: number) => api.delete(`/api/coupons/${id}`),
};

// ─── Reviews ──────────────────────────────────────────────────────────────
export const reviewsApi = {
  getAll: () => api.get('/api/reviews'),
  create: (data: any) => api.post('/api/reviews', data),
};

export default api;
