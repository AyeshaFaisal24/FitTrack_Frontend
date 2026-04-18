import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' }
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('fittrack_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 globally (token expired)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('fittrack_token');
      localStorage.removeItem('fittrack_user');
      window.location.href = '/';
    }
    return Promise.reject(error.response?.data || error);
  }
);

// ─── Auth API ─────────────────────────────────────────────────
export const authAPI = {
  login: async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    return data;
  },
  signup: async (userData) => {
    const { data } = await api.post('/auth/signup', userData);
    return data;
  },
  getCurrentUser: async () => {
    const { data } = await api.get('/auth/me');
    return data;
  }
};

// ─── User API ─────────────────────────────────────────────────
export const userAPI = {
  getProfile: async (userId) => {
    const { data } = await api.get(`/users/${userId}`);
    return data;
  },
  updateProfile: async (userId, userData) => {
    const { data } = await api.put(`/users/${userId}`, userData);
    return data;
  },
  getUserStats: async (userId) => {
    const { data } = await api.get(`/users/${userId}/stats`);
    return data;
  }
};

// ─── Workouts API ─────────────────────────────────────────────
export const workoutsAPI = {
  getWorkouts: async () => {
    const { data } = await api.get('/workouts');
    return data;
  },
  createWorkout: async (workoutData) => {
    const { data } = await api.post('/workouts', workoutData);
    return data;
  },
  deleteWorkout: async (workoutId) => {
    const { data } = await api.delete(`/workouts/${workoutId}`);
    return data;
  }
};

// ─── Nutrition API ────────────────────────────────────────────
export const nutritionAPI = {
  getNutritionPlan: async (goal) => {
    const { data } = await api.get(`/nutrition/plans/${encodeURIComponent(goal)}`);
    return data;
  }
};

// ─── Activity API ─────────────────────────────────────────────
export const activityAPI = {
  getRecentActivity: async () => {
    const { data } = await api.get('/activity/recent');
    return data;
  }
};

export default api;

// ─── Sleep API ────────────────────────────────────────────────
export const sleepAPI = {
  getLogs: async () => { const { data } = await api.get('/sleep'); return data; },
  createLog: async (d) => { const { data } = await api.post('/sleep', d); return data; },
  deleteLog: async (id) => { const { data } = await api.delete(`/sleep/${id}`); return data; }
};

// ─── Water API ────────────────────────────────────────────────
export const waterAPI = {
  getLogs: async () => { const { data } = await api.get('/water'); return data; },
  logWater: async (d) => { const { data } = await api.post('/water', d); return data; },
  deleteLog: async (id) => { const { data } = await api.delete(`/water/${id}`); return data; }
};

// ─── Measurements API ─────────────────────────────────────────
export const measurementsAPI = {
  getAll: async () => { const { data } = await api.get('/measurements'); return data; },
  create: async (d) => { const { data } = await api.post('/measurements', d); return data; },
  delete: async (id) => { const { data } = await api.delete(`/measurements/${id}`); return data; }
};

// ─── Plans API ────────────────────────────────────────────────
export const plansAPI = {
  getAll: async () => { const { data } = await api.get('/plans'); return data; },
  getActive: async () => { const { data } = await api.get('/plans/active'); return data; },
  enroll: async (id) => { const { data } = await api.post(`/plans/${id}/enroll`); return data; }
};

// ─── Admin API (ADMIN role only) ──────────────────────────────
export const adminAPI = {
  getDashboard: async () => {
    const { data } = await api.get('/admin/dashboard');
    return data;
  },
  getAllUsers: async () => {
    const { data } = await api.get('/admin/users');
    return data;
  },
  updateUserRole: async (userId, role) => {
    const { data } = await api.put(`/admin/users/${userId}/role`, { role });
    return data;
  },
  deleteUser: async (userId) => {
    const { data } = await api.delete(`/admin/users/${userId}`);
    return data;
  },
  getAllWorkouts: async () => {
    const { data } = await api.get('/admin/workouts');
    return data;
  },
  deleteWorkout: async (workoutId) => {
    const { data } = await api.delete(`/admin/workouts/${workoutId}`);
    return data;
  },
};