import api from '../api/axios';

const riceService = {
  async getRiceTasks(backlogId) {
    const res = await api.get(`/tasks/${backlogId}`);
    return res.data.filter(t => t.use_rice);
  },

  async submitRiceScore(taskId, metrics, score) {
    const res = await api.patch(`/tasks/${taskId}/prioritize`, {
      method_type: "RICE",
      metrics: { ...metrics, score },
      use_rice: true
    });
    return res.data;
  },

  async resetRiceScore(taskId) {
    const res = await api.patch(`/tasks/${taskId}/prioritize`, {
      method_type: "RICE",
      metrics: { reach: 0, impact: 0, confidence: 0, effort: 1, score: 0 },
      use_rice: true
    });
    return res.data;
  }
};

export default riceService;