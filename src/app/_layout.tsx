import "../../global.css";

import { Stack } from "expo-router";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { Auth0Provider } from "react-native-auth0";
import { auth0Config } from "@/lib/auth0";
import { AnalyticsTracker } from "@/components/analytics-tracker";
import { StorageRecovery } from "@/components/storage-recovery";
import { StreamConnection } from "@/components/stream-connection";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    "Poppins-Regular": require("../../assets/fonts/Poppins-Regular.ttf"),
    "Poppins-Medium": require("../../assets/fonts/Poppins-Medium.ttf"),
    "Poppins-SemiBold": require("../../assets/fonts/Poppins-SemiBold.ttf"),
    "Poppins-Bold": require("../../assets/fonts/Poppins-Bold.ttf"),
  });

  useEffect(() => {
    if (fontError) {
      console.warn("Could not load app fonts:", fontError);
    }
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <Auth0Provider domain={auth0Config.domain} clientId={auth0Config.clientId}>
      <AnalyticsTracker />
      <StreamConnection>
        <Stack screenOptions={{ headerShown: false }} />
      </StreamConnection>
      <StorageRecovery />
    </Auth0Provider>
  );
}
