import { posthog } from "@/lib/posthog";
import { usePathname } from "expo-router";
import { useEffect } from "react";
import { useAuth0 } from "react-native-auth0";

export function AnalyticsTracker() {
  const pathname = usePathname();
  const { isLoading, user } = useAuth0();
  const userId = user?.sub;

  useEffect(() => {
    if (!posthog || isLoading) return;

    if (userId) {
      posthog.identify(userId);
    } else {
      posthog.reset();
    }
  }, [isLoading, userId]);

  useEffect(() => {
    if (!posthog || !pathname) return;
    void posthog.screen(pathname);
  }, [pathname]);

  return null;
}
