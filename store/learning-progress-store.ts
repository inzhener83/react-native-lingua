import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useHydrationErrors } from "./hydration-errors";
import { createMutationQueue, createTrackedStorage } from "./tracked-storage";

export const XP_PER_LESSON = 10;
export const DAILY_XP_GOAL = 20;

type CompletedLessons = Record<string, string>;

type LearningProgressState = {
  completedByUser: Record<string, CompletedLessons>;
  activeLessonByUser: Record<string, string>;
  startLesson: (userId: string, lessonId: string) => Promise<void>;
  completeLesson: (userId: string, lessonId: string) => Promise<void>;
};

const progressStorage = createTrackedStorage<
  Pick<LearningProgressState, "completedByUser" | "activeLessonByUser">
>();
const enqueueProgressMutation = createMutationQueue();
const pendingCompletions = new Map<string, Promise<void>>();

export const useLearningProgressStore = create<LearningProgressState>()(
  persist(
    (set, get) => ({
      completedByUser: {},
      activeLessonByUser: {},
      startLesson: (userId, lessonId) => enqueueProgressMutation(async () => {
        if (get().completedByUser[userId]?.[lessonId] || get().activeLessonByUser[userId] === lessonId) return;
        const previous = get().activeLessonByUser;
        set((state) => ({
          activeLessonByUser: { ...state.activeLessonByUser, [userId]: lessonId },
        }));
        try {
          await progressStorage.waitForWrite();
        } catch (error) {
          set({ activeLessonByUser: previous });
          throw error;
        }
      }),
      completeLesson: (userId, lessonId) => {
        const key = JSON.stringify([userId, lessonId]);
        const pending = pendingCompletions.get(key);
        if (pending) return pending;
        if (get().completedByUser[userId]?.[lessonId]) return Promise.resolve();

        const operation = enqueueProgressMutation(async () => {
          if (get().completedByUser[userId]?.[lessonId]) return;
          const previous = get();
          set((state) => {
            const activeLessonByUser = { ...state.activeLessonByUser };
            if (activeLessonByUser[userId] === lessonId) delete activeLessonByUser[userId];

            // Keep the first completion timestamp so reopening a lesson cannot award XP twice.
            return {
              completedByUser: {
                ...state.completedByUser,
                [userId]: {
                  ...state.completedByUser[userId],
                  [lessonId]: state.completedByUser[userId]?.[lessonId] ?? new Date().toISOString(),
                },
              },
              activeLessonByUser,
            };
          });
          try {
            await progressStorage.waitForWrite();
          } catch (error) {
            set({
              completedByUser: previous.completedByUser,
              activeLessonByUser: previous.activeLessonByUser,
            });
            throw error;
          }
        });
        pendingCompletions.set(key, operation);
        void operation.then(
          () => pendingCompletions.delete(key),
          () => pendingCompletions.delete(key),
        );
        return operation;
      },
    }),
    {
      name: "lingua-learning-progress",
      storage: progressStorage.storage,
      partialize: (state) => ({
        completedByUser: state.completedByUser,
        activeLessonByUser: state.activeLessonByUser,
      }),
      onRehydrateStorage: () => (_state, error) => {
        useHydrationErrors.getState().setError("progress", Boolean(error));
      },
    },
  ),
);

export function useLearningProgressHydrated() {
  const [hydrated, setHydrated] = useState(() => useLearningProgressStore.persist.hasHydrated());

  useEffect(() => {
    const unsubscribe = useLearningProgressStore.persist.onFinishHydration(() => setHydrated(true));
    setHydrated(useLearningProgressStore.persist.hasHydrated());
    return unsubscribe;
  }, []);

  return hydrated;
}
