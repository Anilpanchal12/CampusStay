import api from './api';

export const wardenService = {
  async getData() {
    const res = await api.get('/api/warden/data');
    return res.data;
  },

  async updateStudent(id, data) {
    const res = await api.put(`/api/warden/student/${id}`, data);
    return res.data;
  },

  async deactivateStudent(id) {
    const res = await api.delete(`/api/warden/student/${id}`);
    return res.data;
  },

  async activateStudent(id) {
    const res = await api.post(`/api/warden/student/${id}/activate`);
    return res.data;
  },

  async deleteStudent(id) {
    const res = await api.delete(`/api/warden/delete-student/${id}`);
    return res.data;
  },

  async allocateRoom(requestId, bedId) {
    const res = await api.post('/api/warden/allocate-room', { request_id: requestId, bed_id: bedId });
    return res.data;
  },

  async takeAction(type, id, action) {
    const res = await api.post(`/api/warden/action/${type}/${id}`, { action });
    return res.data;
  },

  async generateFee(data) {
    const res = await api.post('/api/warden/generate-fee', data);
    return res.data;
  },

  async autoGenerateFees(month = null) {
    const res = await api.post('/api/warden/auto-generate-fees', month ? { month } : {});
    return res.data;
  },


  async updateMenu(data) {
    const res = await api.post('/api/warden/mess/update-menu', data);
    return res.data;
  },

  async updateProfile(data) {
    const res = await api.post('/api/warden/update-profile', data);
    return res.data;
  },

  async updateNotes(data) {
    const res = await api.post('/api/warden/update-notes', data);
    return res.data;
  },

  async updateRules(data) {
    const res = await api.post('/api/warden/update-rules', data);
    return res.data;
  },

  async approveExit(reqId) {
    const res = await api.post(`/api/warden/approve-exit/${reqId}`);
    return res.data;
  },

  async bulkActivate(ids) {
    return Promise.all(ids.map(id => api.post(`/api/warden/student/${id}/activate`)));
  },

  async bulkDeactivate(ids) {
    return Promise.all(ids.map(id => api.delete(`/api/warden/student/${id}`)));
  },

  async bulkDelete(ids) {
    return Promise.all(ids.map(id => api.delete(`/api/warden/delete-student/${id}`)));
  },
};

export default wardenService;
