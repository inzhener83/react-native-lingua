import { HomeDashboard } from "@/components/home-dashboard";
import { getHomeLearningOverview } from "@/lib/home-learning";
import { languages } from "../../../data/languages";
import { useLanguageStore } from "../../../store/language-store";
import {
  useLearningProgressHydrated,
  useLearningProgressStore,
} from "../../../store/learning-progress-store";
import { useAuth0 } from "react-native-auth0";
import { useEffect, useState } from "react";
import { AppState } from "react-native";

export default function HomeScreen() {
  const [day, setDay] = useState(() => {
    const date = new Date();
    return { date, label: date.toDateString() };
  });
  const { user } = useAuth0();
  const selectedCode = useLanguageStore((state) =>
    user ? state.selectedByUser[user.sub] ?? null : null,
  );
  const completedByUser = useLearningProgressStore((state) => state.completedByUser);
  const progressHydrated = useLearningProgressHydrated();

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const refreshAtMidnight = () => {
      const now = new Date();
      const label = now.toDateString();
      setDay((previous) => previous.label === label ? previous : { date: now, label });
      const nextDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      clearTimeout(timer);
      timer = setTimeout(refreshAtMidnight, nextDay.getTime() - now.getTime() + 1000);
    };

    refreshAtMidnight();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") refreshAtMidnight();
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, []);

  if (!user || !selectedCode || !progressHydrated) return null;
  if (!languages.some((language) => language.code === selectedCode)) return null;

  const accountName = user.givenName?.trim() || user.name?.trim();
  const displayName = accountName && !accountName.includes("@")
    ? accountName.split(/\s+/)[0]
    : user.email?.split("@")[0] || "friend";
  const overview = getHomeLearningOverview(selectedCode, completedByUser[user.sub] ?? {}, day.date);

  return <HomeDashboard displayName={displayName} overview={overview} />;
}
