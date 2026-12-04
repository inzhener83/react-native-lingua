import { router } from "expo-router";
import { type ComponentRef, useRef, useState } from "react";
import { AuthError } from "react-native-auth0";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";

type VerificationModalProps = {
  email: string;
  visible: boolean;
  onClose: () => void;
  onVerify: (code: string) => Promise<unknown>;
};

function verificationErrorMessage(cause: unknown) {
  if (cause instanceof AuthError) {
    if (cause.code === "unauthorized_client") {
      return "Email code sign-in is not enabled for this app in Auth0.";
    }
    if (cause.code === "invalid_grant") {
      return "That code is incorrect or has expired. Request a new code and try again.";
    }
    return cause.message;
  }
  return cause instanceof Error ? cause.message : "Could not verify the code. Please try again.";
}

export function VerificationModal({ email, visible, onClose, onVerify }: VerificationModalProps) {
  const { width } = useWindowDimensions();
  const compact = width < 360;
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const verifyingRef = useRef(false);

  function handleCodeChange(value: string) {
    if (verifyingRef.current) return;
    const digits = value.replace(/\D/g, "").slice(0, 6);
    setCode(digits);
    if (error) setError(null);

    if (digits.length === 6) {
      void verifyCode(digits);
    }
  }

  async function verifyCode(digits: string) {
    if (verifyingRef.current) return;
    verifyingRef.current = true;
    setVerifying(true);
    try {
      await onVerify(digits);
      inputRef.current?.blur();
      onClose();
      router.replace("/");
    } catch (cause) {
      setError(verificationErrorMessage(cause));
    } finally {
      verifyingRef.current = false;
      setVerifying(false);
    }
  }

  function handleShow() {
    verifyingRef.current = false;
    setVerifying(false);
    setCode("");
    setError(null);
  }

  return (
    <Modal
      animationType="fade"
      onRequestClose={() => {
        if (!verifyingRef.current) onClose();
      }}
      onShow={handleShow}
      statusBarTranslucent
      transparent
      visible={visible}
    >
      <KeyboardAvoidingView behavior="padding" enabled={Platform.OS === "ios"} style={{ flex: 1 }}>
        <ScrollView
          className="flex-1 bg-[#0D1328]/55"
          contentContainerStyle={{
            alignItems: "center",
            flexGrow: 1,
            justifyContent: "center",
            paddingHorizontal: 24,
            paddingVertical: 16,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="w-full max-w-[390px] rounded-[28px] bg-white px-[25px] pb-[24px] pt-[24px]" style={{ borderCurve: "continuous" }}>
            <Pressable
              accessibilityLabel="Close verification"
              accessibilityRole="button"
              accessibilityState={{ disabled: verifying }}
              className="absolute right-[18px] top-[16px] h-11 w-11 items-center justify-center"
              disabled={verifying}
              onPress={onClose}
            >
              <Text className="font-poppins text-[29px] leading-[34px] text-[#6D7891]">×</Text>
            </Pressable>

            <View className="mb-[14px] h-[48px] w-[48px] items-center justify-center rounded-[16px] bg-[#F0ECFF]">
              <Text className="text-[25px]">✉</Text>
            </View>
            <Text className={`font-poppins-semibold text-[#0D1328] ${compact ? "text-[22px] leading-[31px]" : "text-[26px] leading-[36px]"}`}>
              Check your email
            </Text>
            <Text className="mt-[5px] font-poppins text-[15px] leading-[24px] text-[#64708B]">
              You&apos;ve received an email{email ? ` at ${email}` : ""}. Enter the 6-digit verification code below.
            </Text>

            <Text className="mt-[20px] font-poppins-medium text-[14px] leading-[22px] text-[#64708B]">
              Verification code
            </Text>
            <TextInput
              ref={inputRef}
              accessibilityLabel="6-digit verification code"
              autoComplete={Platform.OS === "android" ? "email-otp" : "one-time-code"}
              autoCorrect={false}
              className="mt-[7px] h-[62px] rounded-[16px] border-[1.5px] border-[#6A4AF6] bg-white font-poppins-bold text-[32px] text-[#0D1328]"
              keyboardType="number-pad"
              maxLength={6}
              onChangeText={handleCodeChange}
              selectionColor="#6A4AF6"
              style={{ textAlign: "center", textAlignVertical: "center", letterSpacing: 4, paddingHorizontal: 12, paddingVertical: 0 }}
              underlineColorAndroid="transparent"
              value={code}
            />
            {verifying ? (
              <Text className="mt-[8px] font-poppins text-[13px] leading-[19px] text-[#64708B]">
                Checking code...
              </Text>
            ) : null}
            {error ? (
              <Text accessibilityRole="alert" className="mt-[8px] font-poppins text-[13px] leading-[19px] text-[#C93636]">
                {error}
              </Text>
            ) : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}
