export type LanguageCode = "es" | "fr" | "ja" | "ko" | "de" | "zh";

export type SupportedLanguage = {
  readonly code: LanguageCode;
  readonly name: string;
  readonly nativeName: string;
  readonly greeting: string;
  readonly flagEmoji: string;
  readonly speechLocale: string;
  readonly learnerCountMillions: number;
};

export type LearningUnit = {
  readonly id: string;
  readonly languageCode: LanguageCode;
  readonly title: string;
  readonly description: string;
  readonly order: number;
};

export type LessonGoal = {
  readonly id: string;
  readonly description: string;
};

export type VocabularyItem = {
  readonly word: string;
  readonly translation: string;
  readonly pronunciation?: string;
};

export type Phrase = {
  readonly text: string;
  readonly translation: string;
  readonly pronunciation?: string;
};

export type LessonActivity =
  | {
      readonly id: string;
      readonly kind: "multiple-choice";
      readonly prompt: string;
      readonly options: readonly string[];
      readonly correctOptionIndex: number;
    }
  | {
      readonly id: string;
      readonly kind: "translation";
      readonly prompt: string;
      readonly acceptedAnswers: readonly string[];
    }
  | {
      readonly id: string;
      readonly kind: "listen-and-repeat";
      readonly prompt: string;
      readonly phrase: string;
    };

export type AITeacherPrompt = {
  readonly instructions: string;
  readonly openingLine: string;
};

export type LearningLesson = {
  readonly id: string;
  readonly unitId: string;
  readonly title: string;
  readonly description: string;
  readonly order: number;
  readonly estimatedMinutes: number;
  readonly goals: readonly LessonGoal[];
  readonly vocabulary: readonly VocabularyItem[];
  readonly phrases: readonly Phrase[];
  readonly activities: readonly LessonActivity[];
  readonly aiTeacherPrompt: AITeacherPrompt;
};
