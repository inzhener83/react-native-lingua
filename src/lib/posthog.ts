import PostHog from "posthog-react-native";

// PostHog project tokens are public SDK identifiers, unlike personal API keys.
const projectToken =
  process.env.EXPO_PUBLIC_POSTHOG_TOKEN ||
  "phc_tM5GxLMXzcFkYuwVLSxq2RSgRHfJ9XbvSfKjS5Z4Av8C";
const host = process.env.EXPO_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com";
// Keep local development usable when the emulator has no internet connection.
// Production analytics stay enabled; local event testing is an explicit opt-in.
const enabled = process.env.EXPO_PUBLIC_POSTHOG_ENABLED !== "false" &&
  (!__DEV__ || process.env.EXPO_PUBLIC_POSTHOG_DEV_ENABLED === "true");

export const posthog = enabled ? new PostHog(projectToken, { host }) : null;
