import { images } from "../../constants/images";
import { StyledImage } from "@/components/styled-image";
import { useState } from "react";
import { useWindowDimensions, View } from "react-native";

type LessonArtworkProps = {
  lessonId?: string;
  height: number;
};

const REFERENCE_WIDTH = 546;
const REFERENCE_HEIGHT = 1452;
const CAFE_SCENE_TOP = 183;

export function LessonArtwork({ lessonId, height }: LessonArtworkProps) {
  const { width } = useWindowDimensions();
  const [imageFailed, setImageFailed] = useState(false);
  const isCafeScene = !lessonId || lessonId.includes("at-the-cafe");

  if (isCafeScene) {
    // The supplied artwork is a full-screen mockup. Crop its café scene to the card bounds.
    const sceneHeight = Math.min(height, Math.round((width * 273) / REFERENCE_WIDTH));
    return (
      <View className="w-full overflow-hidden bg-[#E8F4FD]" style={{ height: sceneHeight }}>
        <StyledImage
          accessibilityLabel="Fox sitting outside a café"
          contentFit="fill"
          pointerEvents="none"
          source={images.lessonCafeReference}
          style={{
            position: "absolute",
            top: -(width * CAFE_SCENE_TOP) / REFERENCE_WIDTH,
            width,
            height: (width * REFERENCE_HEIGHT) / REFERENCE_WIDTH,
          }}
        />
      </View>
    );
  }

  return (
    <View className="w-full overflow-hidden bg-[#EFF3FF]" style={{ height }}>
      <StyledImage
        accessibilityLabel={"Illustration for lesson " + lessonId}
        className="h-full w-full"
        contentFit="cover"
        onError={() => setImageFailed(true)}
        source={imageFailed ? images.palace : images.lessonCoverFor(lessonId)}
      />
    </View>
  );
}
