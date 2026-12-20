
import * as Notifications from "expo-notifications";

export function configureNotificationHandler(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export async function initializeNotifications(): Promise<boolean> {
  try {
    await Notifications.setNotificationChannelAsync("pending-sync", {
      name: "Pending Sync Records",
      importance: Notifications.AndroidImportance.DEFAULT,
    });

    const currentPermission = await Notifications.getPermissionsAsync();

    if (currentPermission.granted) {
      return true;
    }

    const permission = await Notifications.requestPermissionsAsync();

    return permission.granted;
  } catch (error) {
    console.error("[Notifications] Initialization failed:", error);
    return false;
  }
}
