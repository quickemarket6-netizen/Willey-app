import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { setAuthTokenGetter } from '@workspace/api-client-react';

interface AuthContextType {
  token: string | null;
  parentId: number | null;
  setAuth: (token: string, parentId: number) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setTokenState] = useState<string | null>(localStorage.getItem('parent_token'));
  const [parentId, setParentIdState] = useState<number | null>(
    localStorage.getItem('parent_id') ? Number(localStorage.getItem('parent_id')) : null
  );

  useEffect(() => {
    setAuthTokenGetter(() => localStorage.getItem('parent_token'));
    return () => setAuthTokenGetter(null);
  }, []);

  const setAuth = (newToken: string, newParentId: number) => {
    localStorage.setItem('parent_token', newToken);
    localStorage.setItem('parent_id', String(newParentId));
    setTokenState(newToken);
    setParentIdState(newParentId);
  };

  const logout = () => {
    localStorage.removeItem('parent_token');
    localStorage.removeItem('parent_id');
    setTokenState(null);
    setParentIdState(null);
  };

  return (
    <AuthContext.Provider value={{ token, parentId, setAuth, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
