
import { useCallback, useRef, useState } from "react";
import { StatusBar } from "expo-status-bar";
import {
  router,
  useFocusEffect,
  useLocalSearchParams,
} from "expo-router";
import {
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useCameraPermissions } from "expo-camera";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ScanFace,
  ShieldCheck,
  Camera,
  Settings,
} from "lucide-react-native";
import Toast from "react-native-toast-message";

import ScannerCamera from "./components/ScannerCamera";
import { useScannerSounds } from "./hook/useScannerSounds";
import type {
  ScannerStatus,
  StudentRecognizedEvent,
  ScannerStateEvent,
} from "./types/scannerTypes";

type AttendanceMode = "check-in" | "check-out";

const NO_FACE_TIMEOUT_MS = 5000;

export default function FaceScannerScreen() {
  const insets = useSafeAreaInsets();
  const { playSuccessStamped } = useScannerSounds();

  const { mode } = useLocalSearchParams<{ mode: AttendanceMode }>();

  const [permission, requestPermission] = useCameraPermissions();
  const [isFocused, setIsFocused] = useState(false);
  const [scannerStatus, setScannerStatus] = useState<ScannerStatus>("ready");
  const [recognizedStudent, setRecognizedStudent] = useState("");

  const resetTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const noDetectionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recognitionLockRef = useRef(false);

  const attendanceMode: AttendanceMode =
    mode === "check-out" ? "check-out" : "check-in";

  const isCheckIn = attendanceMode === "check-in";
  const hasCameraPermission = permission?.granted === true;
  const isCameraEnabled = isFocused && hasCameraPermission;

  const clearResetTimeout = useCallback(() => {
    if (resetTimeoutRef.current) {
      clearTimeout(resetTimeoutRef.current);
      resetTimeoutRef.current = null;
    }
  }, []);

  const resetScanner = useCallback(() => {
    clearResetTimeout();

    resetTimeoutRef.current = setTimeout(() => {
      recognitionLockRef.current = false;
      setScannerStatus("ready");
      setRecognizedStudent("");
      resetTimeoutRef.current = null;
    }, 2500);
  }, [clearResetTimeout]);

  const handleStudentRecognized = useCallback(
    async (event: StudentRecognizedEvent) => {
      if (recognitionLockRef.current || !isCameraEnabled) return;

      const { studentId } = event.nativeEvent;

      if (!studentId) return;

      recognitionLockRef.current = true;

      setScannerStatus("processing");
      setRecognizedStudent(studentId);

      try {
        // Connect your gym attendance repository here.
        // Use attendanceMode to determine check-in or check-out.

        playSuccessStamped();

        setScannerStatus("success");

        Toast.show({
          type: "success",
          text1: "Face Recognized",
          text2: `${studentId} successfully identified.`,
          position: "top",
          visibilityTime: 2200,
          topOffset: 60,
        });

        resetScanner();
      } catch (error) {
        console.error("Attendance recognition failed:", error);

        setScannerStatus("error");

        Toast.show({
          type: "error",
          text1: "Recognition Failed",
          text2: "Unable to process your attendance.",
          position: "top",
          visibilityTime: 2200,
          topOffset: 60,
        });

        resetScanner();
      }
    },
    [isCameraEnabled, attendanceMode, playSuccessStamped, resetScanner],
  );

  const handlePermissionRequest = useCallback(async () => {
    try {
      await requestPermission();
    } catch (error) {
      console.error("Camera permission request failed:", error);

      Toast.show({
        type: "error",
        text1: "Permission Error",
        text2: "Unable to request camera permission.",
        position: "top",
      });
    }
  }, [requestPermission]);

  const handleOpenSettings = useCallback(async () => {
    try {
      await Linking.openSettings();
    } catch (error) {
      console.error("Unable to open settings:", error);

      Toast.show({
        type: "error",
        text1: "Unable to Open Settings",
        text2: "Please open your device settings manually.",
        position: "top",
      });
    }
  }, []);

  const clearNoDetectionTimeout = useCallback(() => {
    if (noDetectionTimeoutRef.current) {
      clearTimeout(noDetectionTimeoutRef.current);
      noDetectionTimeoutRef.current = null;
    }
  }, []);

  const handleScannerState = useCallback(
    (event: ScannerStateEvent) => {
      if (!isCameraEnabled) return;

      const { state } = event.nativeEvent;

      if (state === "NO_FACE") {
        if (noDetectionTimeoutRef.current) return;

        noDetectionTimeoutRef.current = setTimeout(() => {
          noDetectionTimeoutRef.current = null;

          Toast.show({
            type: "info",
            text1: "Scanner Timeout",
            text2: "No face detected. Returning to the previous screen.",
            position: "top",
            visibilityTime: 1800,
          });

          router.back();
        }, NO_FACE_TIMEOUT_MS);

        return;
      }

      clearNoDetectionTimeout();
    },
    [isCameraEnabled, clearNoDetectionTimeout],
  );

  useFocusEffect(
    useCallback(() => {
      setIsFocused(true);
      setScannerStatus("ready");
      setRecognizedStudent("");
      recognitionLockRef.current = false;

      clearResetTimeout();
      clearNoDetectionTimeout();

      return () => {
        setIsFocused(false);
        recognitionLockRef.current = true;

        clearResetTimeout();
        clearNoDetectionTimeout();
      };
    }, [clearResetTimeout, clearNoDetectionTimeout]),
  );

  const statusText =
    scannerStatus === "processing"
      ? "Verifying member..."
      : scannerStatus === "success"
        ? "Face recognized"
        : scannerStatus === "error"
          ? "Recognition failed"
          : "Position your face in the frame";

  const statusColor =
    scannerStatus === "success"
      ? "#38BDF8"
      : scannerStatus === "error"
        ? "#F87171"
        : "#94A3B8";

  return (
    <View style={styles.safeArea}>
      <StatusBar style="light" />

      <View
        style={[
          styles.container,
          {
            paddingTop: insets.top + 8,
            paddingBottom: insets.bottom + 8,
            paddingLeft: Math.max(insets.left, 18),
            paddingRight: Math.max(insets.right, 18),
          },
        ]}
      >
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <ChevronLeft size={23} color="#F8FAFC" />
          </Pressable>

          <View style={styles.actionInfo}>
            <View style={styles.actionLabel}>
              {isCheckIn ? (
                <ArrowDownLeft size={15} color="#38BDF8" />
              ) : (
                <ArrowUpRight size={15} color="#38BDF8" />
              )}

              <Text style={styles.actionText}>
                {isCheckIn ? "MEMBER CHECK-IN" : "MEMBER CHECK-OUT"}
              </Text>
            </View>

            <Text style={styles.headingTitle}>
              {isCheckIn ? "Ready to train?" : "Workout complete?"}
            </Text>
          </View>

          <View style={styles.liveIndicator}>
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor:
                    scannerStatus === "error" ? "#F87171" : "#38BDF8",
                },
              ]}
            />
            <Text style={styles.liveText}>
              {scannerStatus === "error" ? "ERROR" : "LIVE"}
            </Text>
          </View>
        </View>

        <View style={styles.cameraContainer}>
          {permission?.granted && (
            <ScannerCamera
              enabled={isCameraEnabled}
              onStudentRecognized={handleStudentRecognized}
              onScannerState={handleScannerState}
              placeholderTitle="Camera unavailable"
              placeholderMessage="Check your camera permission and try again."
            />
          )}

          {!permission && (
            <View style={styles.permissionOverlay}>
              <Camera size={34} color="#38BDF8" />

              <Text style={styles.permissionTitle}>
                Checking Camera
              </Text>

              <Text style={styles.permissionMessage}>
                Please wait while we check camera availability.
              </Text>
            </View>
          )}

          {permission && !hasCameraPermission && (
            <View style={styles.permissionOverlay}>
              <View style={styles.permissionIcon}>
                <Camera size={32} color="#38BDF8" />
              </View>

              <Text style={styles.permissionTitle}>
                Camera Access Required
              </Text>

              <Text style={styles.permissionMessage}>
                Allow camera access to recognize gym members and
                process their attendance.
              </Text>

              {permission.canAskAgain ? (
                <Pressable
                  onPress={handlePermissionRequest}
                  style={({ pressed }) => [
                    styles.permissionButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Camera size={16} color="#080D18" />

                  <Text style={styles.permissionButtonText}>
                    Allow Camera Access
                  </Text>
                </Pressable>
              ) : (
                <Pressable
                  onPress={handleOpenSettings}
                  style={({ pressed }) => [
                    styles.permissionButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Settings size={16} color="#080D18" />

                  <Text style={styles.permissionButtonText}>
                    Open Settings
                  </Text>
                </Pressable>
              )}
            </View>
          )}

          {scannerStatus === "success" && (
            <View style={styles.recognitionOverlay}>
              <View style={styles.recognitionIcon}>
                <Check
                  size={38}
                  color="#080D18"
                  strokeWidth={3}
                />
              </View>

              <Text style={styles.recognitionTitle}>
                MEMBER RECOGNIZED
              </Text>

              <Text style={styles.recognitionStudent}>
                {recognizedStudent}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.bottomSection}>
          <View style={styles.scannerStatus}>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: statusColor },
              ]}
            />

            <Text
              style={[
                styles.scannerStatusText,
                { color: statusColor },
              ]}
            >
              {!hasCameraPermission
                ? "Waiting for camera permission"
                : statusText}
            </Text>
          </View>

          <View style={styles.instruction}>
            <ScanFace size={18} color="#38BDF8" />

            <Text style={styles.instructionText}>
              Look directly at the camera and keep your face visible.
            </Text>
          </View>

          <View style={styles.securityFooter}>
            <ShieldCheck size={14} color="#64748B" />

            <Text style={styles.securityText}>
              Secure facial recognition
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#080D18",
  },
  container: {
    flex: 1,
    backgroundColor: "#080D18",
    gap: 14,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    minHeight: 54,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#1E293B",
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "#111827",
    borderWidth: 1,
    borderColor: "#334155",
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.7,
  },
  actionInfo: {
    flex: 1,
    gap: 4,
  },
  actionLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  actionText: {
    color: "#38BDF8",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.4,
  },
  headingTitle: {
    color: "#F8FAFC",
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  liveIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 100,
    backgroundColor: "#111827",
    borderWidth: 1,
    borderColor: "#1E293B",
  },
  liveText: {
    color: "#94A3B8",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#38BDF8",
  },
  cameraContainer: {
    flex: 1,
    width: "100%",
    minHeight: 300,
    borderRadius: 22,
    overflow: "hidden",
    backgroundColor: "#111827",
    borderWidth: 1,
    borderColor: "#334155",
    position: "relative",
  },
  permissionOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "#111827",
    alignItems: "center",
    justifyContent: "center",
    padding: 28,
    gap: 14,
    zIndex: 10,
  },
  permissionIcon: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "#1E293B",
    borderWidth: 1,
    borderColor: "#334155",
    alignItems: "center",
    justifyContent: "center",
  },
  permissionTitle: {
    color: "#F8FAFC",
    fontSize: 19,
    fontWeight: "800",
    textAlign: "center",
  },
  permissionMessage: {
    color: "#94A3B8",
    fontSize: 12,
    textAlign: "center",
    lineHeight: 19,
    maxWidth: 280,
  },
  permissionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    backgroundColor: "#38BDF8",
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 12,
    marginTop: 8,
  },
  permissionButtonText: {
    color: "#080D18",
    fontSize: 12,
    fontWeight: "900",
  },
  recognitionOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(8,13,24,0.9)",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    zIndex: 5,
  },
  recognitionIcon: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "#38BDF8",
    alignItems: "center",
    justifyContent: "center",
  },
  recognitionTitle: {
    color: "#38BDF8",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 2,
  },
  recognitionStudent: {
    color: "#F8FAFC",
    fontSize: 20,
    fontWeight: "800",
  },
  bottomSection: {
    gap: 10,
    paddingTop: 2,
  },
  scannerStatus: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 5,
  },
  scannerStatusText: {
    fontSize: 12,
    fontWeight: "700",
  },
  instruction: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    paddingVertical: 8,
  },
  instructionText: {
    color: "#94A3B8",
    fontSize: 11,
    textAlign: "center",
  },
  securityFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingTop: 4,
  },
  securityText: {
    color: "#64748B",
    fontSize: 10,
  },
});
