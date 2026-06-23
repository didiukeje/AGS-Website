import { createContext, useContext, useState, useCallback } from 'react';

/* Mock admin credentials — replace with real API call when backend is ready */
const MOCK_ADMIN = {
  id: 'admin-1',
  email: 'admin@abujashapers.org',
  password: 'shapers2026',          // never expose real passwords in frontend
  full_name: 'Chioma Okafor',
  role: 'superadmin',
};

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  /* Persist login state in sessionStorage so refresh doesn't log you out */
  const [admin, setAdmin] = useState(() => {
    try {
      const stored = sessionStorage.getItem('ags_admin');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const login = useCallback((email, password) => {
    if (
      email.trim().toLowerCase() === MOCK_ADMIN.email &&
      password === MOCK_ADMIN.password
    ) {
      const { password: _pw, ...safeAdmin } = MOCK_ADMIN;
      sessionStorage.setItem('ags_admin', JSON.stringify(safeAdmin));
      setAdmin(safeAdmin);
      return { success: true };
    }
    return { success: false, message: 'Invalid email or password.' };
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem('ags_admin');
    setAdmin(null);
  }, []);

  const isAuthenticated = Boolean(admin);
  const isSuperAdmin = admin?.role === 'superadmin';

  return (
    <AuthContext.Provider value={{ admin, isAuthenticated, isSuperAdmin, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
