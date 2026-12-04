import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const XP_PER_LESSON = 10;
export const DAILY_XP_GOAL = 20;

type CompletedLessons = Record<string, string>;

type LearningProgressState = {
  completedByUser: Record<string, CompletedLessons>;
  activeLessonByUser: Record<string, string>;
  startLesson: (userId: string, lessonId: string) => void;
  completeLesson: (userId: string, lessonId: string) => void;
};

export const useLearningProgressStore = create<LearningProgressState>()(
  persist(
    (set) => ({
      completedByUser: {},
      activeLessonByUser: {},
      startLesson: (userId, lessonId) =>
        set((state) => ({
          activeLessonByUser: { ...state.activeLessonByUser, [userId]: lessonId },
        })),
      completeLesson: (userId, lessonId) =>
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
        }),
    }),
    {
      name: "lingua-learning-progress",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        completedByUser: state.completedByUser,
        activeLessonByUser: state.activeLessonByUser,
      }),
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
