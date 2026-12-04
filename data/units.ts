import type { LearningUnit } from "../types/learning";

export const units = [
  {
    id: "es-first-conversations",
    languageCode: "es",
    title: "First Conversations",
    description: "Greet someone and introduce yourself in Spanish.",
    order: 1,
  },
  {
    id: "fr-first-conversations",
    languageCode: "fr",
    title: "First Conversations",
    description: "Say hello and ask how someone is in French.",
    order: 1,
  },
  {
    id: "ja-first-conversations",
    languageCode: "ja",
    title: "First Conversations",
    description: "Learn simple Japanese greetings.",
    order: 1,
  },
  {
    id: "ko-first-conversations",
    languageCode: "ko",
    title: "First Conversations",
    description: "Greet someone politely in Korean.",
    order: 1,
  },
  {
    id: "de-first-conversations",
    languageCode: "de",
    title: "First Conversations",
    description: "Start a friendly conversation in German.",
    order: 1,
  },
  {
    id: "zh-first-conversations",
    languageCode: "zh",
    title: "First Conversations",
    description: "Practice simple Mandarin greetings and tones.",
    order: 1,
  },
] as const satisfies readonly LearningUnit[];

export type UnitId = (typeof units)[number]["id"];
