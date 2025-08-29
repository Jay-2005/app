import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API_BASE = `${BACKEND_URL}/api`;

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      
      try {
        const refreshToken = localStorage.getItem('refresh_token');
        if (refreshToken) {
          const response = await axios.post(`${API_BASE}/auth/refresh/`, {
            refresh: refreshToken,
          });
          
          const { access } = response.data;
          localStorage.setItem('access_token', access);
          
          return api(original);
        }
      } catch (refreshError) {
        // Refresh failed, redirect to login
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (userData) => api.post('/auth/register/', userData),
  login: (credentials) => api.post('/auth/login/', credentials),
  getProfile: () => api.get('/auth/me/'),
  updateProfile: (userData) => api.put('/auth/me/', userData),
};

// Incidents API
export const incidentsAPI = {
  getIncidents: (params = {}) => api.get('/incidents/', { params }),
  getIncident: (id) => api.get(`/incidents/${id}/`),
  createIncident: (incidentData) => {
    const formData = new FormData();
    
    // Add text fields
    Object.keys(incidentData).forEach(key => {
      if (key !== 'photos') {
        formData.append(key, incidentData[key]);
      }
    });
    
    // Add photos
    if (incidentData.photos && incidentData.photos.length > 0) {
      incidentData.photos.forEach((photo, index) => {
        formData.append('photos', photo);
      });
    }
    
    return api.post('/incidents/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  upvoteIncident: (id) => api.post(`/incidents/${id}/upvote/`),
};

// Users API
export const usersAPI = {
  getLeaderboard: () => api.get('/users/leaderboard/'),
  getUser: (id) => api.get(`/users/${id}/`),
  getUserBadges: (id) => api.get(`/users/${id}/badges/`),
  getMyBadges: () => api.get('/users/badges/'),
};

// Badges API
export const badgesAPI = {
  getBadges: () => api.get('/badges/'),
};

// Admin API
export const adminAPI = {
  getPendingIncidents: () => api.get('/admin/incidents/pending/'),
  reviewIncident: (id, reviewData) => api.post(`/admin/incidents/${id}/review/`, reviewData),
  getStats: () => api.get('/admin/stats/'),
};

// Utility functions
export const handleApiError = (error) => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  } else if (error.response?.data?.error) {
    return error.response.data.error;
  } else if (error.message) {
    return error.message;
  }
  return 'An unexpected error occurred';
};

export default api;