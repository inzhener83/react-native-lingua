import { useFocusEffect } from "expo-router";
import { useCallback, useRef } from "react";

export function useFocusedOperation() {
  const generation = useRef(0);
  const focused = useRef(false);

  useFocusEffect(useCallback(() => {
    focused.current = true;
    generation.current += 1;
    return () => {
      focused.current = false;
      generation.current += 1;
    };
  }, []));

  return {
    capture: () => generation.current,
    isCurrent: (value: number) => focused.current && generation.current === value,
  };
}
