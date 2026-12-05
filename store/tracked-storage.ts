import AsyncStorage from "@react-native-async-storage/async-storage";
import { createJSONStorage } from "zustand/middleware";

export function createTrackedStorage<State>() {
  const jsonStorage = createJSONStorage<State>(() => AsyncStorage);
  if (!jsonStorage) throw new Error("AsyncStorage is unavailable");

  let latestWrite: Promise<void> = Promise.resolve();
  return {
    storage: {
      ...jsonStorage,
      setItem(name: string, value: Parameters<typeof jsonStorage.setItem>[1]) {
        // Serialize writes so a later update cannot be overwritten by an older one.
        latestWrite = latestWrite.catch(() => {}).then(() => jsonStorage.setItem(name, value)).then(() => {});
        void latestWrite.catch(() => {});
        return latestWrite;
      },
    },
    waitForWrite: () => latestWrite,
  };
}
