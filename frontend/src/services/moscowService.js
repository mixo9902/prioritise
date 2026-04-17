import api from '../api/axios';

const moscowService = {
  async getMoscowTasks(backlogId) {
    const res = await api.get(`/tasks/${backlogId}`);
    return res.data.filter(t => t.use_moscow);
  },

  async updateMoscowPriority(taskId, label) {
    const res = await api.patch(`/tasks/${taskId}/prioritize`, {
      method_type: "MOSCOW",
      metrics: { label: label === 'available' ? 'UNASSIGNED' : label }
    });
    return res.data;
  }
};

export default moscowService;