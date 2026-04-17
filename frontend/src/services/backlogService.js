import api from '../api/axios';

const backlogService = {
  async getBacklogs() {
    const res = await api.get('/backlogs');
    return res.data;
  },

  async createBacklog(name) {
    const res = await api.post('/backlogs', { name });
    return res.data;
  },

  async getTasksByBacklogId(backlogId) {
    const res = await api.get(`/tasks/${backlogId}`);
    return res.data;
  },

  async createTask(title, description, backlogId) {
    const res = await api.post('/tasks', {
      title,
      description,
      backlog_id: backlogId
    });
    return res.data;
  },

  async updateTask(taskId, data) {
    const res = await api.patch(`/tasks/${taskId}`, data);
    return res.data;
  },

  async deleteTask(taskId) {
    const res = await api.delete(`/tasks/${taskId}`);
    return res.data;
  }
};

export default backlogService;