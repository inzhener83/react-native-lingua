import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export function TabPlaceholder({ title }: { title: string }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFFFFF" }} edges={["top", "left", "right"]}>
      <View className="flex-1 items-center justify-center">
        <Text className="font-poppins-semibold text-[22px] text-lingua-text">{title}</Text>
      </View>
    </SafeAreaView>
  );
}
