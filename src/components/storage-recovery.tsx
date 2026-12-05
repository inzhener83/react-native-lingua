import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useHydrationErrors } from "../../store/hydration-errors";
import { useLanguageStore } from "../../store/language-store";
import { useLearningProgressStore } from "../../store/learning-progress-store";

export function StorageRecovery() {
  const languageFailed = useHydrationErrors((state) => state.language);
  const progressFailed = useHydrationErrors((state) => state.progress);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function recover(reset: boolean) {
    setBusy(true);
    setMessage(null);
    try {
      if (reset) {
        // A corrupt store cannot be parsed into per-account records.
        const keys = [
          languageFailed ? "lingua-selected-languages" : null,
          progressFailed ? "lingua-learning-progress" : null,
        ].filter((key): key is string => key !== null);
        await AsyncStorage.multiRemove(keys);
      }

      await Promise.all([
        languageFailed ? useLanguageStore.persist.rehydrate() : Promise.resolve(),
        progressFailed ? useLearningProgressStore.persist.rehydrate() : Promise.resolve(),
      ]);
      if (useHydrationErrors.getState().language || useHydrationErrors.getState().progress) {
        setMessage("Local data could not be loaded. Try again or reset the affected data.");
      }
    } catch {
      setMessage("Could not access device storage. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal visible={languageFailed || progressFailed} onRequestClose={() => {}}>
      <SafeAreaView style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
        <StatusBar style="dark" />
        <View className="flex-1 justify-center px-7">
          <Text className="font-poppins-semibold text-[25px] text-lingua-text">
            Learning data unavailable
          </Text>
          <Text className="mt-3 font-poppins text-[15px] leading-[24px] text-lingua-secondary">
            The app could not read saved data on this device. Retry first. Resetting an affected store removes its saved language or lesson progress for every account on this device.
          </Text>
          {message ? (
            <Text accessibilityRole="alert" className="mt-4 font-poppins text-[14px] text-lingua-error">
              {message}
            </Text>
          ) : null}
          <Pressable
            accessibilityRole="button"
            className="mt-7 min-h-[54px] items-center justify-center rounded-[16px] bg-lingua-deep-purple"
            disabled={busy}
            onPress={() => void recover(false)}
          >
            <Text className="font-poppins-semibold text-[16px] text-white">
              {busy ? "Please wait..." : "Try again"}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            className="mt-3 min-h-[48px] items-center justify-center"
            disabled={busy}
            onPress={() => void recover(true)}
          >
            <Text className="font-poppins-medium text-[15px] text-lingua-error">
              Reset affected data for all accounts
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </Modal>
  );
}
