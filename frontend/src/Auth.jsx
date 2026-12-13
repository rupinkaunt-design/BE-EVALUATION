import { createContext, useContext, useEffect, useState } from 'react';
import { request } from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading] = useState(false);

  useEffect(() => {
    const syncSession = (event) => setUser(event.detail || null);
    const syncStorage = (event) => {
      if (event.key !== 'chargewise_auth' && event.key !== 'chargewise_token') return;
      try {
        const saved = JSON.parse(event.newValue || 'null');
        setUser(saved?.token ? saved : null);
      } catch {
        setUser(null);
      }
    };
    window.addEventListener('cw:session', syncSession);
    window.addEventListener('storage', syncStorage);
    return () => {
      window.removeEventListener('cw:session', syncSession);
      window.removeEventListener('storage', syncStorage);
    };
  }, []);

  async function login(mode, form) {
    const result = await request('post', `/auth/${mode}`, form);
    localStorage.setItem('chargewise_auth', JSON.stringify(result));
    setUser(result);
    window.dispatchEvent(new CustomEvent('cw:session', { detail: result }));
    return result;
  }

  function logout() {
    localStorage.removeItem('chargewise_auth');
    localStorage.removeItem('chargewise_token');
    setUser(null);
    window.dispatchEvent(new CustomEvent('cw:session', { detail: null }));
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
