import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { DEMO_PROFILES } from '@/data/demoData';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { dataService } from '@/services/dataService';
import type { Profile, UserRole } from '@/types';

const DEMO_SESSION_KEY = 'ecoguard_demo_v1_session';

interface AuthContextValue {
  user: Profile | null;
  loading: boolean;
  isDemoMode: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (params: {
    email: string;
    password: string;
    fullName: string;
    role: 'citizen' | 'volunteer';
    nssUnit?: string;
  }) => Promise<{ requiresEmailConfirmation: boolean }>;
  signOut: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  signInAsDemoRole: (role: UserRole) => void;
  updateProfile: (updates: {
    full_name: string;
    nss_unit?: string;
    phone?: string;
    ward_or_area?: string;
  }) => Promise<Profile>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const isDemoMode = !isSupabaseConfigured || supabase === null;

  const loadSupabaseProfile = useCallback(async (userId: string, email?: string) => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (!error && data) {
      setUser(data as Profile);
    } else if (email) {
      setUser({
        id: userId,
        full_name: email.split('@')[0],
        email,
        role: 'citizen',
        created_at: new Date().toISOString(),
      });
    }
  }, []);

  useEffect(() => {
    if (isDemoMode) {
      try {
        const stored = localStorage.getItem(DEMO_SESSION_KEY);
        if (stored) {
          setUser(JSON.parse(stored) as Profile);
        }
      } catch {
        localStorage.removeItem(DEMO_SESSION_KEY);
      }
      setLoading(false);
      return;
    }

    let mounted = true;
    supabase!.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      if (data.session?.user) {
        await loadSupabaseProfile(data.session.user.id, data.session.user.email);
      }
      setLoading(false);
    });

    const { data: subscription } = supabase!.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        await loadSupabaseProfile(session.user.id, session.user.email);
      } else {
        setUser(null);
      }
    });

    return () => {
      mounted = false;
      subscription.subscription.unsubscribe();
    };
  }, [isDemoMode, loadSupabaseProfile]);

  const signIn = async (email: string, password: string) => {
    if (!password || password.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }
    if (isDemoMode) {
      const normalized = email.trim().toLowerCase();
      const matched = DEMO_PROFILES.find((p) => p.email.toLowerCase() === normalized);
      if (!matched) {
        throw new Error(
          'Account not found in local session storage. Select Quick Role Access below or register a new account.',
        );
      }
      localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(matched));
      setUser(matched);
      return;
    }

    const { data, error } = await supabase!.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw new Error(error.message);
    if (data.user) {
      await loadSupabaseProfile(data.user.id, data.user.email);
    }
  };

  const signUp = async (params: {
    email: string;
    password: string;
    fullName: string;
    role: 'citizen' | 'volunteer';
    nssUnit?: string;
  }) => {
    if (isDemoMode) {
      const demoUser: Profile = {
        id: `demo-user-${Date.now()}`,
        full_name: params.fullName.trim(),
        email: params.email.trim().toLowerCase(),
        role: params.role,
        nss_unit: params.nssUnit?.trim() || null,
        created_at: new Date().toISOString(),
      };
      localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(demoUser));
      setUser(demoUser);
      return { requiresEmailConfirmation: false };
    }

    const { data, error } = await supabase!.auth.signUp({
      email: params.email.trim(),
      password: params.password,
      options: {
        data: {
          full_name: params.fullName.trim(),
          role: params.role,
          nss_unit: params.nssUnit?.trim() || null,
        },
      },
    });
    if (error) throw new Error(error.message);

    if (data.session && data.user) {
      await loadSupabaseProfile(data.user.id, data.user.email);
      return { requiresEmailConfirmation: false };
    }
    return { requiresEmailConfirmation: true };
  };

  const signOut = async () => {
    if (isDemoMode) {
      localStorage.removeItem(DEMO_SESSION_KEY);
      setUser(null);
      return;
    }
    const { error } = await supabase!.auth.signOut();
    if (error) throw new Error(error.message);
    setUser(null);
  };

  const requestPasswordReset = async (email: string) => {
    if (isDemoMode) {
      throw new Error(
        'Password reset emails require live Supabase Auth credentials. Switch to a live Supabase project to send reset links.',
      );
    }
    const { error } = await supabase!.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/login`,
    });
    if (error) throw new Error(error.message);
  };

  const signInAsDemoRole = (role: UserRole) => {
    if (!isDemoMode) return;
    const target = DEMO_PROFILES.find((p) => p.role === role) ?? DEMO_PROFILES[0];
    localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(target));
    setUser(target);
  };

  const updateProfile = async (updates: {
    full_name: string;
    nss_unit?: string;
    phone?: string;
    ward_or_area?: string;
  }) => {
    if (!user) throw new Error('You must be signed in to update your profile.');
    const updated = await dataService.updateOwnProfile(user.id, updates);
    const merged: Profile = {
      ...user,
      ...updated,
      email: user.email,
      role: user.role,
    };
    setUser(merged);
    if (isDemoMode) {
      localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(merged));
    }
    return merged;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isDemoMode,
        signIn,
        signUp,
        signOut,
        requestPasswordReset,
        signInAsDemoRole,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
