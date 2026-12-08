import { StyledImage } from "@/components/styled-image";
import type { useStreamLessonCall } from "@/hooks/use-stream-lesson-call";
import { images } from "../../constants/images";
import type { LearningLesson, SupportedLanguage } from "../../types/learning";
import { Link } from "expo-router";
import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type AudioLessonScreenProps = {
  lesson: LearningLesson;
  language: SupportedLanguage;
  completed: boolean;
  savingCompletion: boolean;
  startError: boolean;
  completionError: boolean;
  audioError: string | null;
  recording: boolean;
  hasRecording: boolean;
  recordingReady: boolean;
  audioBusy: boolean;
  userLabel: string;
  streamCall: ReturnType<typeof useStreamLessonCall>;
  onBack: () => void;
  onSpeak: (text: string, locale: string) => void;
  onToggleRecording: () => void;
  onReplayRecording: () => void;
  onStopAudio: () => void;
  onComplete: () => void;
};

type AudioControlProps = {
  label: string;
  icon: SymbolViewProps["name"];
  onPress: () => void;
  active?: boolean;
  danger?: boolean;
  disabled?: boolean;
};

function AudioControl({ label, icon, onPress, active, danger, disabled }: AudioControlProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, selected: active }}
      aria-pressed={active}
      className="min-w-[67px] items-center"
      disabled={disabled}
      onPress={onPress}
    >
      <View className={`h-[58px] w-[58px] items-center justify-center rounded-full border ${
        danger
          ? "border-[#E83B3D] bg-[#FF383B]"
          : active
            ? "border-[#7658F7] bg-[#7658F7]"
            : "border-[#E5E7EF] bg-white"
      } ${disabled ? "opacity-50" : ""}`}>
        <SymbolView name={icon} size={27} tintColor={danger || active ? "#FFFFFF" : "#0D1328"} />
      </View>
      <Text className="mt-[7px] font-poppins-medium text-[11px] leading-[16px] text-white">
        {label}
      </Text>
    </Pressable>
  );
}

export function AudioLessonScreen({
  lesson,
  language,
  completed,
  savingCompletion,
  startError,
  completionError,
  audioError,
  recording,
  hasRecording,
  recordingReady,
  audioBusy,
  userLabel,
  streamCall,
  onBack,
  onSpeak,
  onToggleRecording,
  onReplayRecording,
  onStopAudio,
  onComplete,
}: AudioLessonScreenProps) {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [subtitlesVisible, setSubtitlesVisible] = useState(true);
  const [ended, setEnded] = useState(false);
  const [visitedPhrases, setVisitedPhrases] = useState<readonly number[]>([0]);
  const phrase = lesson.phrases[phraseIndex];
  const teacherContext = lesson.aiTeacherPrompt.instructions.split(" If video is available")[0];
  const progressLabel = `${phraseIndex + 1}/${lesson.phrases.length}`;
  const callActive = ["loading", "connecting", "joined", "ending"].includes(streamCall.status);
  const statusLabels = {
    idle: recording ? "Listening" : `${language.name} audio lesson`,
    loading: "Preparing audio call…",
    connecting: "Connecting…",
    joined: streamCall.muted ? "Joined · Mic muted" : "Joined · Mic on",
    ending: "Ending audio call…",
    ended: "Audio call ended",
    error: "Audio call unavailable",
  };
  const statusColor = ended || streamCall.status === "ended" ? "bg-[#9CA4B7]"
    : streamCall.status === "error" || recording ? "bg-[#FF4D4F]"
    : callActive && streamCall.status !== "joined" ? "bg-[#F4AD35]"
    : "bg-lingua-green";

  function nextPhrase() {
    const nextIndex = (phraseIndex + 1) % lesson.phrases.length;
    setPhraseIndex(nextIndex);
    setVisitedPhrases((previous) => previous.includes(nextIndex) ? previous : [...previous, nextIndex]);
  }

  function endSession() {
    onStopAudio();
    setEnded(true);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFFFFF" }} edges={["top", "left", "right"]}>
      <StatusBar style="dark" />
      <View className="h-[74px] flex-row items-center px-[16px]">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to Lessons"
          className="h-[48px] w-[46px] items-center justify-center"
          onPress={onBack}
        >
          <SymbolView name={{ ios: "chevron.left", android: "arrow_back", web: "arrow_back" }} size={27} tintColor="#0D1328" />
        </Pressable>
        <View className="ml-[4px] flex-1">
          <Text className="font-poppins-semibold text-[20px] leading-[28px] text-lingua-text">AI Teacher</Text>
          <View className="flex-row items-center gap-[7px]">
            <View className={`h-[9px] w-[9px] rounded-full ${statusColor}`} />
            <Text accessibilityLiveRegion="polite" className="font-poppins text-[13px] leading-[20px] text-[#62708F]">
              {ended ? "Session ended" : statusLabels[streamCall.status]}
            </Text>
          </View>
          <Text className="ml-[16px] font-poppins text-[11px] leading-[16px] text-[#62708F]" numberOfLines={1}>
            {userLabel}
          </Text>
          {streamCall.status === "joined" ? (
            <Text className="ml-[16px] font-poppins text-[11px] leading-[16px] text-[#62708F]">
              {streamCall.teacher ? "AI voice · Audio processed by OpenAI" : "Stream only · AI teacher off"}
            </Text>
          ) : null}
        </View>
        <View className="h-[42px] min-w-[51px] items-center justify-center rounded-full border border-[#E5E8F0] bg-white px-[7px]">
          <Text className="font-poppins-medium text-[13px] text-lingua-text">{progressLabel}</Text>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 22 }}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
      >
        <View className="mx-[10px] overflow-hidden rounded-[26px] bg-[#ADA5A5]">
          <View className="h-[346px] bg-[#D9CABF]">
            <StyledImage source={images.aiTeacherRoom} className="h-full w-full" contentFit="cover" contentPosition="center" />
            <View className="absolute left-[13px] top-[15px] max-w-[218px] rounded-[15px] bg-white/90 px-[12px] py-[8px]">
              <Text className="font-poppins-semibold text-[12px] leading-[18px] text-lingua-text" numberOfLines={2}>
                {language.flagEmoji} {language.name} · {lesson.title}
              </Text>
            </View>
            <View className="absolute right-[14px] top-[15px] h-[140px] w-[106px] overflow-hidden rounded-[20px] border-[3px] border-white bg-[#E4D7CA]">
              <StyledImage source={images.aiTeacherPortrait} className="h-full w-full" contentFit="cover" contentPosition="center" />
            </View>
          </View>

          <View className="bg-[#AAA3A5] px-[15px] pb-[18px]">
            <View className="-mt-[26px] ml-[38px] min-h-[104px] flex-row items-center rounded-[20px] border border-[#E8E9EF] bg-white px-[16px] py-[12px]">
              <View className="flex-1">
                <Text className="font-poppins-semibold text-[16px] leading-[23px] text-lingua-text" numberOfLines={3}>
                  {subtitlesVisible ? (phraseIndex === 0 ? lesson.aiTeacherPrompt.openingLine : phrase.text) : "Subtitles are off"}
                </Text>
                {subtitlesVisible ? (
                  <Text className="mt-[4px] font-poppins text-[12px] leading-[17px] text-[#596782]" numberOfLines={2}>
                    {phrase.text} · {phrase.translation}
                  </Text>
                ) : null}
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Hear teacher phrase"
                accessibilityState={{ disabled: ended || recording || audioBusy || callActive }}
                className="ml-[8px] h-[45px] w-[45px] items-center justify-center"
                disabled={ended || recording || audioBusy || callActive}
                onPress={() => onSpeak(phrase.text, language.speechLocale)}
              >
                <SymbolView name={{ ios: "speaker.wave.2.fill", android: "volume_up", web: "volume_up" }} size={27} tintColor={!ended && !recording && !callActive ? "#5B38F6" : "#A4A8B5"} />
              </Pressable>
            </View>

            {!ended ? (
              <>
                <View className="mt-[10px] flex-row items-center justify-between">
                  {streamCall.supported && !callActive ? (
                    <View className="flex-row items-center gap-[5px]">
                      <Pressable
                        accessibilityRole="button"
                        accessibilityState={{ disabled: audioBusy || recording }}
                        className="rounded-full bg-lingua-deep-purple px-[10px] py-[7px] disabled:opacity-50"
                        disabled={audioBusy || recording}
                        onPress={() => streamCall.start(lesson.id, language.code)}
                      >
                        <Text className="font-poppins-medium text-[11px] text-white">Start AI call</Text>
                      </Pressable>
                      <Pressable
                        accessibilityRole="button"
                        className="rounded-full bg-white px-[9px] py-[7px] disabled:opacity-50"
                        disabled={audioBusy || recording}
                        onPress={() => streamCall.start(lesson.id, language.code, false)}
                      >
                        <Text className="font-poppins-medium text-[11px] text-lingua-text">Stream only</Text>
                      </Pressable>
                    </View>
                  ) : null}
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Next phrase"
                    className="ml-auto rounded-full bg-white/85 px-[11px] py-[4px]"
                    onPress={nextPhrase}
                  >
                    <Text className="font-poppins-medium text-[11px] text-lingua-text">Next phrase  →</Text>
                  </Pressable>
                </View>
                <View className="mt-[11px] flex-row items-start justify-between">
                  <AudioControl
                    label={hasRecording ? "Replay" : "Listen"}
                    icon={{ ios: "play.fill", android: "play_arrow", web: "play_arrow" }}
                    disabled={callActive || audioBusy || recording || (hasRecording && !recordingReady)}
                    onPress={hasRecording ? onReplayRecording : () => onSpeak(phrase.text, language.speechLocale)}
                  />
                  {callActive ? (
                    <AudioControl
                      label={streamCall.muted ? "Unmute" : "Mute"}
                      icon={streamCall.muted ? { ios: "mic.slash.fill", android: "mic_off", web: "mic_off" } : { ios: "mic.fill", android: "mic", web: "mic" }}
                      active={!streamCall.muted}
                      disabled={streamCall.status !== "joined" || streamCall.micBusy}
                      onPress={() => { void streamCall.toggleMic(); }}
                    />
                  ) : (
                    <AudioControl
                      label={recording ? "Recording" : "Mic"}
                      icon={{ ios: recording ? "stop.fill" : "mic.fill", android: recording ? "stop" : "mic", web: recording ? "stop" : "mic" }}
                      active={recording}
                      disabled={audioBusy}
                      onPress={onToggleRecording}
                    />
                  )}
                  <AudioControl
                    label="Subtitles"
                    icon={{ ios: "captions.bubble.fill", android: "closed_caption", web: "closed_caption" }}
                    active={subtitlesVisible}
                    onPress={() => setSubtitlesVisible((visible) => !visible)}
                  />
                  <AudioControl
                    label={callActive ? "End call" : "End lesson"}
                    icon={{ ios: "phone.down.fill", android: "call_end", web: "call_end" }}
                    danger
                    disabled={streamCall.status === "ending"}
                    onPress={callActive ? () => { void streamCall.end(); } : endSession}
                  />
                </View>
              </>
            ) : (
              <View className="mt-[20px] items-center rounded-[18px] bg-white/90 px-[18px] py-[16px]">
                <Text className="font-poppins-semibold text-[18px] text-lingua-text">Practice session ended</Text>
                <Text className="mt-[3px] text-center font-poppins text-[12px] leading-[19px] text-[#62708F]">
                  You visited {visitedPhrases.length} of {lesson.phrases.length} phrases in this lesson.
                </Text>
              </View>
            )}

            {streamCall.error || audioError ? (
              <View className="mt-[13px] rounded-[13px] bg-[#FFF1F1] px-[12px] py-[10px]">
                <Text accessibilityRole="alert" className="font-poppins text-[12px] leading-[18px] text-lingua-error">
                  {streamCall.error ?? audioError}
                </Text>
              </View>
            ) : null}

            <View className="mt-[18px] flex-row rounded-[20px] bg-white px-[8px] py-[17px]">
              <View className="flex-1 items-center px-[3px]">
                <Text className="font-poppins-medium text-[12px] text-lingua-text">Speaking</Text>
                <Text className="mt-[8px] font-poppins-semibold text-[12px] text-lingua-green">{hasRecording ? "Recorded" : "Ready"}</Text>
              </View>
              <View className="w-px bg-[#E7E8F0]" />
              <View className="flex-1 items-center px-[3px]">
                <Text className="font-poppins-medium text-[12px] text-lingua-text">Pronunciation</Text>
                <Text className="mt-[8px] font-poppins-semibold text-[12px] text-lingua-blue">{hasRecording ? "Listen back" : "Practice"}</Text>
              </View>
              <View className="w-px bg-[#E7E8F0]" />
              <View className="flex-1 items-center px-[3px]">
                <Text className="font-poppins-medium text-[12px] text-lingua-text">Grammar</Text>
                <Text className="mt-[8px] font-poppins-semibold text-[12px] text-lingua-purple">Review</Text>
              </View>
            </View>
          </View>
        </View>

        {startError || completionError ? (
          <View className="mx-[16px] mt-[12px] rounded-[14px] bg-[#FFF1F1] px-[14px] py-[11px]">
            <Text accessibilityRole="alert" className="font-poppins text-[12px] leading-[19px] text-lingua-error">
              {completionError
                ? "Could not save lesson progress. Please try again."
                : "Could not save your place in this lesson. You can still finish it."}
            </Text>
          </View>
        ) : null}

        <View className="mx-[14px] mt-[15px] rounded-[20px] border border-[#ECEEF4] bg-white px-[18px] py-[15px]">
          <Text className="font-poppins-semibold text-[14px] text-lingua-text">Today&apos;s goal</Text>
          {lesson.goals.map((goal) => (
            <Text key={goal.id} className="mt-[5px] font-poppins text-[12px] leading-[19px] text-[#62708F]">• {goal.description}</Text>
          ))}
          <Text className="mt-[10px] font-poppins-semibold text-[13px] text-lingua-text">Teacher focus</Text>
          <Text className="mt-[3px] font-poppins text-[12px] leading-[19px] text-[#62708F]">{teacherContext}</Text>
          {!callActive ? (
            <Link asChild href={{ pathname: "/lesson/[id]", params: { id: lesson.id } }}>
              <Pressable accessibilityRole="link" className="min-h-[44px] justify-center">
                <Text className="font-poppins-medium text-[13px] text-lingua-deep-purple">View lesson vocabulary</Text>
              </Pressable>
            </Link>
          ) : null}
        </View>

        {ended ? (
          <View className="mx-[14px] mt-[15px] gap-[9px]">
            {!completed ? (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: savingCompletion }}
                className="min-h-[52px] items-center justify-center rounded-[15px] bg-lingua-deep-purple"
                disabled={savingCompletion}
                onPress={onComplete}
              >
                <Text className="font-poppins-semibold text-[15px] text-white">
                  {savingCompletion ? "Saving..." : "Mark lesson complete"}
                </Text>
              </Pressable>
            ) : null}
            <Pressable
              accessibilityRole="button"
              className="min-h-[45px] items-center justify-center rounded-[15px] border border-[#E5E8F0] bg-white"
              onPress={onBack}
            >
              <Text className="font-poppins-medium text-[14px] text-lingua-text">Back to Lessons</Text>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
