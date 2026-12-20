
import { theme } from "@/utils/theme";
import { View, Text, StyleSheet } from "react-native";
import { Medal, CheckCircle2 } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";

interface Props {
  plan?: string;
  membership_start?: string;
  expiry?: string;
  membershipStatus?: string;
  engagementStatus?: string;
  points?: number;
}

const SAMPLE_DATA = {
  plan: "Premium Plan",
  membership_start: "2026-12-01T08:00:00+08:00",
  expiry: "2027-01-01T08:00:00+08:00",
  membershipStatus: "Active",
  engagementStatus: "ACTIVE",
  points: 750,
};

const formatDate = (value: string) => {
  if (!value || Number.isNaN(new Date(value).getTime())) return "—";

  return new Date(value).toLocaleDateString("en-PH", {
    timeZone: "Asia/Manila",
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
};

const formatTime = (value: string) => {
  if (!value || Number.isNaN(new Date(value).getTime())) return "—";

  return new Date(value).toLocaleTimeString("en-PH", {
    timeZone: "Asia/Manila",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

export function MembershipCard({
  plan = SAMPLE_DATA.plan,
  membership_start = SAMPLE_DATA.membership_start,
  expiry = SAMPLE_DATA.expiry,
  membershipStatus = SAMPLE_DATA.membershipStatus,
  points = SAMPLE_DATA.points,
}: Props) {
  const safePoints = Math.max(0, points);
  const currentProgress = safePoints % 1000;
  const progress = currentProgress / 10;
  const isExpired = membershipStatus === "Expired";

  return (
    <View style={styles.card}>
      <LinearGradient
        colors={[theme.primaryDark, theme.primary]}
        locations={[0, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Medal size={19} color="#FFFFFF" strokeWidth={1.8} />
            <Text style={styles.eyebrow}>MY MEMBERSHIP</Text>
          </View>

          <CheckCircle2
            size={21}
            color="#FFFFFF"
            fill="#FFFFFF"
            stroke={theme.primary}
            strokeWidth={2}
          />
        </View>

        <View style={styles.planContainer}>
          <Text style={styles.plan}>
            {isExpired ? "No Active Plan" : plan}
          </Text>

          <Text style={styles.planDescription}>
            {isExpired ? "No active subscription" : "Active Subscription"}
          </Text>
        </View>

        <View style={styles.membershipDetails}>
          <View style={styles.dateBlock}>
            <Text style={styles.dateLabel}>START DATE</Text>
            <Text style={styles.date}>{formatDate(membership_start)}</Text>
            <Text style={styles.time}>{formatTime(membership_start)}</Text>
          </View>

          <View style={styles.dateDivider} />

          <View style={styles.dateBlock}>
            <Text style={styles.dateLabel}>EXPIRY DATE</Text>
            <Text style={styles.date}>{formatDate(expiry)}</Text>
            <Text style={styles.time}>{formatTime(expiry)}</Text>
          </View>
        </View>

        <View style={styles.sectionDivider} />

        <View style={styles.pointsContainer}>
          <View style={styles.pointsHeader}>
            <View>
              <Text style={styles.pointsLabel}>YOUR POINTS</Text>
              <Text style={styles.pointsSubtitle}>
                NEXT REWARD MILESTONE
              </Text>
            </View>

            <Text style={styles.pointsValue}>
              {currentProgress.toLocaleString()}
              <Text style={styles.pointsMax}> / 1,000</Text>
            </Text>
          </View>

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${progress}%` },
              ]}
            />
          </View>

          <View style={styles.progressFooter}>
            <Text style={styles.progressHint}>
              {1000 - currentProgress} points to go
            </Text>

            <Text style={styles.progressPercent}>
              {Math.round(progress)}%
            </Text>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: theme.primary,
    borderWidth: 1,
    borderColor: "rgba(96, 165, 250, 0.4)",
    shadowColor: theme.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 6,
  },
  gradient: {
    padding: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    color: "#FFFFFF",
  },
  planContainer: {
    marginTop: 20,
  },
  plan: {
    fontSize: 28,
    fontWeight: "900",
    color: "#FFFFFF",
    letterSpacing: -0.8,
  },
  planDescription: {
    marginTop: 5,
    fontSize: 12,
    fontWeight: "300",
    color: "rgba(255, 255, 255, 0.8)",
  },
  membershipDetails: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 25,
    marginBottom: 22,
  },
  dateBlock: {
    flex: 1,
  },
  dateDivider: {
    width: 1,
    height: 42,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    marginHorizontal: 18,
  },
  dateLabel: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
    color: "#D1E8FC",
  },
  date: {
    marginTop: 7,
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  time: {
    marginTop: 3,
    fontSize: 11,
    color: "#D1E8FC",
  },
  sectionDivider: {
    height: 1,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
  },
  pointsContainer: {
    paddingTop: 18,
  },
  pointsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  pointsLabel: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1,
    color: "#FFFFFF",
  },
  pointsSubtitle: {
    marginTop: 5,
    fontSize: 9,
    fontWeight: "600",
    letterSpacing: 0.7,
    color: "#D1E8FC",
  },
  pointsValue: {
    fontSize: 19,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  pointsMax: {
    fontSize: 11,
    fontWeight: "500",
    color: "#D1E8FC",
  },
  progressTrack: {
    height: 5,
    marginTop: 14,
    borderRadius: 999,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
  },
  progressFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 7,
  },
  progressHint: {
    fontSize: 10,
    fontWeight: "500",
    color: "#D1E8FC",
  },
  progressPercent: {
    fontSize: 10,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
