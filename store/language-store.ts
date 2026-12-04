import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { LanguageCode } from "../types/learning";

type LanguageState = {
  selectedByUser: Record<string, LanguageCode>;
  selectLanguage: (userId: string, code: LanguageCode) => void;
  resetSelections: () => void;
};

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      selectedByUser: {},
      selectLanguage: (userId, code) =>
        set((state) => ({
          selectedByUser: { ...state.selectedByUser, [userId]: code },
        })),
      resetSelections: () => set({ selectedByUser: {} }),
    }),
    {
      name: "lingua-selected-languages",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ selectedByUser: state.selectedByUser }),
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
