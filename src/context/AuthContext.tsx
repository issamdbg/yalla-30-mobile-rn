import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface LocalUser {
  id: string;
  name: string;
  email: string;
  password: string;
  createdAt: string;
}

interface AuthResult {
  ok: boolean;
  error?: 'invalidEmail' | 'passwordShort' | 'passwordMismatch' | 'emailInUse' | 'invalidCredentials' | 'resetError';
}

interface AuthContextValue {
  hydrated: boolean;
  currentUser: LocalUser | null;
  users: LocalUser[];
  signUp: (name: string, email: string, password: string, confirmPassword: string) => AuthResult;
  signIn: (email: string, password: string) => AuthResult;
  resetPassword: (email: string, newPassword: string) => AuthResult;
  signOut: () => void;
}

const USERS_KEY = 'yalla30_users';
const CURRENT_KEY = 'yalla30_user';
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [users, setUsers] = useState<LocalUser[]>([]);
  const [currentUser, setCurrentUser] = useState<LocalUser | null>(null);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.multiGet([USERS_KEY, CURRENT_KEY])
      .then((entries) => {
        if (!mounted) return;
        const map = Object.fromEntries(entries);
        try {
          const storedUsers: LocalUser[] = map[USERS_KEY] ? JSON.parse(map[USERS_KEY] as string) : [];
          setUsers(Array.isArray(storedUsers) ? storedUsers : []);
        } catch {
          setUsers([]);
        }
        try {
          const storedUser = map[CURRENT_KEY] ? JSON.parse(map[CURRENT_KEY] as string) : null;
          setCurrentUser(storedUser);
        } catch {
          setCurrentUser(null);
        }
        setHydrated(true);
      })
      .catch(() => mounted && setHydrated(true));
    return () => {
      mounted = false;
    };
  }, []);

  const persistUsers = useCallback((next: LocalUser[]) => {
    setUsers(next);
    AsyncStorage.setItem(USERS_KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  const persistCurrent = useCallback((user: LocalUser | null) => {
    setCurrentUser(user);
    if (user) {
      AsyncStorage.setItem(CURRENT_KEY, JSON.stringify(user)).catch(() => {});
    } else {
      AsyncStorage.removeItem(CURRENT_KEY).catch(() => {});
    }
  }, []);

  const signUp = useCallback<AuthContextValue['signUp']>(
    (name, email, password, confirmPassword) => {
      const cleanEmail = email.trim().toLowerCase();
      if (!EMAIL_RE.test(cleanEmail)) return { ok: false, error: 'invalidEmail' };
      if (password.length < 6) return { ok: false, error: 'passwordShort' };
      if (password !== confirmPassword) return { ok: false, error: 'passwordMismatch' };
      if (users.some((u) => u.email === cleanEmail)) return { ok: false, error: 'emailInUse' };
      const newUser: LocalUser = {
        id: `user-${Date.now()}`,
        name: name.trim() || cleanEmail.split('@')[0],
        email: cleanEmail,
        password,
        createdAt: new Date().toISOString(),
      };
      const next = [...users, newUser];
      persistUsers(next);
      persistCurrent(newUser);
      return { ok: true };
    },
    [users, persistUsers, persistCurrent]
  );

  const signIn = useCallback<AuthContextValue['signIn']>(
    (email, password) => {
      const cleanEmail = email.trim().toLowerCase();
      const found = users.find((u) => u.email === cleanEmail && u.password === password);
      if (!found) return { ok: false, error: 'invalidCredentials' };
      persistCurrent(found);
      return { ok: true };
    },
    [users, persistCurrent]
  );

  const resetPassword = useCallback<AuthContextValue['resetPassword']>(
    (email, newPassword) => {
      const cleanEmail = email.trim().toLowerCase();
      const idx = users.findIndex((u) => u.email === cleanEmail);
      if (idx === -1) return { ok: false, error: 'resetError' };
      if (newPassword.length < 6) return { ok: false, error: 'passwordShort' };
      const next = users.map((u, i) => (i === idx ? { ...u, password: newPassword } : u));
      persistUsers(next);
      if (currentUser && currentUser.email === cleanEmail) {
        persistCurrent({ ...currentUser, password: newPassword });
      }
      return { ok: true };
    },
    [users, currentUser, persistUsers, persistCurrent]
  );

  const signOut = useCallback(() => persistCurrent(null), [persistCurrent]);

  const value = useMemo(
    () => ({ hydrated, currentUser, users, signUp, signIn, resetPassword, signOut }),
    [hydrated, currentUser, users, signUp, signIn, resetPassword, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
