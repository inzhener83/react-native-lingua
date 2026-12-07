import { Link, router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { AuthError, useAuth0, WebAuthError, WebAuthErrorCodes } from "react-native-auth0";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { socialConnections } from "@/lib/auth0";
import { images } from "../../constants/images";
import { StyledImage } from "./styled-image";
import { VerificationModal } from "./verification-modal";

type AuthMode = "sign-up" | "sign-in";

const copy = {
  "sign-up": {
    title: "Create your account",
    subtitle: "Start your language journey today ✨",
    action: "Sign Up",
    footer: "Already have an account?",
    link: "Log in",
    destination: "/sign-in" as const,
  },
  "sign-in": {
    title: "Welcome back",
    subtitle: "Continue your language journey ✨",
    action: "Sign In",
  },
};

function GoogleIcon() {
  return (
    <View className="relative h-[29px] w-[29px] items-center justify-center rounded-full border-[5px] border-l-[#34A853] border-r-[#4285F4] border-t-[#EA4335] border-b-[#FBBC05]">
      <View className="absolute -right-[5px] top-[8px] h-[5px] w-[13px] bg-[#4285F4]" />
      <View className="absolute -right-[6px] top-[2px] h-[8px] w-[8px] bg-white" />
    </View>
  );
}

export function AuthScreen({ mode }: { mode: AuthMode }) {
  const { authorize, authorizeWithEmail, sendEmailCode } = useAuth0();
  const { width } = useWindowDimensions();
  const compact = width < 360;
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verificationVisible, setVerificationVisible] = useState(false);
  const content = copy[mode];

  async function startEmailSignIn() {
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Enter a valid email address.");
      return;
    }

    setError(null);
    setPending(true);
    try {
      if (Platform.OS === "web") {
        await authorize({ connection: "email" });
        router.replace("/");
      } else {
        await sendEmailCode({ email: normalizedEmail, send: "code" });
        setEmail(normalizedEmail);
        setVerificationVisible(true);
      }
    } catch (cause) {
      if (!(cause instanceof WebAuthError && cause.type === WebAuthErrorCodes.USER_CANCELLED)) {
        setError(cause instanceof AuthError ? cause.message : "Could not send the code. Please try again.");
      }
    } finally {
      setPending(false);
    }
  }

  async function startGoogleSignIn() {
    setError(null);
    setPending(true);
    try {
      await authorize({ connection: socialConnections.Google });
      if (Platform.OS !== "web") {
        router.replace("/");
      }
    } catch (cause) {
      if (!(cause instanceof WebAuthError && cause.type === WebAuthErrorCodes.USER_CANCELLED)) {
        setError(cause instanceof Error ? cause.message : "Could not sign in with Google.");
      }
    } finally {
      setPending(false);
    }
  }

  function goBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/onboarding");
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className={`w-full max-w-[430px] flex-1 self-center pb-[20px] pt-[20px] ${compact ? "px-[18px]" : "px-[30px]"}`}>
            <Pressable
              accessibilityLabel="Go back"
              accessibilityRole="button"
              className="h-11 w-11 items-start justify-center active:opacity-60"
              onPress={goBack}
            >
              <View className="ml-[5px] h-[17px] w-[17px] rotate-45 border-b-[2.5px] border-l-[2.5px] border-[#0D1328]" />
            </Pressable>

            <Text className={`mt-[18px] font-poppins-semibold tracking-[-0.8px] text-[#0D1328] ${compact ? "text-[25px] leading-[38px]" : "text-[29px] leading-[42px]"}`}>
              {content.title}
            </Text>
            <Text className={`mt-[7px] font-poppins text-[#5C6782] ${compact ? "text-[15px] leading-[25px]" : "text-[17px] leading-[29px]"}`}>
              {content.subtitle}
            </Text>

            <View className="relative mt-[10px] h-[195px] items-center overflow-hidden">
              <StyledImage
                accessibilityLabel="Lingua fox waving"
                className="absolute -top-[34px] h-[250px] w-[250px]"
                contentFit="contain"
                source={images.mascotAuth}
              />
              <Text className="absolute left-[23%] top-[30px] font-poppins-bold text-[25px] text-[#FF9B0B]">✦</Text>
              <Text className="absolute right-[18%] top-[40px] font-poppins-bold text-[22px] text-[#67B1FF]">✦</Text>
              <Text className="absolute right-[22%] top-[82px] font-poppins-bold text-[21px] text-[#FFD03E]">✦</Text>
            </View>

            <View className="h-[76px] justify-center rounded-[18px] border border-[#E8EAF0] bg-white px-[17px]" style={{ borderCurve: "continuous" }}>
              <Text className="font-poppins text-[13px] leading-[19px] text-[#66718C]">Email</Text>
              <TextInput
                accessibilityLabel="Email"
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect={false}
                className="mt-[3px] font-poppins-medium text-[16px] leading-[26px] text-[#0D1328]"
                keyboardType="email-address"
                onChangeText={(value) => {
                  setEmail(value);
                  if (error) setError(null);
                }}
                placeholder="alex@gmail.com"
                placeholderTextColor="#A6AEBE"
                style={{ padding: 0 }}
                underlineColorAndroid="transparent"
                value={email}
              />
            </View>

            {error ? (
              <Text accessibilityRole="alert" className="mt-[8px] font-poppins text-[13px] leading-[19px] text-[#C93636]">
                {error}
              </Text>
            ) : null}

            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: pending }}
              className="mt-[18px] h-[57px] items-center justify-center rounded-[17px] border border-[#6446F7] bg-[#6141F7] active:opacity-90"
              disabled={pending}
              onPress={startEmailSignIn}
              style={{ backgroundImage: "linear-gradient(100deg, #5B3DF7, #7B59F8)", borderCurve: "continuous" }}
            >
              <Text className="font-poppins-semibold text-[19px] leading-[28px] text-white">
                {pending ? "Please wait..." : content.action}
              </Text>
            </Pressable>

            <View className="mt-[25px] flex-row items-center gap-[15px]">
              <View className="h-px flex-1 bg-[#E3E6ED]" />
              <Text className="font-poppins text-[14px] leading-[22px] text-[#6E7893]">or continue with</Text>
              <View className="h-px flex-1 bg-[#E3E6ED]" />
            </View>

            <View className="mt-[15px]">
              <Pressable
                accessibilityLabel="Continue with Google"
                accessibilityRole="button"
                accessibilityState={{ disabled: pending }}
                className={`h-[54px] flex-row items-center rounded-[17px] border border-[#EDF0F4] bg-white ${compact ? "px-[20px]" : "px-[33px]"}`}
                disabled={pending}
                onPress={startGoogleSignIn}
                style={{ borderCurve: "continuous" }}
              >
                <View className={`${compact ? "w-[39px]" : "w-[53px]"} items-start`}><GoogleIcon /></View>
                <Text className="font-poppins-medium text-[16px] leading-[24px] text-[#0D1328]">
                  Continue with Google
                </Text>
              </Pressable>
            </View>

            <View className="min-h-[45px] flex-1" />
            {mode === "sign-up" ? (
              <View className="min-h-[44px] flex-row flex-wrap items-center justify-center gap-x-[4px]">
                <Text className="font-poppins text-[15px] leading-[24px] text-[#64708D]">{copy["sign-up"].footer}</Text>
                <Link href={copy["sign-up"].destination} asChild>
                  <Pressable accessibilityRole="link" className="min-h-[44px] justify-center">
                    <Text className="font-poppins-semibold text-[15px] leading-[24px] text-[#5C3DF4]">{copy["sign-up"].link}</Text>
                  </Pressable>
                </Link>
              </View>
            ) : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <VerificationModal
        email={email.trim()}
        onClose={() => setVerificationVisible(false)}
        onVerify={(code) => authorizeWithEmail({ email: email.trim(), code })}
        visible={verificationVisible}
      />
    </SafeAreaView>
  );
}
