import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import authService from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authService.getMe()
      .then(data => { if (data?.role) setUser(data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await authService.login(email, password);
    setUser(data);
    return data;
  }, []);

  const logout = useCallback(async () => {
    try { await authService.logout(); } catch {}
    setUser(null);
  }, []);

  const isStudent = user?.role === 'student';
  const isWarden = user?.role === 'warden';

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, isStudent, isWarden, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export default AuthContext;
