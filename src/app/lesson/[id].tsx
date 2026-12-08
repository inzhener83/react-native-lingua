import { LessonArtwork } from "@/components/lesson-artwork";
import { useFocusedOperation } from "@/hooks/use-focused-operation";
import { lessons } from "../../../data/lessons";
import { units } from "../../../data/units";
import { useLanguageStore, useLanguageStoreHydrated } from "../../../store/language-store";
import {
  useLearningProgressHydrated,
  useLearningProgressStore,
} from "../../../store/learning-progress-store";
import { Link, router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SymbolView } from "expo-symbols";
import { useCallback, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth0 } from "react-native-auth0";

export default function LessonDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { isLoading, user } = useAuth0();
  const languageHydrated = useLanguageStoreHydrated();
  const progressHydrated = useLearningProgressHydrated();
  const selectedCode = useLanguageStore((state) =>
    user ? state.selectedByUser[user.sub] ?? null : null,
  );
  const completedByUser = useLearningProgressStore((state) => state.completedByUser);
  const startLesson = useLearningProgressStore((state) => state.startLesson);
  const completeLesson = useLearningProgressStore((state) => state.completeLesson);
  const lesson = lessons.find((item) => item.id === id);
  const unit = units.find((item) => item.id === lesson?.unitId);
  const isSelectedLanguageLesson = Boolean(unit && unit.languageCode === selectedCode);
  const isCompleted = Boolean(user && lesson && completedByUser[user.sub]?.[lesson.id]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [startError, setStartError] = useState(false);
  const focusedOperation = useFocusedOperation();

  async function finishLesson() {
    if (!user || !lesson) return;
    const operation = focusedOperation.capture();
    setSaving(true);
    setSaveError(false);
    try {
      await completeLesson(user.sub, lesson.id);
    } catch {
      if (focusedOperation.isCurrent(operation)) setSaveError(true);
      return;
    } finally {
      setSaving(false);
    }
    if (focusedOperation.isCurrent(operation)) router.replace("/learn");
  }

  useFocusEffect(useCallback(() => {
    if (progressHydrated && languageHydrated && user && lesson && isSelectedLanguageLesson && !isCompleted) {
      let active = true;
      void startLesson(user.sub, lesson.id).then(
        () => { if (active) setStartError(false); },
        () => { if (active) setStartError(true); },
      );
      return () => { active = false; };
    }
  }, [isCompleted, isSelectedLanguageLesson, languageHydrated, lesson, progressHydrated, startLesson, user]));

  if (isLoading || !languageHydrated || !progressHydrated) return null;

  if (!user || !lesson || !unit || !isSelectedLanguageLesson) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
        <View className="flex-1 items-center justify-center px-6">
          <Text className="font-poppins-semibold text-[22px] text-lingua-text">
            Lesson unavailable
          </Text>
          <Link href="/learn" asChild>
            <Pressable className="mt-5 min-h-[48px] justify-center rounded-[14px] bg-lingua-deep-purple px-6">
              <Text className="font-poppins-medium text-white">Back to Lessons</Text>
            </Pressable>
          </Link>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFFFFF" }} edges={["top", "left", "right", "bottom"]}>
      <StatusBar style="dark" />
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 34 }}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
      >
        <View className="h-[68px] flex-row items-center px-[20px]">
          <Link href="/learn" asChild>
            <Pressable
              accessibilityLabel="Back to Lessons"
              accessibilityRole="button"
              className="h-[48px] w-[42px] justify-center active:opacity-70"
            >
              <SymbolView
                name={{ ios: "chevron.left", android: "arrow_back", web: "arrow_back" }}
                size={26}
                tintColor="#0D1328"
              />
            </Pressable>
          </Link>
          <Text className="ml-[8px] font-poppins-medium text-[14px] text-[#62708F]">
            Unit {unit.order} • Lesson {lesson.order}
          </Text>
        </View>

        <LessonArtwork height={220} lessonId={lesson.id} />

        <View className="px-[22px] pt-[24px]">
          <Text className="font-poppins-semibold text-[27px] leading-[37px] text-lingua-text">
            {lesson.title}
          </Text>
          <Text className="mt-[4px] font-poppins text-[14px] leading-[22px] text-[#687694]">
            {lesson.description}
          </Text>
          {startError && !isCompleted ? (
            <Text accessibilityRole="alert" className="mt-[12px] font-poppins text-[13px] text-lingua-error">
              Could not save your place in this lesson. You can still finish it.
            </Text>
          ) : null}

          <Text className="mt-[26px] font-poppins-semibold text-[18px] text-lingua-text">
            Today&apos;s goals
          </Text>
          <View className="mt-[10px] gap-[9px]">
            {lesson.goals.map((goal) => (
              <View key={goal.id} className="flex-row items-start">
                <SymbolView
                  name={{ ios: "checkmark.circle", android: "check_circle_outline", web: "check_circle_outline" }}
                  size={20}
                  tintColor="#6C4EF5"
                />
                <Text className="ml-[10px] flex-1 font-poppins text-[13px] leading-[21px] text-[#4E5B79]">
                  {goal.description}
                </Text>
              </View>
            ))}
          </View>

          <Text className="mt-[25px] font-poppins-semibold text-[18px] text-lingua-text">
            Useful words
          </Text>
          <View className="mt-[10px] gap-[8px]">
            {lesson.vocabulary.map((item) => (
              <View
                key={item.word}
                className="flex-row items-center rounded-[14px] border border-[#E8EBF3] bg-white px-[15px] py-[12px]"
              >
                <View className="flex-1">
                  <Text className="font-poppins-medium text-[15px] text-lingua-text">
                    {item.word}
                  </Text>
                  {item.pronunciation ? (
                    <Text className="mt-[2px] font-poppins text-[12px] text-[#7B86A2]">
                      {item.pronunciation}
                    </Text>
                  ) : null}
                </View>
                <Text className="ml-[12px] font-poppins text-[13px] text-[#62708F]">
                  {item.translation}
                </Text>
              </View>
            ))}
          </View>

          {saveError ? (
            <Text accessibilityRole="alert" className="mt-[20px] font-poppins text-[13px] text-lingua-error">
              Could not save lesson progress. Please try again.
            </Text>
          ) : null}
          <Pressable
            accessibilityRole="button"
            className="mt-[28px] min-h-[56px] items-center justify-center rounded-[16px] bg-lingua-deep-purple active:opacity-80"
            disabled={saving}
            onPress={() => void finishLesson()}
          >
            <Text className="font-poppins-semibold text-[16px] text-white">
              {saving ? "Saving..." : isCompleted ? "Back to Lessons" : "Mark lesson complete"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
