import api from '../api/axios';

const eisenhowerService = {
  async getEisenhowerTasks(backlogId) {
    const res = await api.get(`/tasks/${backlogId}`);
    return res.data.filter(t => t.use_eisenhower);
  },

  async updateTaskQuadrant(taskId, quadrant) {
    const res = await api.patch(`/tasks/${taskId}/prioritize`, {
      method_type: "EISENHOWER",
      metrics: { quadrant: quadrant === 'available' ? 'UNASSIGNED' : quadrant }
    });
    return res.data;
  }
};

export default eisenhowerService;