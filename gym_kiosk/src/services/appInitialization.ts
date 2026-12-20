import FaceRecognitionModule from "../../modules/face-recognition/src/FaceRecognitionModule";
import { initializeDatabase } from "@/local_db/migrations";
import { registerPendingSyncTask } from "./background/pendingSyncTask";
import { initializeNotifications } from "./background/notificationSetup";

export async function initializeApp(): Promise<void> {
  const nativeDbInitialized = FaceRecognitionModule.initializeDatabase();

  if (!nativeDbInitialized) {
    throw new Error("Failed to initialize the scanner database.");
  }

  await initializeDatabase();

  const notificationsAllowed = await initializeNotifications();

  if (notificationsAllowed) {
    await registerPendingSyncTask();
  }
  
  console.log('Expo SQLite and Native SQLite database initialized successfully');
}