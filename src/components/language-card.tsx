import { StyledImage } from "@/components/styled-image";
import { images } from "../../constants/images";
import type { SupportedLanguage } from "../../types/learning";
import { Pressable, Text, View } from "react-native";

type LanguageCardProps = {
  language: SupportedLanguage;
  selected: boolean;
  disabled?: boolean;
  onPress: () => void;
};

export function LanguageCard({ language, selected, disabled, onPress }: LanguageCardProps) {
  return (
    <Pressable
      accessibilityLabel={`${language.name}, ${language.learnerCountMillions.toFixed(1)} million learners`}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected, disabled }}
      disabled={disabled}
      aria-checked={selected}
      className={`h-[80px] flex-row items-center rounded-[20px] px-[14px] ${
        selected
          ? "border-2 border-[#8F6AFF] bg-[#F8F7FF]"
          : "border border-[#F5F6F9] bg-white"
      }`}
      onPress={onPress}
    >
      <View className="mr-[16px] h-[40px] w-[40px] items-center justify-center overflow-hidden rounded-full border border-[#EDF0F5] bg-white">
        <StyledImage className="h-full w-full" contentFit="cover" source={images.languageFlags[language.code]} />
      </View>
      <View className="flex-1">
        <Text className="font-poppins-medium text-[17px] leading-[27px] text-lingua-text">
          {language.name}
        </Text>
        <Text className="font-poppins text-[14px] leading-[22px] text-[#667390]">
          {language.learnerCountMillions.toFixed(1)}M learners
        </Text>
      </View>
      {selected ? (
        <View className="h-[26px] w-[26px] items-center justify-center rounded-full border border-[#5430D6] bg-lingua-deep-purple">
          <Text className="-mt-[2px] font-poppins-semibold text-[19px] leading-[24px] text-white">
            ✓
          </Text>
        </View>
      ) : (
        <View className="mr-[8px] h-[11px] w-[11px] -rotate-45 border-b-2 border-r-2 border-[#667390]" />
      )}
    </Pressable>
  );
}
