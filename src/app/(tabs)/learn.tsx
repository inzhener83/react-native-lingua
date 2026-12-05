import { LessonsScreen } from "@/components/lessons-screen";
import { lessons } from "../../../data/lessons";
import { units } from "../../../data/units";
import { useLanguageStore } from "../../../store/language-store";
import {
  useLearningProgressHydrated,
  useLearningProgressStore,
} from "../../../store/learning-progress-store";
import { router } from "expo-router";
import { useAuth0 } from "react-native-auth0";

export default function LearnScreen() {
  const { user } = useAuth0();
  const selectedCode = useLanguageStore((state) =>
    user ? state.selectedByUser[user.sub] ?? null : null,
  );
  const completedByUser = useLearningProgressStore((state) => state.completedByUser);
  const activeLessonByUser = useLearningProgressStore((state) => state.activeLessonByUser);
  const startLesson = useLearningProgressStore((state) => state.startLesson);
  const progressHydrated = useLearningProgressHydrated();

  if (!user || !selectedCode || !progressHydrated) return null;

  const unit = units
    .filter((item) => item.languageCode === selectedCode)
    .sort((a, b) => a.order - b.order)[0];
  if (!unit) return null;

  const unitLessons = lessons
    .filter((lesson) => lesson.unitId === unit.id)
    .sort((a, b) => a.order - b.order);
  const completed = completedByUser[user.sub] ?? {};
  const completedIds = new Set(unitLessons.filter((lesson) => completed[lesson.id]).map((lesson) => lesson.id));
  const savedActiveId = activeLessonByUser[user.sub];
  const activeLessonId =
    unitLessons.find((lesson) => lesson.id === savedActiveId && !completed[lesson.id])?.id ??
    unitLessons.find((lesson) => !completed[lesson.id])?.id ??
    null;

  return (
    <LessonsScreen
      unit={unit}
      lessons={unitLessons}
      completedIds={completedIds}
      activeLessonId={activeLessonId}
      onOpenLesson={(lesson) => {
        if (!completed[lesson.id]) void startLesson(user.sub, lesson.id);
        router.push({ pathname: "/lesson/[id]", params: { id: lesson.id } });
      }}
    />
  );
}
