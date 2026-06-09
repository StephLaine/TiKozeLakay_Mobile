import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

import { fetchCurrentUser, loginWithCredentials, loginWithGoogle as loginWithGoogleApi, type AuthUser } from '@/services/auth-api';
import { ApiError } from '@/services/api-client';
import { clearStoredToken, getStoredToken, setStoredToken } from '@/utils/token-storage';

type AuthContextType = {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: AuthUser | null;
  token: string | null;
  login: (username: string, password: string) => Promise<boolean>;
  loginWithGoogle: (idToken: string) => Promise<boolean>;
  logout: () => Promise<void>;
  error: string | null;
  clearError: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const restoreSession = useCallback(async () => {
    try {
      const storedToken = await getStoredToken();
      if (!storedToken) {
        return;
      }

      const currentUser = await fetchCurrentUser(storedToken);
      setToken(storedToken);
      setUser(currentUser);
      setIsAuthenticated(true);
    } catch {
      await clearStoredToken();
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const login = async (username: string, password: string) => {
    setError(null);

    try {
      const { access_token } = await loginWithCredentials(username.trim(), password);
      const currentUser = await fetchCurrentUser(access_token);

      await setStoredToken(access_token);
      setToken(access_token);
      setUser(currentUser);
      setIsAuthenticated(true);
      return true;
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 403) {
          setError('Please confirm your email before signing in.');
        } else if (err.status === 401) {
          setError('Invalid username or password.');
        } else {
          setError(err.message);
        }
      } else if (err instanceof TypeError) {
        setError('Cannot reach the server. Check that the API is running and EXPO_PUBLIC_API_URL is correct.');
      } else {
        setError('Sign in failed. Please try again.');
      }
      return false;
    }
  };

  const loginWithGoogle = async (idToken: string): Promise<boolean> => {
    setError(null);
    try {
      const { access_token } = await loginWithGoogleApi(idToken);
      const currentUser = await fetchCurrentUser(access_token);
      await setStoredToken(access_token);
      setToken(access_token);
      setUser(currentUser);
      setIsAuthenticated(true);
      return true;
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else if (err instanceof TypeError) {
        setError('Cannot reach the server. Check that the API is running.');
      } else {
        setError('Google sign-in failed. Please try again.');
      }
      return false;
    }
  };

  const logout = async () => {
    await clearStoredToken();
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
    setError(null);
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider
      value={{ isAuthenticated, isLoading, user, token, login, loginWithGoogle, logout, error, clearError }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
