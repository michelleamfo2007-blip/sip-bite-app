import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { fetchMyProfileRole, upsertProfileNames } from "@/lib/profile";
import { supabase } from "@/lib/supabaseClient";

export type User = {
  name: string;
  email: string;
  role?: string;
};

type AuthContextType = {
  user: User | null;
  /** False briefly while Supabase session and profile role are loading. */
  profileLoaded: boolean;
  login: (email: string, password: string) => Promise<void> | void;
  register: (name: string, email: string, password: string) => Promise<void> | void;
  resetPassword: (email: string) => Promise<void> | void;
  sendWelcomeEmail: (name: string, email: string) => Promise<void> | void;
  logout: () => Promise<void> | void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = "auth:user";
const SITE_URL = "https://www.sipandbite.site";

async function sendWelcome(name: string, email: string) {
  await fetch("/api/send-welcome-email", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, to: email }),
  });
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profileLoaded, setProfileLoaded] = useState(!supabase);

  useEffect(() => {
    if (supabase) {
      const hydrateUser = async (sUser: { id: string; email: string; user_metadata?: Record<string, unknown> }) => {
        setProfileLoaded(false);
        const name =
          (sUser.user_metadata?.name as string | undefined) ||
          (sUser.user_metadata?.full_name as string | undefined) ||
          sUser.email.split("@")[0];
        await upsertProfileNames(sUser.id, name, sUser.email);
        const role = await fetchMyProfileRole(sUser.id);
        setUser({ name, email: sUser.email, role });
        setProfileLoaded(true);
      };

      (async () => {
        try {
          const { data } = await supabase.auth.getUser();
          const sUser = data.user;
          if (sUser?.email) {
            await hydrateUser({ id: sUser.id, email: sUser.email, user_metadata: sUser.user_metadata });
          }
        } finally {
          setProfileLoaded(true);
        }
      })();

      const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
        const sUser = session?.user;
        if (!sUser?.email) {
          setUser(null);
          setProfileLoaded(true);
          return;
        }
        setTimeout(() => {
          void hydrateUser({ id: sUser.id, email: sUser.email, user_metadata: sUser.user_metadata });
        }, 0);
      });

      return () => {
        sub.subscription.unsubscribe();
      };
    }

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setUser(JSON.parse(raw));
    } catch {}
    setProfileLoaded(true);
  }, []);

  useEffect(() => {
    if (!supabase) {
      try {
        if (user) localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
        else localStorage.removeItem(STORAGE_KEY);
      } catch {}
    }
  }, [user]);

  const login = async (email: string, password: string) => {
    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      const sUser = data.user;
      if (sUser?.email) {
        const name =
          (sUser.user_metadata?.name as string | undefined) ||
          (sUser.user_metadata?.full_name as string | undefined) ||
          sUser.email.split("@")[0];
        await upsertProfileNames(sUser.id, name, sUser.email);
        const role = await fetchMyProfileRole(sUser.id);
        setUser({ name, email: sUser.email, role });
      }
      return;
    }
    const nameFromEmail = email.split("@")[0];
    setUser({ name: nameFromEmail, email, role: "customer" });
  };

  const register = async (name: string, email: string, password: string) => {
    if (supabase) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { name },
          emailRedirectTo: SITE_URL,
        },
      });
      if (error) throw error;
      if (data.user?.email && data.session) {
        setUser({ name, email: data.user.email });
      }
      void sendWelcome(name, email).catch(() => {});
      return;
    }
    setUser({ name, email, role: "customer" });
  };

  const resetPassword = async (email: string) => {
    if (!supabase) return;
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${SITE_URL}/reset-password`,
    });
    if (error) throw error;
  };

  const sendWelcomeEmail = async (name: string, email: string) => {
    try {
      await sendWelcome(name, email);
    } catch {}
  };

  const logout = async () => {
    if (supabase) await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, profileLoaded, login, register, resetPassword, sendWelcomeEmail, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}