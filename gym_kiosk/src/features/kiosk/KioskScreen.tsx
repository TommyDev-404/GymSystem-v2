
import { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  useWindowDimensions,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react-native";

type AttendanceMode = "check-in" | "check-out";
type KioskPhase = "home" | "success" | "error";

export default function KioskScreen() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();

  const isTablet = width >= 768;
  const isCompact = height < 650;

  const [time, setTime] = useState(new Date());
  const [mode, setMode] = useState<AttendanceMode | null>(null);
  const [phase, setPhase] = useState<KioskPhase>("home");
  const [memberName, setMemberName] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (phase === "home") return;

    const timeout = setTimeout(resetKiosk, 5000);
    return () => clearTimeout(timeout);
  }, [phase]);

  function resetKiosk() {
    setPhase("home");
    setMode(null);
    setMemberName("");
    setMessage("");
  }

  function handleSelectMode(selectedMode: AttendanceMode) {
    setMode(selectedMode);

    router.push({
      pathname: "/(app)/scan",
      params: {
        mode: selectedMode,
      },
    });
  }

  const formattedTime = time.toLocaleTimeString("en-PH", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  const formattedDate = time.toLocaleDateString("en-PH", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#080D18" />

      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.brand}>
            <View style={styles.brandIcon}>
              <UserRound size={23} color="#38BDF8" strokeWidth={2.2} />
            </View>

            <Text style={styles.brandName}>IRON GYM</Text>
          </View>

          <View style={styles.headerStatus}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>ATTENDANCE KIOSK</Text>
          </View>
        </View>

        {phase === "home" && (
          <View style={styles.homeContent}>
            <View style={styles.welcomeSection}>
              <Text style={styles.welcomeTitle}>
                Welcome to{" "}
                <Text style={styles.titleAccent}>Iron Gym.</Text>
              </Text>

              <Text style={styles.welcomeDescription}>
                Select an option to record your attendance.
              </Text>
            </View>

            <View style={styles.clockSection}>
              <Text style={styles.clock}>{formattedTime}</Text>
              <Text style={styles.date}>{formattedDate}</Text>
            </View>

            <View
              style={[
                styles.actionContainer,
                isTablet && styles.actionContainerTablet,
                isCompact && styles.actionContainerCompact,
              ]}
            >
              <Pressable
                onPress={() => handleSelectMode("check-in")}
                style={({ pressed }) => [
                  styles.actionCard,
                  styles.checkInCard,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.actionIconGreen}>
                  <ArrowDownLeft
                    size={32}
                    color="#080D18"
                    strokeWidth={2.5}
                  />
                </View>

                <View>
                  <Text style={styles.actionTitleDark}>CHECK IN</Text>
                  <Text style={styles.actionDescriptionDark}>
                    Start your workout
                  </Text>
                </View>

                <View style={styles.cardDividerDark} />

                <Text style={styles.actionHintDark}>TAP TO CONTINUE</Text>
              </Pressable>

              <Pressable
                onPress={() => handleSelectMode("check-out")}
                style={({ pressed }) => [
                  styles.actionCard,
                  styles.checkOutCard,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.actionIconDark}>
                  <ArrowUpRight
                    size={32}
                    color="#38BDF8"
                    strokeWidth={2.5}
                  />
                </View>

                <View>
                  <Text style={styles.actionTitleLight}>CHECK OUT</Text>
                  <Text style={styles.actionDescriptionLight}>
                    End your workout
                  </Text>
                </View>

                <View style={styles.cardDividerLight} />

                <Text style={styles.actionHintLight}>TAP TO CONTINUE</Text>
              </Pressable>
            </View>

            <View style={styles.securityFooter}>
              <ShieldCheck size={16} color="#64748B" />
              <Text style={styles.securityText}>
                Secure facial recognition
              </Text>
            </View>
          </View>
        )}

        {phase === "success" && (
          <View style={styles.centerContent}>
            <View style={styles.successIcon}>
              <Check size={46} color="#080D18" strokeWidth={3} />
            </View>

            <Text style={styles.phaseLabel}>ATTENDANCE RECORDED</Text>
            <Text style={styles.phaseTitle}>SUCCESS!</Text>

            <Text style={styles.memberName}>{memberName}</Text>

            <Text style={styles.phaseDescription}>
              {mode === "check-in"
                ? "Your check-in has been recorded."
                : "Your check-out has been recorded."}
            </Text>

            <Text style={styles.resetHint}>
              Returning to home screen...
            </Text>
          </View>
        )}

        {phase === "error" && (
          <View style={styles.centerContent}>
            <View style={styles.errorIcon}>
              <X size={42} color="#F8FAFC" strokeWidth={3} />
            </View>

            <Text style={styles.phaseTitle}>UNABLE TO CONTINUE</Text>

            <Text style={styles.phaseDescription}>
              {message || "We couldn't verify your attendance."}
            </Text>

            <Pressable style={styles.retryButton} onPress={resetKiosk}>
              <Text style={styles.retryButtonText}>TRY AGAIN</Text>
            </Pressable>
          </View>
        )}

        <View style={styles.footer}>
          <Text style={styles.footerText}>IRON GYM</Text>
          <Text style={styles.footerText}>MEMBER ATTENDANCE</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#080D18",
  },
  container: {
    flex: 1,
    paddingHorizontal: 28,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: "#080D18",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#1E293B",
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  brandIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#111827",
    borderWidth: 1,
    borderColor: "#334155",
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: {
    color: "#F8FAFC",
    fontSize: 18,
    fontWeight: "900",
    letterSpacing: 1.5,
  },
  headerStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#38BDF8",
  },
  statusText: {
    color: "#64748B",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },
  homeContent: {
    flex: 1,
    width: "100%",
    maxWidth: 1000,
    alignSelf: "center",
    justifyContent: "center",
  },
  welcomeSection: {
    alignItems: "center",
  },
  welcomeTitle: {
    color: "#F8FAFC",
    fontSize: 32,
    fontWeight: "800",
    letterSpacing: -1,
    textAlign: "center",
  },
  titleAccent: {
    color: "#38BDF8",
  },
  welcomeDescription: {
    color: "#94A3B8",
    fontSize: 14,
    marginTop: 10,
    textAlign: "center",
  },
  clockSection: {
    alignItems: "center",
    marginTop: 28,
    marginBottom: 32,
  },
  clock: {
    color: "#F8FAFC",
    fontSize: 40,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
    letterSpacing: 1,
  },
  date: {
    color: "#64748B",
    fontSize: 13,
    marginTop: 6,
  },
  actionContainer: {
    gap: 16,
  },
  actionContainerTablet: {
    flexDirection: "row",
  },
  actionContainerCompact: {
    gap: 12,
  },
  actionCard: {
    flex: 1,
    minHeight: 210,
    borderRadius: 18,
    padding: 24,
    justifyContent: "space-between",
  },
  checkInCard: {
    backgroundColor: "#38BDF8",
  },
  checkOutCard: {
    backgroundColor: "#111827",
    borderWidth: 1,
    borderColor: "#334155",
  },
  pressed: {
    opacity: 0.82,
  },
  actionIconGreen: {
    width: 52,
    height: 52,
    borderRadius: 15,
    backgroundColor: "rgba(8,13,24,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  actionIconDark: {
    width: 52,
    height: 52,
    borderRadius: 15,
    backgroundColor: "#1E293B",
    alignItems: "center",
    justifyContent: "center",
  },
  actionTitleDark: {
    color: "#080D18",
    fontSize: 30,
    fontWeight: "900",
    letterSpacing: -0.8,
  },
  actionTitleLight: {
    color: "#F8FAFC",
    fontSize: 30,
    fontWeight: "900",
    letterSpacing: -0.8,
  },
  actionDescriptionDark: {
    color: "rgba(8,13,24,0.7)",
    fontSize: 14,
    marginTop: 5,
  },
  actionDescriptionLight: {
    color: "#94A3B8",
    fontSize: 14,
    marginTop: 5,
  },
  cardDividerDark: {
    height: 1,
    backgroundColor: "rgba(8,13,24,0.15)",
    marginTop: 12,
  },
  cardDividerLight: {
    height: 1,
    backgroundColor: "#334155",
    marginTop: 12,
  },
  actionHintDark: {
    color: "rgba(8,13,24,0.65)",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.3,
    marginTop: 12,
  },
  actionHintLight: {
    color: "#94A3B8",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.3,
    marginTop: 12,
  },
  securityFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 26,
  },
  securityText: {
    color: "#64748B",
    fontSize: 12,
  },
  centerContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  phaseLabel: {
    color: "#38BDF8",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 2.5,
    marginBottom: 12,
    textAlign: "center",
  },
  phaseTitle: {
    color: "#F8FAFC",
    fontSize: 32,
    fontWeight: "900",
    textAlign: "center",
  },
  phaseDescription: {
    color: "#94A3B8",
    fontSize: 15,
    textAlign: "center",
    marginTop: 12,
    lineHeight: 23,
  },
  successIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "#38BDF8",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
  },
  memberName: {
    color: "#F8FAFC",
    fontSize: 27,
    fontWeight: "800",
    marginTop: 14,
    textAlign: "center",
  },
  resetHint: {
    color: "#64748B",
    fontSize: 12,
    marginTop: 28,
  },
  errorIcon: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "#1E293B",
    borderWidth: 1,
    borderColor: "#475569",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 26,
  },
  retryButton: {
    backgroundColor: "#38BDF8",
    borderRadius: 12,
    paddingHorizontal: 30,
    paddingVertical: 17,
    marginTop: 28,
  },
  retryButtonText: {
    color: "#080D18",
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#1E293B",
  },
  footerText: {
    color: "#475569",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
  },
});
