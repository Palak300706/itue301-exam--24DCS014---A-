import { createContext, useContext, useState } from 'react';
import { api } from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('medislot-session'));
    } catch {
      return null;
    }
  });

  async function login(email, password) {
    const { user, token } = await api('/auth/login', { method: 'POST', body: { email, password } });
    const next = { user, token, role: user.role };
    sessionStorage.setItem('medislot-session', JSON.stringify(next));
    setSession(next);
    return user;
  }

  function logout() {
    sessionStorage.removeItem('medislot-session');
    setSession(null);
  }

  const { user = null, token = null, role = null } = session ?? {};
  return <AuthContext.Provider value={{ user, token, role, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
