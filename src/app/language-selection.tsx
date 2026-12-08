import { StyledImage } from "@/components/styled-image";
import { LanguageCard } from "@/components/language-card";
import { images } from "../../constants/images";
import { languages } from "../../data/languages";
import { useLanguageStore, useLanguageStoreHydrated } from "../../store/language-store";
import type { LanguageCode } from "../../types/learning";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { useAuth0 } from "react-native-auth0";
import { posthog } from "@/lib/posthog";
import { useFocusedOperation } from "@/hooks/use-focused-operation";
import { Keyboard, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function LanguageSelectionScreen() {
  const { isLoading, user } = useAuth0();
  const hydrated = useLanguageStoreHydrated();
  const savedCode = useLanguageStore((state) =>
    user ? state.selectedByUser[user.sub] ?? null : null,
  );
  const selectLanguage = useLanguageStore((state) => state.selectLanguage);
  const [draftCode, setDraftCode] = useState<LanguageCode | null>(null);
  const selectedCode = draftCode ?? languages.find((item) => item.code === savedCode)?.code ?? "es";
  const [query, setQuery] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const focusedOperation = useFocusedOperation();
  const visibleLanguages = languages.filter((item) =>
    `${item.name} ${item.nativeName}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
  );
  const canConfirm = visibleLanguages.some((item) => item.code === selectedCode);

  useEffect(() => {
    if (!isLoading && !user) router.replace("/onboarding");
  }, [isLoading, user]);

  async function confirmLanguage() {
    if (!user || saving || !canConfirm) return;
    const operation = focusedOperation.capture();
    setSaving(true);
    setSaveError(false);
    try {
      await selectLanguage(user.sub, selectedCode);
    } catch {
      if (focusedOperation.isCurrent(operation)) setSaveError(true);
      setSaving(false);
      return;
    }
    setSaving(false);
    if (!focusedOperation.isCurrent(operation)) return;
    posthog?.capture("language_selected", { language: selectedCode });
    Keyboard.dismiss();
    router.replace("/");
  }

  if (isLoading || !hydrated || !user) return null;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
      <StatusBar style="dark" />
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-1">
          <View className="px-[25px]">
            <View className="h-[68px] items-center justify-center">
              <Pressable
                accessibilityLabel="Go back"
                accessibilityRole="button"
                className="absolute left-0 h-12 w-12 items-start justify-center"
                onPress={() => {
                  if (!savedCode) {
                    router.replace("/onboarding");
                  } else if (router.canGoBack()) {
                    router.back();
                  } else {
                    router.replace("/");
                  }
                }}
              >
                <View className="ml-2 h-[14px] w-[14px] rotate-45 border-b-2 border-l-2 border-lingua-text" />
              </Pressable>
              <Text className="font-poppins-semibold text-[18px] leading-[26px] text-lingua-text">
                Choose a language
              </Text>
            </View>

            <View className="mt-[10px] h-[48px] flex-row items-center rounded-full border border-lingua-border bg-[#FBFBFD] px-[18px]">
              <View className="mr-[17px] h-6 w-6">
                <View className="h-[17px] w-[17px] rounded-full border-2 border-[#687491]" />
                <View className="absolute bottom-[1px] right-[2px] h-[9px] w-[2px] -rotate-45 rounded-full bg-[#687491]" />
              </View>
              <TextInput
                accessibilityLabel="Search languages"
                autoCapitalize="none"
                autoCorrect={false}
                className="h-full flex-1 font-poppins text-[16px] text-lingua-text"
                onChangeText={setQuery}
                placeholder="Search languages"
                placeholderTextColor="#667390"
                returnKeyType="search"
                value={query}
              />
            </View>

            <Text className="mb-[14px] mt-[25px] font-poppins-medium text-[17px] leading-[25px] text-lingua-text">
              Popular
            </Text>

            <View>
              {visibleLanguages.length > 0 ? (
                visibleLanguages.map((item) => (
                  <LanguageCard
                    key={item.code}
                    language={item}
                    selected={item.code === selectedCode}
                    disabled={saving}
                    onPress={() => {
                      setDraftCode(item.code);
                      Keyboard.dismiss();
                    }}
                  />
                ))
              ) : (
                <Text className="py-8 text-center font-poppins text-[15px] text-[#667390]">
                  No languages found
                </Text>
              )}
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: !canConfirm || saving }}
              className={`mt-[17px] h-[54px] items-center justify-center rounded-[18px] ${
                canConfirm ? "bg-lingua-deep-purple" : "bg-[#B7B8C4]"
              }`}
              disabled={!canConfirm || saving}
              onPress={() => void confirmLanguage()}
            >
              <Text className="font-poppins-semibold text-[17px] leading-[25px] text-white">
                {saving ? "Saving..." : "Confirm language"}
              </Text>
            </Pressable>
            {saveError ? (
              <Text accessibilityRole="alert" className="mt-2 text-center font-poppins text-[13px] text-lingua-error">
                Could not save your language. Please try again.
              </Text>
            ) : null}
          </View>

          <View className="mt-[8px] h-[222px] overflow-hidden">
            <StyledImage
              accessibilityLabel="Illustration of landmarks around the Earth"
              className="-mt-[52px] aspect-square w-full"
              contentFit="contain"
              source={images.earth}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
