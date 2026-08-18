import api from './api';

export const authService = {
  async login(email, password) {
    const res = await api.post('/api/login', { email, password });
    return res.data;
  },

  async register(data) {
    const res = await api.post('/api/register', data);
    return res.data;
  },

  async logout() {
    await api.post('/api/logout');
  },

  async getMe() {
    const res = await api.get('/api/me');
    return res.data;
  },
};

export default authService;
