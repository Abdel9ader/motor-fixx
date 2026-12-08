import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { FavoriteItem } from '@/types';

interface FavoritesState {
  items: FavoriteItem[];
  toggleFavorite: (id: number, kind: FavoriteItem['kind']) => boolean;
  removeFavorite: (id: number, kind: FavoriteItem['kind']) => void;
  clearFavorites: () => void;
  isFavorite: (id: number, kind: FavoriteItem['kind']) => boolean;
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      items: [],

      toggleFavorite: (id, kind) => {
        const exists = get().items.some((i) => i.id === id && i.kind === kind);
        if (exists) {
          set({
            items: get().items.filter((i) => !(i.id === id && i.kind === kind)),
          });
          return false;
        }
        set({ items: [...get().items, { id, kind }] });
        return true;
      },

      removeFavorite: (id, kind) => {
        set({
          items: get().items.filter((i) => !(i.id === id && i.kind === kind)),
        });
      },

      clearFavorites: () => {
        set({ items: [] });
      },

      isFavorite: (id, kind) => {
        return get().items.some((i) => i.id === id && i.kind === kind);
      },
    }),
    {
      name: 'motorfix-favorites-v2',
    },
  ),
);
