import { createContext, useContext, useState, useEffect, useCallback, useRef, type ReactNode } from 'react';
import type { UserMe } from '../types/api';
import { getMe, getMyPhotoBlob, login as loginApi, logout as logoutApi } from '../services/auth.service';
import { setToken, clearToken, getToken } from '../lib/api-client';

interface AuthState {
  user: UserMe | null;
  photoUrl: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthContextValue extends AuthState {
  login: (login_id: string, password: string) => Promise<{ requires_password_change: boolean; role: string }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  refreshPhoto: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    photoUrl: null,
    isAuthenticated: false,
    isLoading: true,
  });
  const photoUrlRef = useRef<string | null>(null);

  const setManagedPhotoUrl = useCallback((nextUrl: string | null) => {
    if (photoUrlRef.current && photoUrlRef.current !== nextUrl) {
      URL.revokeObjectURL(photoUrlRef.current);
    }
    photoUrlRef.current = nextUrl;
    setState((prev) => ({ ...prev, photoUrl: nextUrl }));
  }, []);

  const refreshPhoto = useCallback(async () => {
    try {
      const blob = await getMyPhotoBlob();
      if (blob) {
        const nextUrl = URL.createObjectURL(blob);
        setManagedPhotoUrl(nextUrl);
      } else {
        setManagedPhotoUrl(null);
      }
    } catch {
      setManagedPhotoUrl(null);
    }
  }, [setManagedPhotoUrl]);

  const refreshUser = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setManagedPhotoUrl(null);
      setState({ user: null, photoUrl: null, isAuthenticated: false, isLoading: false });
      return;
    }
    try {
      const user = await getMe();
      setState((prev) => ({ ...prev, user, isAuthenticated: true, isLoading: false }));
      if (user.has_photo) {
        await refreshPhoto();
      } else {
        setManagedPhotoUrl(null);
      }
    } catch {
      clearToken();
      setManagedPhotoUrl(null);
      setState({ user: null, photoUrl: null, isAuthenticated: false, isLoading: false });
    }
  }, [refreshPhoto, setManagedPhotoUrl]);

  useEffect(() => {
    refreshUser();
    return () => {
      if (photoUrlRef.current) {
        URL.revokeObjectURL(photoUrlRef.current);
      }
    };
  }, [refreshUser]);

  const login = useCallback(async (login_id: string, password: string) => {
    const res = await loginApi(login_id, password);
    setToken(res.access_token);

    const user = await getMe();
    setState((prev) => ({ ...prev, user, isAuthenticated: true, isLoading: false }));
    if (user.has_photo) {
      await refreshPhoto();
    } else {
      setManagedPhotoUrl(null);
    }

    return { requires_password_change: res.requires_password_change, role: res.role };
  }, [refreshPhoto, setManagedPhotoUrl]);

  const logout = useCallback(async () => {
    try {
      await logoutApi();
    } catch {
      // Server-side logout is best-effort for stateless JWT
    }
    clearToken();
    setManagedPhotoUrl(null);
    setState({ user: null, photoUrl: null, isAuthenticated: false, isLoading: false });
  }, [setManagedPhotoUrl]);

  return (
    <AuthContext.Provider value={{ ...state, login, logout, refreshUser, refreshPhoto }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
