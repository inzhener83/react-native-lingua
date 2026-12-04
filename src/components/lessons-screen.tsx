import { images } from "../../constants/images";
import type { LearningLesson, LearningUnit } from "../../types/learning";
import { LessonArtwork } from "@/components/lesson-artwork";
import { StyledImage } from "@/components/styled-image";
import { Link } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Pressable, ScrollView, Text, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type LessonsScreenProps = {
  unit: LearningUnit;
  lessons: readonly LearningLesson[];
  completedIds: ReadonlySet<string>;
  activeLessonId: string | null;
  onOpenLesson: (lesson: LearningLesson) => void;
};

export function LessonsScreen({
  unit,
  lessons,
  completedIds,
  activeLessonId,
  onOpenLesson,
}: LessonsScreenProps) {
  const { width } = useWindowDimensions();
  const [section, setSection] = useState<"lessons" | "practice">("lessons");
  const [bookmarked, setBookmarked] = useState(false);
  const featuredLesson = lessons.find((lesson) => lesson.title === "At the Café") ?? lessons[0];
  const completedCount = lessons.filter((lesson) => completedIds.has(lesson.id)).length;
  const activePosition = lessons.findIndex((lesson) => lesson.id === activeLessonId) + 1;
  const startedCount = Math.max(completedCount, activePosition);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFFFFF" }} edges={["top", "left", "right"]}>
      <StatusBar style="dark" />
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 22 }}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
      >
        <View className="h-[88px] flex-row items-start px-[20px] pt-[15px]">
          <Link href="/" asChild>
            <Pressable
              accessibilityLabel="Back to Home"
              accessibilityRole="button"
              className="h-[48px] w-[28px] justify-center active:opacity-70"
            >
              <SymbolView
                name={{ ios: "chevron.left", android: "arrow_back", web: "arrow_back" }}
                size={27}
                tintColor="#0D1328"
              />
            </Pressable>
          </Link>
          <View className="ml-[19px] flex-1 pt-[3px]">
            <Text className="font-poppins-semibold text-[20px] leading-[28px] text-lingua-text">
              {featuredLesson?.title ?? unit.title}
            </Text>
            <Text className="mt-[1px] font-poppins text-[13px] leading-[20px] text-[#62708F]">
              Unit {unit.order} • {startedCount} / {lessons.length} lessons
            </Text>
          </View>
          <Pressable
            accessibilityLabel={bookmarked ? "Remove bookmark" : "Bookmark lesson unit"}
            accessibilityRole="button"
            className="h-[48px] w-[35px] items-center justify-center active:opacity-70"
            onPress={() => setBookmarked((value) => !value)}
          >
            <SymbolView
              name={{
                ios: bookmarked ? "bookmark.fill" : "bookmark",
                android: bookmarked ? "bookmark" : "bookmark_border",
                web: bookmarked ? "bookmark" : "bookmark_border",
              }}
              size={28}
              tintColor={bookmarked ? "#5B38F6" : "#182747"}
            />
          </Pressable>
        </View>

        <LessonArtwork height={Math.round((width * 273) / 546)} />

        <View className="mx-[14px] mt-[-2px] h-[56px] flex-row overflow-hidden rounded-[16px] bg-[#F8F8FC]">
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: section === "lessons" }}
            className={
              "flex-1 items-center justify-center rounded-[16px] " +
              (section === "lessons" ? "border-b-[3px] border-lingua-deep-purple bg-white" : "")
            }
            onPress={() => setSection("lessons")}
          >
            <Text
              className={
                "font-poppins-medium text-[16px] " +
                (section === "lessons" ? "text-lingua-deep-purple" : "text-[#63718F]")
              }
            >
              Lessons
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: section === "practice" }}
            className={
              "flex-1 items-center justify-center rounded-[16px] " +
              (section === "practice" ? "border-b-[3px] border-lingua-deep-purple bg-white" : "")
            }
            onPress={() => setSection("practice")}
          >
            <Text
              className={
                "font-poppins-medium text-[16px] " +
                (section === "practice" ? "text-lingua-deep-purple" : "text-[#63718F]")
              }
            >
              Practice
            </Text>
          </Pressable>
        </View>

        <View className="gap-[8px] px-[20px] pt-[17px]">
          {lessons.map((lesson, index) =>
            section === "lessons" ? (
              <LessonCard
                key={lesson.id}
                lesson={lesson}
                number={index + 1}
                status={
                  completedIds.has(lesson.id)
                    ? "completed"
                    : activeLessonId === lesson.id
                      ? "in-progress"
                      : "upcoming"
                }
                onPress={() => onOpenLesson(lesson)}
              />
            ) : (
              <PracticeCard
                key={lesson.id}
                lesson={lesson}
                number={index + 1}
                onPress={() => onOpenLesson(lesson)}
              />
            ),
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

type LessonCardProps = {
  lesson: LearningLesson;
  number: number;
  status: "completed" | "in-progress" | "upcoming";
  onPress: () => void;
};

function LessonCard({ lesson, number, status, onPress }: LessonCardProps) {
  const isCurrent = status === "in-progress";

  // The lock matches the reference design; every lesson remains selectable for now.
  return (
    <Pressable
      accessibilityHint="Opens this lesson, regardless of progress"
      accessibilityLabel={"Lesson " + number + ": " + lesson.title}
      accessibilityRole="button"
      className={
        "w-full flex-row items-center rounded-[16px] border px-[18px] active:opacity-80 " +
        (isCurrent
          ? "min-h-[96px] border-[#9D81FF] bg-[#FBF9FF]"
          : status === "completed"
            ? "min-h-[80px] border-[#E7EBF3] bg-white"
            : "min-h-[88px] border-[#E7EBF3] bg-white")
      }
      onPress={onPress}
      testID={"lesson-card-" + lesson.id}
    >
      <View className="flex-1 py-[12px]">
        <Text
          className={
            "font-poppins-medium text-[12px] leading-[19px] " +
            (isCurrent ? "text-lingua-deep-purple" : "text-[#6C7895]")
          }
        >
          Lesson {number}
        </Text>
        <Text
          className="mt-[3px] font-poppins-medium text-[15px] leading-[22px] text-lingua-text"
          numberOfLines={2}
        >
          {lesson.title}
        </Text>
        {status !== "completed" ? (
          <Text
            className={
              "mt-[3px] font-poppins text-[12px] leading-[18px] " +
              (isCurrent ? "text-lingua-deep-purple" : "text-[#7B86A2]")
            }
          >
            {isCurrent ? "In progress" : "0 / " + lesson.activities.length + " activities"}
          </Text>
        ) : null}
      </View>
      {status === "completed" ? (
        <SymbolView
          name={{ ios: "checkmark.circle.fill", android: "check_circle", web: "check_circle" }}
          size={27}
          tintColor="#37C400"
        />
      ) : isCurrent ? (
        <StyledImage
          accessibilityLabel="Current lesson"
          className="h-[48px] w-[48px]"
          contentFit="contain"
          source={images.palace}
        />
      ) : (
        <SymbolView
          name={{ ios: "lock", android: "lock_outline", web: "lock_outline" }}
          size={23}
          tintColor="#62708F"
        />
      )}
    </Pressable>
  );
}

function PracticeCard({
  lesson,
  number,
  onPress,
}: {
  lesson: LearningLesson;
  number: number;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      className="min-h-[82px] w-full flex-row items-center rounded-[16px] border border-[#E7EBF3] bg-white px-[18px] active:opacity-80"
      onPress={onPress}
    >
      <View className="flex-1 py-[12px]">
        <Text className="font-poppins-medium text-[12px] leading-[19px] text-[#6C7895]">
          Practice {number} • {lesson.title}
        </Text>
        <Text className="mt-[3px] font-poppins-medium text-[15px] leading-[22px] text-lingua-text">
          {lesson.phrases[0]?.text ?? lesson.title}
        </Text>
        <Text className="mt-[2px] font-poppins text-[12px] leading-[18px] text-[#7B86A2]">
          {lesson.phrases[0]?.translation ?? lesson.description}
        </Text>
      </View>
      <SymbolView
        name={{ ios: "arrow.right", android: "arrow_forward", web: "arrow_forward" }}
        size={21}
        tintColor="#6C4EF5"
      />
    </Pressable>
  );
}
