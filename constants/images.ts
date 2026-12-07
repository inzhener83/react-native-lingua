export const images = {
  mascotLogo: require("@/assets/images/moscot-logo.png"),
  mascotWelcome: require("@/assets/images/mascot-welcome.png"),
  mascotAuth: require("@/assets/images/mascot-auth.png"),
  earth: require("@/assets/images/earth.png"),
  treasure: require("@/assets/images/treasure.png"),
  palace: require("@/assets/images/palace.png"),
  lessonCafeReference: require("@/assets/images/lesson-cafe-reference.png"),
  aiTeacherRoom: require("@/assets/images/ai-teacher-room.jpg"),
  aiTeacherPortrait: require("@/assets/images/ai-teacher-portrait.jpg"),
  lessonCoverFor: (lessonId: string) => ({
    uri: `https://picsum.photos/seed/lingua-${encodeURIComponent(lessonId)}/900/560`,
  }),
  streakFire: require("@/assets/images/streak-fire.png"),
  // Source: https://images.unsplash.com/photo-1580489944761-15a19d654956
  teacherPortrait: require("@/assets/images/teacher-portrait.jpg"),
  languageFlags: {
    es: require("@/assets/images/flags/flag-es.png"),
    fr: require("@/assets/images/flags/flag-fr.png"),
    ja: require("@/assets/images/flags/flag-ja.png"),
    ko: require("@/assets/images/flags/flag-ko.png"),
    de: require("@/assets/images/flags/flag-de.png"),
    zh: require("@/assets/images/flags/flag-zh.png"),
  },
} as const;
