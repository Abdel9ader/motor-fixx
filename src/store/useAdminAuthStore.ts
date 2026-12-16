import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD;

/** False when no password is configured; the admin area then refuses all logins. */
export const isAdminConfigured = Boolean(ADMIN_PASSWORD);

interface AdminAuthState {
  authenticated: boolean;
  login: (password: string) => boolean;
  logout: () => void;
}

/**
 * NOTE: this is a client-side gate only. The password is compiled into the bundle,
 * so it keeps casual visitors out but is NOT real security. Use a backend for that.
 */
export const useAdminAuthStore = create<AdminAuthState>()(
  persist(
    (set) => ({
      authenticated: false,
      login: (password) => {
        const ok = isAdminConfigured && password === ADMIN_PASSWORD;
        set({ authenticated: ok });
        return ok;
      },
      logout: () => set({ authenticated: false }),
    }),
    {
      name: 'motorfix-admin-session',
      storage: createJSONStorage(() => sessionStorage),
    },
  ),
);
