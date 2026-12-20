
import { View, Text, StyleSheet } from "react-native";
import { theme } from "@/utils/theme";

interface Stat {
  value?: number | string;
  label: string;
  color: string;
  icon: React.ComponentType<any>;
}

interface Props {
  stats: Stat[];
}

export function StatsRow({ stats }: Props) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>GYM ACTIVITY</Text>
        <Text style={styles.periodLabel}>THIS MONTH</Text>
      </View>

      <View style={styles.container}>
        {stats.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <View key={`${stat.label}-${index}`} style={styles.card}>
              <View
                style={[
                  styles.iconContainer,
                  { backgroundColor: `${stat.color}15` },
                ]}
              >
                <Icon
                  size={18}
                  color={stat.color}
                  strokeWidth={2}
                />
              </View>

              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={styles.value}
              >
                {stat.value ?? 0}
              </Text>

              <Text numberOfLines={1} style={styles.label}>
                {stat.label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1,
    color: theme.text,
  },
  periodLabel: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.7,
    color: theme.textMuted,
  },
  container: {
    flexDirection: "row",
    gap: 10,
  },
  card: {
    flex: 1,
    minWidth: 0,
    minHeight: 112,
    padding: 13,
    borderRadius: 16,
    backgroundColor: theme.card,
    borderWidth: 1,
    borderColor: theme.border,
    justifyContent: "space-between",
  },
  iconContainer: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  value: {
    marginTop: 12,
    fontSize: 23,
    fontWeight: "800",
    letterSpacing: -0.8,
    color: theme.text,
  },
  label: {
    marginTop: 3,
    fontSize: 11,
    fontWeight: "500",
    color: theme.textMuted,
  },
});
