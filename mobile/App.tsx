import { StatusBar } from "expo-status-bar";
import * as Notifications from "expo-notifications";
import { useEffect } from "react";
import { Platform, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

import { TaskBoard } from "./src/components/TaskBoard";
import { useTaskBoard } from "./src/hooks/useTaskBoard";
import { theme } from "./src/theme";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false
  })
});

async function scheduleDailyReminder() {
  try {
    const settings = await Notifications.getPermissionsAsync();
    let granted = settings.granted || settings.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
    if (!granted) {
      const request = await Notifications.requestPermissionsAsync();
      granted = request.granted || request.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
    }
    if (!granted) {
      return;
    }
    await Notifications.cancelAllScheduledNotificationsAsync();
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Plan tomorrow with Task Orbit",
        body: "What should go on tomorrow's board? Capture it now while it's fresh.",
        data: { type: "daily-check-in" }
      },
      trigger: {
        hour: 21,
        minute: 0,
        repeats: true
      }
    });
  } catch (error) {
    console.warn("Unable to schedule nightly reminder", error);
  }
}

export default function App() {
  const board = useTaskBoard();

  useEffect(() => {
    scheduleDailyReminder();
  }, []);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <StatusBar style={Platform.OS === "ios" ? "light" : "auto"} />
        <View style={{ flex: 1 }}>
          <TaskBoard {...board} />
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
