import type { StreamVideoClient, StreamVideoClientOptions, User } from "@stream-io/video-react-native-sdk";

export const supportsStreamCalls = false;

export function createStreamClient(_options: StreamVideoClientOptions & { user: User }): StreamVideoClient {
  throw new Error("Audio calls are available in the mobile app.");
}
