import { StreamVideoClient, type StreamVideoClientOptions } from "@stream-io/video-react-native-sdk";

export const supportsStreamCalls = true;

export function createStreamClient(options: StreamVideoClientOptions) {
  return new StreamVideoClient(options);
}
