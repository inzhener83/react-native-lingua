import { images } from "../../constants/images";
import { getHomeLearningOverview } from "@/lib/home-learning";
import { StyledImage } from "@/components/styled-image";
import { Link } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type HomeDashboardProps = {
  displayName: string;
  overview: ReturnType<typeof getHomeLearningOverview>;
};

export function HomeDashboard({ displayName, overview }: HomeDashboardProps) {
  const { language, currentLesson, currentUnit, dailyXp, dailyGoal, streak } = overview;
  const goalPercent = Math.min(100, (dailyXp / dailyGoal) * 100);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFFFFF" }} edges={["top", "left", "right"]}>
      <StatusBar style="dark" />
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 22 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-[23px] pt-[18px]">
          <View className="mb-[20px] h-[48px] flex-row items-center">
            <StyledImage
              accessibilityLabel={`${language.name} flag`}
              className="h-[34px] w-[34px] rounded-full"
              contentFit="cover"
              source={images.languageFlags[language.code]}
            />
            <Text
              className="ml-[11px] flex-1 font-poppins-semibold text-[17px] leading-[25px] text-lingua-text"
              numberOfLines={1}
            >
              {language.greeting}, {displayName}! 👋
            </Text>
            <StyledImage
              accessibilityLabel="Streak"
              className="h-[34px] w-[34px]"
              contentFit="contain"
              source={images.streakFire}
            />
            <Text className="ml-[5px] font-poppins-medium text-[16px] text-[#52617F]" style={{ fontVariant: ["tabular-nums"] }}>
              {streak}
            </Text>
            <SymbolView
              name={{ ios: "bell", android: "notifications_none", web: "notifications_none" }}
              size={24}
              tintColor="#17203B"
              style={{ marginLeft: 21 }}
            />
          </View>

          <View className="h-[116px] overflow-hidden rounded-[20px] bg-[#FFF8F0] px-[20px] pt-[14px]">
            <Text className="font-poppins-medium text-[15px] leading-[22px] text-[#33415E]">
              Daily goal
            </Text>
            <View className="mt-[3px] flex-row items-end">
              <Text className="font-poppins-semibold text-[25px] leading-[33px] text-lingua-text" style={{ fontVariant: ["tabular-nums"] }}>
                {dailyXp}
              </Text>
              <Text className="mb-[3px] ml-[8px] font-poppins-medium text-[15px] text-[#7C86A2]">
                / {dailyGoal} XP
              </Text>
            </View>
            <View className="mt-[15px] h-[8px] w-[58%] overflow-hidden rounded-full bg-[#FFE2C9]">
              <View
                className="h-full rounded-full bg-[#FF831B]"
                style={{ width: `${goalPercent}%` }}
              />
            </View>
            <StyledImage
              accessibilityLabel="Treasure chest"
              className="absolute bottom-[5px] right-[15px] h-[99px] w-[99px]"
              contentFit="contain"
              source={images.treasure}
            />
          </View>

          <View
            className="mt-[20px] h-[162px] overflow-hidden rounded-[20px]"
            style={{ backgroundImage: "linear-gradient(108deg, #5C3EF7, #795BF8)" }}
          >
            <StyledImage
              accessibilityLabel="Illustrated language landmark"
              className="absolute bottom-[-27px] right-[-17px] h-[214px] w-[214px]"
              contentFit="contain"
              pointerEvents="none"
              source={images.palace}
            />
            <View className="flex-1 items-start px-[19px] pt-[17px]">
              <Text className="font-poppins-medium text-[15px] leading-[23px] text-white">
                Continue learning
              </Text>
              <Text className="mt-[8px] font-poppins-semibold text-[23px] leading-[30px] text-white">
                {language.name}
              </Text>
              <Text className="mt-[1px] font-poppins text-[15px] leading-[23px] text-white">
                {currentUnit ? `A1 • Unit ${currentUnit.order}` : "A1 • All lessons complete"}
              </Text>
              <Link href="/learn" asChild>
                <Pressable
                  accessibilityRole="button"
                  className="mt-[11px] min-h-[37px] min-w-[95px] items-center justify-center rounded-[12px] bg-white px-4 active:opacity-90"
                >
                  <Text className="font-poppins-semibold text-[15px] text-lingua-deep-purple">
                    {currentLesson ? "Continue" : "Review"}
                  </Text>
                </Pressable>
              </Link>
            </View>
          </View>

          <View className="mt-[22px] flex-row items-center justify-between">
            <Text className="font-poppins-semibold text-[17px] leading-[27px] text-lingua-text">
              Today&apos;s plan
            </Text>
            <Link href="/learn" asChild>
              <Pressable accessibilityRole="link" className="min-h-[40px] justify-center active:opacity-70">
                <Text className="font-poppins-semibold text-[15px] text-lingua-deep-purple">
                  View all
                </Text>
              </Pressable>
            </Link>
          </View>

          <View className="mt-[4px]">
            <PlanRow
              icon={{ ios: "book.fill", android: "menu_book", web: "menu_book" }}
              title="Lesson"
              subtitle={overview.planLesson?.title ?? "All lessons complete"}
              done={overview.lessonDoneToday}
            />
            <PlanRow
              icon={{ ios: "headphones", android: "headphones", web: "headphones" }}
              title="AI Conversation"
              subtitle={currentLesson?.goals[0]?.description ?? "Practice speaking"}
            />
            <PlanRow
              icon={{ ios: "bubble.left.and.bubble.right.fill", android: "chat", web: "chat" }}
              title="New words"
              subtitle={`${currentLesson?.vocabulary.length ?? 0} words`}
              coral
            />
          </View>

          <View className="mt-[15px] h-[107px] overflow-hidden rounded-[19px] bg-[#F3FAEC] px-[18px] pt-[13px]">
            <Text className="font-poppins-medium text-[14px] leading-[22px] text-[#66748E]">
              Next up
            </Text>
            <Text className="mt-[2px] font-poppins-semibold text-[17px] leading-[25px] text-lingua-text">
              AI Video Call
            </Text>
            <Text className="mt-[2px] font-poppins text-[13px] leading-[21px] text-[#66748E]">
              Practice speaking
            </Text>
            <StyledImage
              accessibilityLabel="AI teacher portrait"
              className="absolute right-[60px] top-[12px] h-[82px] w-[82px] rounded-full"
              contentFit="cover"
              source={images.teacherPortrait}
            />
            <Link href="/ai-teacher" asChild>
              <Pressable
                accessibilityLabel="Open AI Teacher"
                accessibilityRole="button"
                className="absolute right-[12px] top-[35px] h-[39px] w-[39px] items-center justify-center rounded-full bg-[#47C500] active:opacity-90"
              >
                <SymbolView
                  name={{ ios: "video.fill", android: "videocam", web: "videocam" }}
                  size={21}
                  tintColor="#FFFFFF"
                />
              </Pressable>
            </Link>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

type PlanRowProps = {
  icon: SymbolViewProps["name"];
  title: string;
  subtitle: string;
  done?: boolean;
  coral?: boolean;
};

function PlanRow({ icon, title, subtitle, done = false, coral = false }: PlanRowProps) {
  return (
    <View className="h-[65px] flex-row items-center">
      <View
        className={`h-[39px] w-[39px] items-center justify-center rounded-[9px] ${coral ? "bg-[#FF5B63]" : "bg-[#6848F7]"}`}
      >
        <SymbolView name={icon} size={23} tintColor="#FFFFFF" />
      </View>
      <View className="ml-[16px] flex-1">
        <Text className="font-poppins-semibold text-[14px] leading-[21px] text-lingua-text">
          {title}
        </Text>
        <Text
          className="font-poppins text-[13px] leading-[20px] text-[#7A86A2]"
          numberOfLines={1}
        >
          {subtitle}
        </Text>
      </View>
      <SymbolView
        name={
          done
            ? { ios: "checkmark.circle.fill", android: "check_circle", web: "check_circle" }
            : { ios: "circle", android: "radio_button_unchecked", web: "radio_button_unchecked" }
        }
        size={23}
        tintColor={done ? "#6745F5" : "#8B96B1"}
        style={{ marginRight: 9 }}
      />
    </View>
  );
}
