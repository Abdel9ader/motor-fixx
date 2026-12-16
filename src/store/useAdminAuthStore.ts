import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || '1012@f35';

interface AdminAuthState {
  authenticated: boolean;
  login: (password: string) => boolean;
  logout: () => void;
}

export const useAdminAuthStore = create<AdminAuthState>()(
  persist(
    (set) => ({
      authenticated: false,
      login: (password) => {
        const ok = password === ADMIN_PASSWORD;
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
