import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

// One session for customers and admins. user.role decides what the screens show; the server checks every request.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(''); // "Logged in as …" message after a login
  const signedIn = (u, created) => {
    setUser(u);
    setNotice(created ? `Welcome, ${u.name}! Your account is ready.` : `Logged in as ${u.email}`);
    return u;
  };

  useEffect(() => {
    api('/auth/me')
      .then((d) => setUser(d.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const { user: u } = await api('/auth/login', { method: 'POST', body: { email, password } });
    return signedIn(u);
  };
  const signup = async (name, email, password) => {
    const { user: u } = await api('/auth/signup', { method: 'POST', body: { name, email, password } });
    return signedIn(u, true);
  };
  // Customers: Google, or a one-time code sent by email. Both create the account if it doesn't exist yet.
  const loginWithGoogle = async (credential) => {
    const d = await api('/auth/google', { method: 'POST', body: { credential } });
    return signedIn(d.user, d.created);
  };
  const requestCode = (email) => api('/auth/code/request', { method: 'POST', body: { email } });
  const verifyCode = async (email, code, name) => {
    const d = await api('/auth/code/verify', { method: 'POST', body: { email, code, name } });
    return signedIn(d.user, d.created);
  };
  const logout = async () => {
    await api('/auth/logout', { method: 'POST' }).catch(() => {});
    setUser(null);
    setNotice('You have logged out.');
  };

  return <Ctx.Provider value={{ user, loading, login, signup, loginWithGoogle, requestCode, verifyCode, logout, notice, clearNotice: () => setNotice('') }}>{children}</Ctx.Provider>;
}
