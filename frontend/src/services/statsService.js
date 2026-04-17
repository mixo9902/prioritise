import api from '../api/axios';

const statsService = {
  async getDashboardStats() {
    const res = await api.get('/stats/dashboard');
    return res.data;
  }
};

export default statsService;