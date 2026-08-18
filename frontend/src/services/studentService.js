import api from './api';

export const studentService = {
  async getData() {
    const res = await api.get('/api/student/data');
    return res.data;
  },

  async requestRoom(data) {
    const res = await api.post('/api/student/request-room', data);
    return res.data;
  },

  async skipMeal(data) {
    const res = await api.post('/api/student/mess/skip', data);
    return res.data;
  },

  async requestSpecialMeal(data) {
    const res = await api.post('/api/student/mess/special', data);
    return res.data;
  },

  async submitFeedback(data) {
    const res = await api.post('/api/student/mess/feedback', data);
    return res.data;
  },

  async payFee(id) {
    const res = await api.post(`/api/student/pay-fee/${id}`);
    return res.data;
  },

  async requestLeave(data) {
    const res = await api.post('/api/student/leave', data);
    return res.data;
  },

  async submitComplaint(data) {
    const res = await api.post('/api/student/complaint', data);
    return res.data;
  },

  async requestExit() {
    const res = await api.post('/api/student/request-exit');
    return res.data;
  },
};

export default studentService;
