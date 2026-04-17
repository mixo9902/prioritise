import api from '../api/axios';

const kanoService = {
  calculateCategory(functional, dysfunctional) {
    const f = Number(functional);
    const d = Number(dysfunctional);

    const matrix = {
      1: { 1: 'Reverse', 2: 'Delighter', 3: 'Delighter', 4: 'Delighter', 5: 'Performance' },
      2: { 1: 'Reverse', 2: 'Indifferent', 3: 'Indifferent', 4: 'Indifferent', 5: 'Must-be' },
      3: { 1: 'Reverse', 2: 'Indifferent', 3: 'Indifferent', 4: 'Indifferent', 5: 'Must-be' },
      4: { 1: 'Reverse', 2: 'Indifferent', 3: 'Indifferent', 4: 'Indifferent', 5: 'Must-be' },
      5: { 1: 'Reverse', 2: 'Reverse', 3: 'Reverse', 4: 'Reverse', 5: 'Indifferent' },
    };
    return matrix[f]?.[d] || 'Indifferent';
  },

  async getKanoTasks(backlogId) {
    const res = await api.get(`/tasks/${backlogId}`);
    return res.data.filter(t => t.use_kano === true);
  },

  async submitKanoAnalysis(taskId, category, functional, dysfunctional) {
    const res = await api.patch(`/tasks/${taskId}/prioritize`, {
      method_type: "KANO",
      metrics: { category, functional, dysfunctional }
    });
    return res.data;
  },

  async resetKanoCategory(taskId) {
    const res = await api.patch(`/tasks/${taskId}/prioritize`, {
      method_type: "KANO",
      metrics: { category: null, functional: null, dysfunctional: null }
    });
    return res.data;
  }
};

export default kanoService;