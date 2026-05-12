import { useEffect, useState, type ReactNode } from 'react';
import { authApi, setAuthToken, getAuthToken } from '../lib/api';
import { AuthContext } from './AuthContextCore';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<{ id: string; email: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getAuthToken();
    if (token) {
      // Decode JWT to get user info
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setUser({ id: payload.sub, email: payload.email });
      } catch {
        setAuthToken(null);
      }
    }
    setLoading(false);
  }, []);

  const signUp = async (email: string, password: string, fullName: string) => {
    try {
      const data = await authApi.signup(email, password, fullName);
      setAuthToken(data.token);
      setUser({ id: data.userId, email: data.email });
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Signup failed' };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const data = await authApi.signin(email, password);
      setAuthToken(data.token);
      setUser({ id: data.userId, email: data.email });
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Sign in failed' };
    }
  };

  const signOut = async () => {
    setAuthToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
