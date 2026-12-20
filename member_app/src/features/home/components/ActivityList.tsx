
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import {
  Flame,
  Receipt,
  Trophy,
  Activity,
  Dumbbell,
  Tag,
  User,
  CreditCard,
} from "lucide-react-native";
import { theme } from "@/utils/theme";
import { EmptyState } from "@/components/shared/EmptyState";

interface ActivityItem {
  id?: string | number;
  type: string;
  name: string;
  action: string;
  time: string | Date;
}

interface ActivityListProps {
  activities: ActivityItem[];
}

function formatActivityDate(date: string | Date) {
  const activityDate = new Date(date);

  if (Number.isNaN(activityDate.getTime())) {
    return "Date unavailable";
  }

  return activityDate.toLocaleString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Manila",
  });
}

function getActivityIcon(type: string) {
  switch (type) {
    case "ATTENDANCE":
    case "CHECK_IN":
      return Flame;
    case "PAYMENT":
      return Receipt;
    case "MEMBERSHIP":
      return CreditCard;
    case "REWARD":
    case "REWARD_CLAIM":
      return Trophy;
    case "MEMBER":
      return User;
    case "PRICING":
      return Tag;
    case "WORKOUT":
      return Dumbbell;
    default:
      return Activity;
  }
}

function getActivityColor(type: string) {
  switch (type) {
    case "ATTENDANCE":
    case "CHECK_IN":
      return "#34D399";
    case "PAYMENT":
      return "#60A5FA";
    case "REWARD":
    case "REWARD_CLAIM":
      return "#FBBF24";
    case "MEMBERSHIP":
      return theme.primaryLight;
    case "WORKOUT":
      return "#A78BFA";
    case "MEMBER":
      return "#38BDF8";
    case "PRICING":
      return "#F97316";
    default:
      return theme.textMuted;
  }
}

export function ActivityList({ activities = [] }: ActivityListProps) {
  return (
    <View style={styles.container}>
      <View style={styles.sectionHeader}>
        <Text style={styles.title}>RECENT ACTIVITY</Text>
        <Text style={styles.count}>
          {activities.length} {activities.length === 1 ? "RECORD" : "RECORDS"}
        </Text>
      </View>

      {activities.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="No activity yet"
          subtitle="Your check-ins, workouts, payments, and rewards will appear here."
        />
      ) : (
        <View style={styles.list}>
          {activities.map((activity, index) => {
            const Icon = getActivityIcon(activity.type);
            const iconColor = getActivityColor(activity.type);

            return (
              <View
                key={activity.id ?? `${activity.type}-${activity.time}-${index}`}
                style={styles.card}
              >
                <View style={styles.cardHeader}>
                  <Icon
                    size={21}
                    color={iconColor}
                    strokeWidth={2}
                  />

                  <Text style={styles.category}>
                    {activity.type.replace(/_/g, " ")}
                  </Text>
                </View>

                <View style={styles.content}>
                  <Text style={styles.name} numberOfLines={1}>
                    {activity.name}
                  </Text>

                  <Text style={styles.action} numberOfLines={2}>
                    {activity.action}
                  </Text>
                </View>

                <Text style={styles.date}>
                  {formatActivityDate(activity.time)}
                </Text>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 12,
    fontWeight: "800",
    color: theme.text,
    letterSpacing: 1,
  },
  count: {
    fontSize: 10,
    fontWeight: "700",
    color: theme.textMuted,
    letterSpacing: 0.6,
  },
  list: {
    gap: 10,
  },
  card: {
    minHeight: 145,
    padding: 15,
    borderRadius: 16,
    backgroundColor: theme.card,
    borderWidth: 1,
    borderColor: theme.border,
    justifyContent: "space-between",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  category: {
    fontSize: 9,
    fontWeight: "700",
    color: theme.textMuted,
    letterSpacing: 0.8,
  },
  content: {
    gap: 5,
    marginTop: 17,
  },
  name: {
    fontSize: 14,
    fontWeight: "700",
    color: theme.text,
  },
  action: {
    fontSize: 12,
    lineHeight: 17,
    color: theme.textSub,
  },
  date: {
    marginTop: 13,
    fontSize: 10,
    fontWeight: "500",
    color: theme.textMuted,
  },
});
