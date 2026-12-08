import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
} from "expo-audio";
import * as Speech from "expo-speech";
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";

export function useAudioLesson() {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const [recordingUri, setRecordingUri] = useState<string | null>(null);
  const player = useAudioPlayer(recordingUri ? { uri: recordingUri } : null);
  const playerStatus = useAudioPlayerStatus(player);
  const playerRef = useRef(player);
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pending = useRef(false);
  const generation = useRef(0);

  useEffect(() => { playerRef.current = player; }, [player]);

  const stopAll = useCallback(async () => {
    generation.current += 1;
    try {
      playerRef.current.pause();
      await Speech.stop();
      if (recorder.isRecording) {
        await recorder.stop();
        setRecordingUri(recorder.uri);
      }
      await setAudioModeAsync({ allowsRecording: false });
    } catch {
      // Leaving a lesson must still work when the audio session is interrupted.
    } finally {
      setRecording(false);
    }
  }, [recorder]);

  useFocusEffect(useCallback(() => {
    return () => { void stopAll(); };
  }, [stopAll]));

  const speak = useCallback(async (text: string, locale: string) => {
    if (pending.current || recorder.isRecording) return;
    pending.current = true;
    const operation = generation.current;
    setError(null);
    try {
      player.pause();
      await Speech.stop();
      if (operation !== generation.current) return;
      await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false });
      if (operation !== generation.current) return;
      Speech.speak(text, {
        language: locale,
        rate: 0.9,
        onError: () => {
          if (operation === generation.current) setError("Could not play the teacher voice. Try again.");
        },
      });
    } catch {
      if (operation === generation.current) setError("Could not play the teacher voice. Try again.");
    } finally {
      pending.current = false;
    }
  }, [player, recorder]);

  const toggleRecording = useCallback(async () => {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError(null);
    const operation = generation.current;
    try {
      if (recorder.isRecording || recording) {
        await recorder.stop();
        setRecording(false);
        setRecordingUri(recorder.uri);
        await setAudioModeAsync({ allowsRecording: false });
      } else {
        const permission = await requestRecordingPermissionsAsync();
        if (operation !== generation.current) return;
        if (!permission.granted) {
          setError("Allow microphone access to record your voice.");
          return;
        }
        player.pause();
        await Speech.stop();
        if (operation !== generation.current) return;
        await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
        if (operation !== generation.current) {
          await setAudioModeAsync({ allowsRecording: false });
          return;
        }
        await recorder.prepareToRecordAsync();
        if (operation !== generation.current) {
          try {
            await recorder.stop();
          } finally {
            await setAudioModeAsync({ allowsRecording: false });
          }
          return;
        }
        setRecordingUri(null);
        recorder.record();
        setRecording(true);
      }
    } catch {
      if (operation === generation.current) setError("Could not record audio. Check microphone access and try again.");
      setRecording(false);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }, [player, recorder, recording]);

  const replayRecording = useCallback(async () => {
    if (!recordingUri || !playerStatus.isLoaded || pending.current || recorder.isRecording) return;
    pending.current = true;
    const operation = generation.current;
    setError(null);
    try {
      await Speech.stop();
      if (operation !== generation.current) return;
      await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false });
      if (operation !== generation.current) return;
      await player.seekTo(0);
      if (operation === generation.current) player.play();
    } catch {
      if (operation === generation.current) setError("Could not replay your recording. Try recording again.");
    } finally {
      pending.current = false;
    }
  }, [player, playerStatus.isLoaded, recorder, recordingUri]);

  return {
    recording,
    hasRecording: Boolean(recordingUri),
    recordingReady: Boolean(recordingUri && playerStatus.isLoaded),
    busy,
    error,
    speak,
    toggleRecording,
    replayRecording,
    stopAll,
  };
}
