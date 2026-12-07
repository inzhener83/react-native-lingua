import { languages } from "../../../data/languages";
import { useLanguageStore } from "../../../store/language-store";
import { Link } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { useAuth0 } from "react-native-auth0";
import { Platform, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProfileScreen() {
  const { clearCredentials, clearSession, user } = useAuth0();
  const selectedCode = useLanguageStore((state) =>
    user ? state.selectedByUser[user.sub] ?? null : null,
  );
  const selectedLanguage = languages.find((language) => language.code === selectedCode);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState(false);

  async function signOut() {
    setSigningOut(true);
    setSignOutError(false);
    try {
      if (Platform.OS === "web") {
        await clearSession();
      } else {
        await clearCredentials();
      }
    } catch {
      setSignOutError(true);
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFFFFF" }} edges={["top", "left", "right"]}>
      <StatusBar style="dark" />
      <View className="flex-1 px-7 pt-8">
        <Text className="font-poppins-semibold text-[28px] text-lingua-text">Profile</Text>

        <View className="mt-8 rounded-[20px] border border-lingua-border bg-white p-5">
          <Text className="font-poppins text-[13px] text-lingua-secondary">Email</Text>
          <Text className="mt-1 font-poppins-medium text-[16px] text-lingua-text">
            {user?.email ?? user?.name ?? "Unavailable"}
          </Text>
          <View className="my-5 h-px bg-lingua-border" />
          <Text className="font-poppins text-[13px] text-lingua-secondary">Learning language</Text>
          <Text className="mt-1 font-poppins-medium text-[16px] text-lingua-text">
            {selectedLanguage?.name ?? "Not selected"}
          </Text>
        </View>

        <Link href="/language-selection" asChild>
          <Pressable
            accessibilityRole="link"
            className="mt-6 min-h-[48px] items-center justify-center rounded-[16px] bg-lingua-deep-purple active:opacity-90"
          >
            <Text className="font-poppins-medium text-[16px] text-white">Change language</Text>
          </Pressable>
        </Link>

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: signingOut }}
          className="mt-3 min-h-[48px] items-center justify-center"
          disabled={signingOut}
          onPress={() => void signOut()}
        >
          <Text className="font-poppins-medium text-[15px] text-lingua-deep-purple">
            {signingOut ? "Logging out..." : "Log out"}
          </Text>
        </Pressable>
        {signOutError ? (
          <Text accessibilityRole="alert" className="mt-2 text-center font-poppins text-[13px] text-lingua-error">
            Could not log out. Please try again.
          </Text>
        ) : null}
      </View>
    </SafeAreaView>
  );
}
