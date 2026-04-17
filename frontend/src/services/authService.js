import api from '../api/axios';

const authService = {
  async register(email, password) {
    const res = await api.post('/auth/register', { email, password });
    return res.data;
  },

  async login(email, password) {
    const res = await api.post('/auth/login', { email, password });
    const token = res.data.access_token;

    if (token) {
      localStorage.setItem('token', token);
    }

    return res.data;
  },

  logout() {
    localStorage.removeItem('token');
  },

  isAuthenticated() {
    return !!localStorage.getItem('token');
  },

  async changePassword(oldPassword, newPassword) {
    const res = await api.post('/auth/change-password', {
      oldPassword,
      newPassword
    });
    return res.data;
  },

  getCurrentUser() {
    const token = localStorage.getItem('token');
    if (!token) return null;
    try {
      const decoded = jwtDecode(token);
      return {
        email: decoded.sub || decoded.email,
      };
    } catch (err) {
      console.error("Token decoding failed:", err);
      return null;
    }
  }
};

export default authService;