import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { clearAuthSession, persistAuthSession } from '../../lib/api/httpClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('accessToken'));
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  });

  useEffect(() => {
    const syncAuthState = () => {
      const nextToken = localStorage.getItem('accessToken');
      const rawUser = localStorage.getItem('user');
      setToken(nextToken);
      setUser(rawUser ? JSON.parse(rawUser) : null);
    };

    window.addEventListener('storage', syncAuthState);
    window.addEventListener('auth:changed', syncAuthState);
    return () => {
      window.removeEventListener('storage', syncAuthState);
      window.removeEventListener('auth:changed', syncAuthState);
    };
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token),
      login: (authResponse) => {
        persistAuthSession(authResponse);
        setToken(authResponse.accessToken);
        setUser(authResponse.user);
      },
      logout: () => {
        clearAuthSession();
        setToken(null);
        setUser(null);
      }
    }),
    [token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
