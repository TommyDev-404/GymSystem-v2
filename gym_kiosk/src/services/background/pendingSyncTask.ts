
import * as TaskManager from "expo-task-manager";
import * as BackgroundTask from "expo-background-task";
import * as Notifications from "expo-notifications";
import * as Network from "expo-network";

import { getPendingRecordCount } from "@/local_db/repositories/stampingRepository";

const TASK_NAME = "PENDING_STAMP_SYNC_CHECK";

export async function checkPendingSync(): Promise<void> {
  try {
    console.log("[PendingSync] Checking pending records");

    const network = await Network.getNetworkStateAsync();

    if (
      network.isConnected !== true ||
      network.isInternetReachable !== true
    ) {
      console.log("[PendingSync] Internet unavailable");
      return;
    }

    const pendingCount = await getPendingRecordCount();

    console.log("[PendingSync] Pending records:", pendingCount);

    if (pendingCount <= 0) {
      console.log("[PendingSync] No pending records");
      return;
    }

    const permission = await Notifications.getPermissionsAsync();

    if (!permission.granted) {
      console.log("[PendingSync] Notification permission denied");
      return;
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Pending Synchronization", 
        body: `You have ${pendingCount} attendance records waiting to sync.`,
        data: {
          type: "PENDING_SYNC",
          screen: "pending-sync",
        },
        sound: "default",
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 1,
        channelId: "pending-sync",
      },
    });

    console.log("[PendingSync] Notification scheduled");
  } catch (error) {
    console.error("[PendingSync] Check failed:", error);
  }
}

// Background task definition must be at module scope.
TaskManager.defineTask(TASK_NAME, async () => {
  try {
    console.log("[PendingSync] Background task started");

    await checkPendingSync();

    return BackgroundTask.BackgroundTaskResult.Success;
  } catch (error) {
    console.error("[PendingSync] Background task failed:", error);

    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});

export async function registerPendingSyncTask(): Promise<void> {
  try {
    const isAvailable = await TaskManager.isAvailableAsync();
    const status = await BackgroundTask.getStatusAsync();

    const isRegistered = await TaskManager.isTaskRegisteredAsync(
      TASK_NAME,
    );

    console.log("[PendingSync] Available:", isAvailable);
    console.log("[PendingSync] Status:", status);
    console.log("[PendingSync] Registered:", isRegistered);

    if (
      !isAvailable ||
      status !== BackgroundTask.BackgroundTaskStatus.Available
    ) {
      console.log("[PendingSync] Background task unavailable");
      return;
    }

    if (!isRegistered) {
      await BackgroundTask.registerTaskAsync(TASK_NAME, {
        minimumInterval: 15,
      });

      console.log("[PendingSync] Background task registered");
    }
  } catch (error) {
    console.error("[PendingSync] Registration failed:", error);
  }
}

export async function unregisterPendingSyncTask(): Promise<void> {
  try {
    const isRegistered = await TaskManager.isTaskRegisteredAsync(
      TASK_NAME,
    );

    if (isRegistered) {
      await BackgroundTask.unregisterTaskAsync(TASK_NAME);
      console.log("[PendingSync] Background task unregistered");
    }
  } catch (error) {
    console.error("[PendingSync] Unregistration failed:", error);
  }
}
