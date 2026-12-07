import type { Call } from "@stream-io/video-react-native-sdk";
import { requestRecordingPermissionsAsync } from "expo-audio";
import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { useAuth0 } from "react-native-auth0";
import { useStreamClient } from "@/components/stream-connection";
import { startStreamLessonCall } from "@/lib/stream";
import { supportsStreamCalls } from "@/lib/stream-sdk";

type CallStatus = "idle" | "loading" | "connecting" | "joined" | "ending" | "ended" | "error";
type LessonSession = {
  setup?: Promise<void>;
  call?: Call;
  unsubscribe?: () => void;
};

async function closeCall(call: Call) {
  try {
    if (!call.state.endedAt) await call.endCall();
  } finally {
    if (call.state.callingState !== "left") await call.leave();
  }
}

export function useStreamLessonCall(stopLocalAudio: () => Promise<void>) {
  const getClient = useStreamClient();
  const { getCredentials } = useAuth0();
  const current = useRef<LessonSession | null>(null);
  const cleanup = useRef(Promise.resolve());
  const micPending = useRef(false);
  const [status, setStatus] = useState<CallStatus>("idle");
  const [muted, setMuted] = useState(true);
  const [micBusy, setMicBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const release = useCallback((session: LessonSession) => {
    current.current = null;
    session.unsubscribe?.();
    const result = (async () => {
      await session.setup;
      if (session.call) await closeCall(session.call);
    })();
    cleanup.current = result.catch(() => undefined);
    return result;
  }, []);

  useFocusEffect(useCallback(() => {
    setStatus("idle");
    setError(null);
    return () => {
      if (current.current) void release(current.current).catch(() => undefined);
    };
  }, [release]));

  function start(lessonId: string, languageCode: string) {
    if (current.current || !supportsStreamCalls) return;
    const session: LessonSession = {};
    current.current = session;
    setStatus("loading");
    setError(null);
    setMuted(true);

    session.setup = (async () => {
      try {
        await cleanup.current;
        if (current.current !== session) return;
        await stopLocalAudio();
        const client = await getClient();
        if (current.current !== session) return;
        const { accessToken } = await getCredentials();
        if (current.current !== session) return;
        const { type, id } = await startStreamLessonCall(accessToken, lessonId, languageCode);
        const call = client.call(type, id, { reuseInstance: true });
        session.call = call;
        if (current.current !== session) return;

        setStatus("connecting");
        await call.camera.disable();
        await call.microphone.disable();
        if (current.current !== session) return;
        await call.join({ create: false, maxJoinRetries: 2 });
        if (current.current !== session) return;

        const connection = call.state.callingState$.subscribe((state) => {
          if (current.current !== session) return;
          if (state === "joined") {
            setStatus("joined");
          } else if (state === "reconnecting" || state === "migrating" || state === "offline") {
            setStatus("connecting");
          } else if (state === "left" || state === "reconnecting-failed") {
            const failed = state === "reconnecting-failed";
            setStatus(failed ? "error" : "ended");
            if (failed) setError("Connection lost. Start a new call to try again.");
            void release(session).catch(() => undefined);
          }
        });
        const microphone = call.microphone.state.status$.subscribe((value) => {
          if (current.current === session) setMuted(value !== "enabled");
        });
        session.unsubscribe = () => {
          connection.unsubscribe();
          microphone.unsubscribe();
        };
        if (current.current !== session) session.unsubscribe();
      } catch {
        if (current.current !== session) return;
        setError(session.call
          ? "Could not join the audio call. Check your connection and try again."
          : "Could not prepare the audio call. Check your connection and try again.");
        setStatus("error");
        void release(session).catch(() => undefined);
      }
    })();
  }

  async function toggleMic() {
    const session = current.current;
    const call = session?.call;
    if (!call || call.state.callingState !== "joined" || micPending.current) return;

    micPending.current = true;
    setMicBusy(true);
    setError(null);
    try {
      if (call.microphone.state.status === "enabled") {
        await call.microphone.disable();
      } else {
        const permission = await requestRecordingPermissionsAsync();
        if (current.current !== session) return;
        if (!permission.granted) {
          setError("Allow microphone access in Settings to unmute.");
          return;
        }
        await call.microphone.enable();
      }
    } catch {
      if (current.current === session) setError("Could not change the microphone. Try again.");
    } finally {
      micPending.current = false;
      setMicBusy(false);
    }
  }

  async function end() {
    const session = current.current;
    if (!session) return;

    setStatus("ending");
    setError(null);
    try {
      await release(session);
      setStatus((previous) => previous === "ending" ? "ended" : previous);
    } catch {
      setError("Could not confirm the audio call ended.");
      setStatus((previous) => previous === "ending" ? "error" : previous);
    }
  }

  return { supported: supportsStreamCalls, status, muted, micBusy, error, start, toggleMic, end };
}
