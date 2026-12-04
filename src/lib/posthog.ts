import PostHog from "posthog-react-native";

// PostHog project tokens are public SDK identifiers, unlike personal API keys.
const projectToken =
  process.env.EXPO_PUBLIC_POSTHOG_TOKEN ||
  "phc_tM5GxLMXzcFkYuwVLSxq2RSgRHfJ9XbvSfKjS5Z4Av8C";
const host = process.env.EXPO_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com";

export const posthog = new PostHog(projectToken, { host });
