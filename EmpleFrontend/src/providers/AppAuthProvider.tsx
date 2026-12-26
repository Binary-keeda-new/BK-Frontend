'use client'

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react'

import { getCurrentUser } from '@/shared/services/auth.service'
import { CurrentUser } from '@/shared/types/auth.types'
import { useSession } from "@descope/nextjs-sdk/client";
import { usePathname } from 'next/navigation'

type AuthContextType = {
  user: CurrentUser | null
  loading: boolean
  isAdmin: boolean
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  isAdmin: false,
  refreshUser: async () => {},
})

export function AppAuthProvider({ children }: { children: React.ReactNode }) {
  const { sessionToken, isSessionLoading } = useSession();
  const pathname = usePathname()
  const isAuthRoute = pathname?.startsWith('/auth') ?? false
  const [user, setUser] = useState<CurrentUser | null>(null)
  const [loading, setLoading] = useState(true)

  const refreshUser = async (authToken?: string | null) => {
    try {
      const tokenToUse =
        authToken ||
        sessionToken ||
        (typeof window !== 'undefined' ? localStorage.getItem('token') : null);

      const currentUser = await getCurrentUser(tokenToUse);
      if (currentUser && currentUser.role) {
        setUser(currentUser);
        if (typeof window !== 'undefined') {
          localStorage.setItem('role', currentUser.role);
          const isSecure = window.location.protocol === 'https:' ? '; Secure' : '';
          document.cookie = `app_role=${currentUser.role}; path=/; max-age=259200; SameSite=Lax${isSecure}`;
        }
      } else {
        setUser(null);
        if (typeof window !== 'undefined') {
          localStorage.removeItem('role');
          document.cookie = 'app_role=; path=/; max-age=0; SameSite=Lax';
        }
      }
    } catch {
      setUser(null);
      if (typeof window !== 'undefined') {
        localStorage.removeItem('role');
        document.cookie = 'app_role=; path=/; max-age=0; SameSite=Lax';
      }
    }
  };

  useEffect(() => {
    if (isSessionLoading) return;

    // Defer /api/v1/users/me while on /auth/* routes (especially /auth/callback)
    // so OAuth /users/sync always creates the MongoDB user, wallet, and +50 bonus
    // BEFORE any protected user/profile request runs.
    if (isAuthRoute) {
      setLoading(false);
      return;
    }

    const token =
      sessionToken ||
      (typeof window !== 'undefined' ? localStorage.getItem('token') : null);

    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    const expiry = localStorage.getItem("sessionExpiry");

    if (expiry && Date.now() > Number(expiry)) {
      localStorage.removeItem("sessionExpiry");
      setUser(null);
      setLoading(false);
      return;
    }

    refreshUser(token).finally(() => setLoading(false));
  }, [sessionToken, isSessionLoading, isAuthRoute]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAdmin: user?.role === 'admin',
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAppAuth = () => useContext(AuthContext)
