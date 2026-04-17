import api from '../api/axios';

const iceService = {
  async getIceTasks(backlogId) {
    const res = await api.get(`/tasks/${backlogId}`);
    return res.data.filter(t => t.use_ice);
  },

  async submitIceScore(taskId, metrics, score) {
    const res = await api.patch(`/tasks/${taskId}/prioritize`, {
      method_type: "ICE",
      metrics: { ...metrics, score },
      use_ice: true
    });
    return res.data;
  },

  async resetIceScore(taskId) {
    const res = await api.patch(`/tasks/${taskId}/prioritize`, {
      method_type: "ICE",
      metrics: { impact: 0, confidence: 0, ease: 0, score: 0 },
      use_ice: true
    });
    return res.data;
  }
};

export default iceService;