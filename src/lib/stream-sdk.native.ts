import { StreamVideoClient, type StreamVideoClientOptions, type User } from "@stream-io/video-react-native-sdk";

export const supportsStreamCalls = true;

export function createStreamClient(options: StreamVideoClientOptions & { user: User }) {
  return StreamVideoClient.getOrCreateInstance(options);
}
