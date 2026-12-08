import { SymbolView, type SymbolViewProps } from "expo-symbols";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

const CIRCLE_SIZE = 50;
const TAB_HEIGHT = 72;
const INACTIVE_COLOR = "#7C86A2";

type TabIcons = {
  active: SymbolViewProps["name"];
  inactive: SymbolViewProps["name"];
};

const TAB_ICONS: Record<string, TabIcons> = {
  index: {
    active: { ios: "house.fill", android: "home", web: "home" },
    inactive: { ios: "house", android: "home", web: "home" },
  },
  learn: {
    active: { ios: "book.fill", android: "menu_book", web: "menu_book" },
    inactive: { ios: "book", android: "menu_book", web: "menu_book" },
  },
  "ai-teacher": {
    active: { ios: "face.smiling", android: "smart_toy", web: "smart_toy" },
    inactive: { ios: "face.smiling", android: "smart_toy", web: "smart_toy" },
  },
  chat: {
    active: { ios: "bubble.left.fill", android: "chat_bubble", web: "chat_bubble" },
    inactive: { ios: "bubble.left", android: "chat_bubble_outline", web: "chat_bubble_outline" },
  },
  profile: {
    active: { ios: "person.fill", android: "person", web: "person" },
    inactive: { ios: "person", android: "person_outline", web: "person_outline" },
  },
};

export function AnimatedTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
}: BottomTabBarProps) {
  const [rowWidth, setRowWidth] = useState(0);
  const previousWidth = useRef(0);
  const circleX = useSharedValue(0);
  const circleStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: circleX.get() }],
  }));

  useEffect(() => {
    if (!rowWidth) return;

    const slotWidth = rowWidth / state.routes.length;
    const destination = slotWidth * (state.index + 0.5) - CIRCLE_SIZE / 2;

    if (previousWidth.current !== rowWidth) {
      circleX.set(destination);
    } else {
      circleX.set(
        withTiming(destination, {
          duration: 240,
          easing: Easing.linear,
          reduceMotion: ReduceMotion.System,
        }),
      );
    }
    previousWidth.current = rowWidth;
  }, [circleX, rowWidth, state.index, state.routes.length]);

  const activeRoute = state.routes[state.index];
  const activeIcon = (TAB_ICONS[activeRoute?.name ?? "index"] ?? TAB_ICONS.index).active;

  return (
    <View
      className="rounded-t-[26px] border-t border-[#F0F1F6] bg-white"
      style={[styles.shadow, { paddingBottom: Math.max(insets.bottom, 8) }]}
    >
      <View
        className="mx-3 flex-row"
        onLayout={(event) => setRowWidth(event.nativeEvent.layout.width)}
        style={{ height: TAB_HEIGHT }}
      >
        {rowWidth > 0 ? (
          <Animated.View pointerEvents="none" style={[styles.activeCircle, circleStyle]}>
            <SymbolView name={activeIcon} size={27} tintColor="#FFFFFF" />
          </Animated.View>
        ) : null}
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const options = descriptors[route.key].options;
          const label = options.title ?? route.name;
          const icons = TAB_ICONS[route.name] ?? TAB_ICONS.index;

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityLabel={label}
              accessibilityState={{ selected: focused }}
              aria-selected={focused}
              className="flex-1 items-center justify-center"
              onPress={() => {
                const event = emitter.emit({
                  type: "tabPress",
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!focused && !event.defaultPrevented) {
                  navigateToTab(route.key);
                }
              }}
              onLongPress={() => emitter.emit({ type: "tabLongPress", target: route.key })}
              testID={`tab-${route.name}`}
            >
              {focused ? null : (
                <>
                  <SymbolView name={icons.inactive} size={26} tintColor={INACTIVE_COLOR} />
                  <Text
                    className="mt-1 font-poppins-medium text-[11px] leading-[16px] text-[#7C86A2]"
                    numberOfLines={1}
                  >
                    {label}
                  </Text>
                </>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  activeCircle: {
    position: "absolute",
    top: (TAB_HEIGHT - CIRCLE_SIZE) / 2,
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    backgroundColor: "#5B38F6",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  shadow: {
    shadowColor: "#0D1328",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 8,
  },
});
