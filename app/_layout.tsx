import "../global.css";
import * as React from "react";
import { Stack } from "expo-router";
import { PortalHost } from "@rn-primitives/portal";
import { ThemeProvider, type Theme } from "@react-navigation/native";
import { NAV_THEME } from "../lib/themes";
import { useColorScheme } from "nativewind";
import * as Notifications from 'expo-notifications';

// Determine how notifications should behave when the app is in the foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,  // Show the drop-down banner
    shouldShowList: true,    // Show in Notification Center
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});


const LIGHT_THEME: Theme = {
  ...NAV_THEME.light,
};

const DARK_THEME: Theme = {
  ...NAV_THEME.dark,
};

export default function RootLayout() {
  const { colorScheme, setColorScheme } = useColorScheme();
  const [isColorSchemeLoaded, setIsColorSchemeLoaded] = React.useState(false);

  React.useEffect(() => {
    setIsColorSchemeLoaded(true);

    // Request permission from the user to send push notifications
    const requestPermissions = async () => {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      
      // If permission is not granted yet, ask the user
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      
      // If the user rejects the permission
      if (finalStatus !== 'granted') {
        console.log('Notification permission not granted!');
        return;
      }
    };

    requestPermissions();
    
  }, []);

  if (!isColorSchemeLoaded) {
    return null;
  }



  return (
    <ThemeProvider value={colorScheme === "dark" ? DARK_THEME : LIGHT_THEME}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="StoreScreen" />
      </Stack>
      <PortalHost />
    </ThemeProvider>
  );
}
