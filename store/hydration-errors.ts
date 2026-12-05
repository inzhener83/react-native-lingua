import { create } from "zustand";

type HydrationErrors = {
  language: boolean;
  progress: boolean;
  setError: (store: "language" | "progress", failed: boolean) => void;
};

// Kept outside the persisted stores so a failed read cannot hide its own error.
export const useHydrationErrors = create<HydrationErrors>((set) => ({
  language: false,
  progress: false,
  setError: (store, failed) => set({ [store]: failed }),
}));
