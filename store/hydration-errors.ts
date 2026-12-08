import { create } from "zustand";

type HydrationFailure = "corrupt" | "unavailable" | null;

type HydrationErrors = {
  language: HydrationFailure;
  progress: HydrationFailure;
  setError: (store: "language" | "progress", error: unknown) => void;
};

// Kept outside the persisted stores so a failed read cannot hide its own error.
export const useHydrationErrors = create<HydrationErrors>((set) => ({
  language: null,
  progress: null,
  setError: (store, error) => set({
    [store]: error instanceof SyntaxError ? "corrupt" : error ? "unavailable" : null,
  }),
}));
