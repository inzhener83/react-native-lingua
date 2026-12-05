import { languages } from "../../data/languages";
import { lessons } from "../../data/lessons";
import { units } from "../../data/units";
import { DAILY_XP_GOAL, XP_PER_LESSON } from "../../store/learning-progress-store";
import type { LanguageCode } from "../../types/learning";

function localDayKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

function currentStreak(completedAt: readonly string[], today: Date) {
  const completedDays = new Set(completedAt.map((date) => localDayKey(new Date(date))));
  const day = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  // A streak stays active until the end of today if the learner practiced yesterday.
  if (!completedDays.has(localDayKey(day))) day.setDate(day.getDate() - 1);

  let streak = 0;
  while (completedDays.has(localDayKey(day))) {
    streak += 1;
    day.setDate(day.getDate() - 1);
  }
  return streak;
}

export function getHomeLearningOverview(
  languageCode: LanguageCode,
  completedLessons: Readonly<Record<string, string>>,
  today = new Date(),
) {
  const language = languages.find((item) => item.code === languageCode)!;
  const languageUnits = units
    .filter((unit) => unit.languageCode === languageCode)
    .sort((a, b) => a.order - b.order);
  const languageLessons = languageUnits.flatMap((unit) =>
    lessons.filter((lesson) => lesson.unitId === unit.id).sort((a, b) => a.order - b.order),
  );
  const currentLesson = languageLessons.find((lesson) => !completedLessons[lesson.id]) ?? null;
  const currentUnit = languageUnits.find((unit) => unit.id === currentLesson?.unitId) ?? null;
  const completedAt = Object.values(completedLessons);
  const todayKey = localDayKey(today);
  const dailyXp = completedAt.filter((date) => localDayKey(new Date(date)) === todayKey).length * XP_PER_LESSON;
  const completedLessonToday = languageLessons.find(
    (lesson) => completedLessons[lesson.id] && localDayKey(new Date(completedLessons[lesson.id])) === todayKey,
  );

  return {
    language,
    currentLesson,
    currentUnit,
    dailyXp,
    dailyGoal: DAILY_XP_GOAL,
    streak: currentStreak(completedAt, today),
    planLesson: completedLessonToday ?? currentLesson,
    lessonDoneToday: Boolean(completedLessonToday),
  };
}
