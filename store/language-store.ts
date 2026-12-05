import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { LanguageCode } from "../types/learning";
import { useHydrationErrors } from "./hydration-errors";
import { createMutationQueue, createTrackedStorage } from "./tracked-storage";

type LanguageState = {
  selectedByUser: Record<string, LanguageCode>;
  selectLanguage: (userId: string, code: LanguageCode) => Promise<void>;
  resetSelections: () => Promise<void>;
};

const languageStorage = createTrackedStorage<Pick<LanguageState, "selectedByUser">>();
const enqueueLanguageMutation = createMutationQueue();

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set, get) => ({
      selectedByUser: {},
      selectLanguage: (userId, code) => enqueueLanguageMutation(async () => {
        const previous = get().selectedByUser;
        set((state) => ({
          selectedByUser: { ...state.selectedByUser, [userId]: code },
        }));
        try {
          await languageStorage.waitForWrite();
        } catch (error) {
          set({ selectedByUser: previous });
          throw error;
        }
      }),
      resetSelections: () => enqueueLanguageMutation(async () => {
        const previous = get().selectedByUser;
        set({ selectedByUser: {} });
        try {
          await languageStorage.waitForWrite();
        } catch (error) {
          set({ selectedByUser: previous });
          throw error;
        }
      }),
    }),
    {
      name: "lingua-selected-languages",
      storage: languageStorage.storage,
      partialize: (state) => ({ selectedByUser: state.selectedByUser }),
      onRehydrateStorage: () => (_state, error) => {
        useHydrationErrors.getState().setError("language", Boolean(error));
      },
    },
  ),
);

// AsyncStorage hydrates after the first render. Wait before deciding which route to show.
export function useLanguageStoreHydrated() {
  const [hydrated, setHydrated] = useState(() => useLanguageStore.persist.hasHydrated());

  useEffect(() => {
    const unsubscribe = useLanguageStore.persist.onFinishHydration(() => setHydrated(true));
    setHydrated(useLanguageStore.persist.hasHydrated());
    return unsubscribe;
  }, []);

  return hydrated;
}
