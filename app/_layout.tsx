import { AuthProvider, useAuth } from "@/store/auth-context";
import { Stack, useRouter, useSegments } from "expo-router";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { ActivityIndicator, PaperProvider } from "react-native-paper";
import { SafeAreaProvider } from "react-native-safe-area-context";

const RouteGuard = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const segments = useSegments();

  const { user, isLoadingUser } = useAuth();

  useEffect(() => {
    if (!isLoadingUser) {
      // wait until we know the auth state

      const inAuthGroup = segments[0] === "(auth)";

      if (inAuthGroup && user) {
        // User is logged in but visiting auth screen → kick to home
        router.replace("/");
      } else if (!inAuthGroup && !user) {
        // User not logged in but visiting a protected route → kick to auth
        router.replace("/(auth)/authScreen");
      }
    }
  }, [user, isLoadingUser, segments, router]);

  if (isLoadingUser) return <ActivityIndicator />;
  return <>{children}</>;
};

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <PaperProvider>
          <SafeAreaProvider>
            <RouteGuard>
              <Stack>
                <Stack.Screen name="(auth)" options={{ headerShown: false }} />
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              </Stack>
            </RouteGuard>
          </SafeAreaProvider>
        </PaperProvider>
      </AuthProvider>
    </GestureHandlerRootView>
  );
}
