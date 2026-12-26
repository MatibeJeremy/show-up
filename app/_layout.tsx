import { Stack, usePathname } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ProfileProvider, useProfile } from "../lib/profile";
import ScreenSkeleton, { useRouteLoading } from ".././components/ScreenSkeleton";

SplashScreen.preventAutoHideAsync().catch(() => {});

function RootNavigator() {
  const { profile, loading } = useProfile();

  useEffect(() => {
    if (!loading) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [loading]);

  if (loading) return null;
  const hasProfile = Boolean(profile?.name);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: "#050706" },
      }}
    >
      <Stack.Protected guard={hasProfile} redirectTo="/onboarding">
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="workout" options={{ presentation: "modal" }} />
      </Stack.Protected>
      <Stack.Protected guard={!hasProfile}>
        <Stack.Screen name="onboarding" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const routeLoading = useRouteLoading(usePathname());

  return (
    <SafeAreaProvider>
      <ProfileProvider>
        {routeLoading && <ScreenSkeleton />}
        <RootNavigator />
      </ProfileProvider>
      <StatusBar style="light" />
    </SafeAreaProvider>
  );
}
