import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Profile, Comic, ReadingListEntry, Rating } from "./types";

interface AuthState {
  user: { id: string; email: string | null } | null;
  profile: Profile | null;
  setUser: (user: { id: string; email: string | null } | null) => void;
  setProfile: (profile: Profile | null) => void;
  signOut: () => void;
}

interface UIState {
  searchOpen: boolean;
  ratingModalOpen: boolean;
  ratingModalComic: Comic | null;
  mobileMenuOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  openRatingModal: (comic: Comic) => void;
  closeRatingModal: () => void;
  setMobileMenuOpen: (open: boolean) => void;
}

interface ReadingListState {
  entries: ReadingListEntry[];
  setEntries: (entries: ReadingListEntry[]) => void;
  addEntry: (entry: ReadingListEntry) => void;
  updateEntry: (comicId: string, status: ReadingListEntry["status"]) => void;
  removeEntry: (comicId: string) => void;
  getEntryForComic: (comicId: string) => ReadingListEntry | undefined;
}

interface RatingsState {
  ratings: Record<string, Rating>;
  setRating: (comicId: string, rating: Rating) => void;
  getRating: (comicId: string) => Rating | undefined;
}

type AppStore = AuthState & UIState & ReadingListState & RatingsState;

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      // Auth
      user: null,
      profile: null,
      setUser: (user) => set({ user }),
      setProfile: (profile) => set({ profile }),
      signOut: () => set({ user: null, profile: null, entries: [], ratings: {} }),

      // UI
      searchOpen: false,
      ratingModalOpen: false,
      ratingModalComic: null,
      mobileMenuOpen: false,
      setSearchOpen: (open) => set({ searchOpen: open }),
      openRatingModal: (comic) => set({ ratingModalOpen: true, ratingModalComic: comic }),
      closeRatingModal: () => set({ ratingModalOpen: false, ratingModalComic: null }),
      setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),

      // Reading list
      entries: [],
      setEntries: (entries) => set({ entries }),
      addEntry: (entry) =>
        set((state) => ({
          entries: [
            ...state.entries.filter((e) => e.comic_id !== entry.comic_id),
            entry,
          ],
        })),
      updateEntry: (comicId, status) =>
        set((state) => ({
          entries: state.entries.map((e) =>
            e.comic_id === comicId ? { ...e, status } : e
          ),
        })),
      removeEntry: (comicId) =>
        set((state) => ({
          entries: state.entries.filter((e) => e.comic_id !== comicId),
        })),
      getEntryForComic: (comicId) =>
        get().entries.find((e) => e.comic_id === comicId),

      // Ratings
      ratings: {},
      setRating: (comicId, rating) =>
        set((state) => ({
          ratings: { ...state.ratings, [comicId]: rating },
        })),
      getRating: (comicId) => get().ratings[comicId],
    }),
    {
      name: "panelpass-store",
      partialize: (state) => ({
        user: state.user,
        profile: state.profile,
      }),
    }
  )
);
