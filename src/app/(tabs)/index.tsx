import { HomeDashboard } from "@/components/home-dashboard";
import { getHomeLearningOverview } from "@/lib/home-learning";
import { languages } from "../../../data/languages";
import { useLanguageStore } from "../../../store/language-store";
import {
  useLearningProgressHydrated,
  useLearningProgressStore,
} from "../../../store/learning-progress-store";
import { useAuth0 } from "react-native-auth0";

export default function HomeScreen() {
  const { user } = useAuth0();
  const selectedCode = useLanguageStore((state) =>
    user ? state.selectedByUser[user.sub] ?? null : null,
  );
  const completedByUser = useLearningProgressStore((state) => state.completedByUser);
  const progressHydrated = useLearningProgressHydrated();

  if (!user || !selectedCode || !progressHydrated) return null;
  if (!languages.some((language) => language.code === selectedCode)) return null;

  const accountName = user.givenName?.trim() || user.name?.trim();
  const displayName = accountName && !accountName.includes("@")
    ? accountName.split(/\s+/)[0]
    : user.email?.split("@")[0] || "friend";
  const overview = getHomeLearningOverview(selectedCode, completedByUser[user.sub] ?? {});

  return <HomeDashboard displayName={displayName} overview={overview} />;
}
