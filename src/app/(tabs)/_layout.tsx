import { languages } from "../../../data/languages";
import { useLanguageStore, useLanguageStoreHydrated } from "../../../store/language-store";
import { AnimatedTabBar } from "@/components/animated-tab-bar";
import { router, Tabs } from "expo-router";
import { useEffect } from "react";
import { useAuth0 } from "react-native-auth0";

export default function TabLayout() {
  const { isLoading, user } = useAuth0();
  const hydrated = useLanguageStoreHydrated();
  const selectedCode = useLanguageStore((state) =>
    user ? state.selectedByUser[user.sub] ?? null : null,
  );
  const hasLanguage = languages.some((language) => language.code === selectedCode);

  useEffect(() => {
    if (isLoading || !hydrated) return;
    if (!user) {
      router.replace("/onboarding");
    } else if (!hasLanguage) {
      router.replace("/language-selection");
    }
  }, [hasLanguage, hydrated, isLoading, user]);

  if (isLoading || !hydrated || !user || !hasLanguage) return null;

  return (
    <Tabs
      screenOptions={{ headerShown: false, animation: "none" }}
      tabBar={(props) => <AnimatedTabBar {...props} />}
    >
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="learn" options={{ title: "Learn" }} />
      <Tabs.Screen name="ai-teacher" options={{ title: "AI Teacher" }} />
      <Tabs.Screen name="chat" options={{ title: "Chat" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
    </Tabs>
  );
}
