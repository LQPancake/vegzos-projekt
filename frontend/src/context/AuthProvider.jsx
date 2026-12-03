import { useCallback, useEffect, useMemo, useState } from 'react';
import { apiFetch, clearAuth, getStoredUser, saveAuth } from '../api';
import { AuthContext } from './AuthContext';

// It does not use the component's state, so it lives outside the component
async function register(user_name, email, password) {
  await apiFetch('/auth/register', {
    method: 'POST',
    body: { user_name, email, password }
  });
}

export function AuthProvider({ children }) {
  // The function form reads the storage only once, at the first render
  const [user, setUser] = useState(getStoredUser);

  // apiFetch announces an expired token with this event
  useEffect(() => {
    const handleLogout = () => setUser(null);
    window.addEventListener('auth:logout', handleLogout);
    return () => window.removeEventListener('auth:logout', handleLogout);
  }, []);

  const login = useCallback(async (email, password, remember) => {
    const data = await apiFetch('/auth/login', {
      method: 'POST',
      body: { email, password }
    });
    saveAuth(data.token, data.user, remember);
    setUser(data.user);
  }, []);

  const logout = useCallback(() => {
    clearAuth();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoggedIn: user !== null,
      isLibrarian: user?.role === 'librarian' || user?.role === 'admin',
      login,
      register,
      logout
    }),
    [user, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}