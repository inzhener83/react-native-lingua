import type { StreamVideoClient, StreamVideoClientOptions } from "@stream-io/video-react-native-sdk";

export const supportsStreamCalls = false;

export function createStreamClient(_options: StreamVideoClientOptions): StreamVideoClient {
  throw new Error("Audio calls are available in the mobile app.");
}
