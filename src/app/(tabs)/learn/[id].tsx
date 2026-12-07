import { AudioLessonScreen } from "@/components/audio-lesson-screen";
import { useAudioLesson } from "@/hooks/use-audio-lesson";
import { useFocusedOperation } from "@/hooks/use-focused-operation";
import { useStreamLessonCall } from "@/hooks/use-stream-lesson-call";
import { languages } from "../../../../data/languages";
import { lessons } from "../../../../data/lessons";
import { units } from "../../../../data/units";
import { useLanguageStore, useLanguageStoreHydrated } from "../../../../store/language-store";
import {
  useLearningProgressHydrated,
  useLearningProgressStore,
} from "../../../../store/learning-progress-store";
import { Link, router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth0 } from "react-native-auth0";

export default function AudioLessonRoute() {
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
  const [saving, setSaving] = useState(false);
  const [startError, setStartError] = useState(false);
  const [completionError, setCompletionError] = useState(false);
  const focusedOperation = useFocusedOperation();
  const audio = useAudioLesson();
  const streamCall = useStreamLessonCall(audio.stopAll);

  const lesson = lessons.find((item) => item.id === id);
  const unit = units.find((item) => item.id === lesson?.unitId);
  const language = languages.find((item) => item.code === unit?.languageCode);
  const validLesson = Boolean(lesson && unit && language && unit.languageCode === selectedCode);
  const completed = Boolean(user && lesson && completedByUser[user.sub]?.[lesson.id]);

  useEffect(() => {
    if (!progressHydrated || !languageHydrated || !user || !lesson || !validLesson || completed) return;
    let active = true;
    void startLesson(user.sub, lesson.id).then(
      () => { if (active) setStartError(false); },
      () => { if (active) setStartError(true); },
    );
    return () => { active = false; };
  }, [completed, languageHydrated, lesson, progressHydrated, startLesson, user, validLesson]);

  async function finishLesson() {
    if (!user || !lesson || saving) return;
    const operation = focusedOperation.capture();
    setSaving(true);
    setCompletionError(false);
    try {
      await completeLesson(user.sub, lesson.id);
      await audio.stopAll();
      if (focusedOperation.isCurrent(operation)) router.replace("/learn");
    } catch {
      if (focusedOperation.isCurrent(operation)) setCompletionError(true);
    } finally {
      if (focusedOperation.isCurrent(operation)) setSaving(false);
    }
  }

  if (isLoading || !languageHydrated || !progressHydrated) return null;

  if (!user || !lesson || !unit || !language || !validLesson) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
        <View className="flex-1 items-center justify-center px-6">
          <Text className="font-poppins-semibold text-[22px] text-lingua-text">Lesson unavailable</Text>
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
    <AudioLessonScreen
      key={lesson.id}
      lesson={lesson}
      language={language}
      completed={completed}
      savingCompletion={saving}
      startError={startError}
      completionError={completionError}
      audioError={audio.error}
      recording={audio.recording}
      hasRecording={audio.hasRecording}
      recordingReady={audio.recordingReady}
      audioBusy={audio.busy}
      userLabel={user.name || user.email || "Signed-in learner"}
      streamCall={streamCall}
      onBack={() => router.replace("/learn")}
      onSpeak={(text, locale) => { void audio.speak(text, locale); }}
      onToggleRecording={() => { void audio.toggleRecording(); }}
      onReplayRecording={() => { void audio.replayRecording(); }}
      onStopAudio={() => { void audio.stopAll(); }}
      onComplete={() => { void finishLesson(); }}
    />
  );
}
