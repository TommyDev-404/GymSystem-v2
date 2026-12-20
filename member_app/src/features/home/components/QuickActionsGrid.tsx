
import React, { useRef } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Animated,
} from "react-native";
import { ArrowUpRight } from "lucide-react-native";
import { theme } from "@/utils/theme";

interface QuickAction {
  label: string;
  description: string;
  icon: React.ComponentType<any>;
  color?: string;
  onPress: () => void;
}

interface QuickActionsGridProps {
  actions: QuickAction[];
}

export function QuickActionsGrid({ actions }: QuickActionsGridProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>QUICK ACTIONS</Text>

      <View style={styles.grid}>
        {actions.map((action, index) => (
          <QuickActionCard
            key={`${action.label}-${index}`}
            action={action}
          />
        ))}
      </View>
    </View>
  );
}

function QuickActionCard({ action }: { action: QuickAction }) {
  const scale = useRef(new Animated.Value(1)).current;
  const arrowX = useRef(new Animated.Value(0)).current;
  const arrowY = useRef(new Animated.Value(0)).current;
  const Icon = action.icon;

  const iconColor = action.color ?? theme.primaryLight;

  const handlePressIn = () => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 0.96,
        speed: 30,
        bounciness: 3,
        useNativeDriver: true,
      }),
      Animated.timing(arrowX, {
        toValue: 3,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.timing(arrowY, {
        toValue: -3,
        duration: 120,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handlePressOut = () => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        speed: 20,
        bounciness: 8,
        useNativeDriver: true,
      }),
      Animated.spring(arrowX, {
        toValue: 0,
        useNativeDriver: true,
      }),
      Animated.spring(arrowY, {
        toValue: 0,
        useNativeDriver: true,
      }),
    ]).start();
  };

  return (
    <Animated.View
      style={[
        styles.cardWrapper,
        { transform: [{ scale }] },
      ]}
    >
      <Pressable
        onPress={action.onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={({ pressed }) => [
          styles.card,
          pressed && styles.cardPressed,
        ]}
      >
        <View style={styles.cardHeader}>
          <Icon
            size={23}
            color={iconColor}
            strokeWidth={2}
          />

          <Animated.View
            style={{
              transform: [
                { translateX: arrowX },
                { translateY: arrowY },
              ],
            }}
          >
            <ArrowUpRight
              size={18}
              color={theme.textMuted}
              strokeWidth={1.8}
            />
          </Animated.View>
        </View>

        <View style={styles.cardContent}>
          <Text style={styles.label} numberOfLines={1}>
            {action.label}
          </Text>

          <Text style={styles.description} numberOfLines={2}>
            {action.description}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  title: {
    fontSize: 12,
    fontWeight: "800",
    color: theme.text,
    letterSpacing: 1,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  cardWrapper: {
    width: "48%",
    flexGrow: 1,
    flexBasis: "45%",
  },
  card: {
    minHeight: 132,
    justifyContent: "space-between",
    padding: 15,
    borderRadius: 16,
    backgroundColor: theme.card,
    borderWidth: 1,
    borderColor: theme.border,
  },
  cardPressed: {
    backgroundColor: theme.surface,
    borderColor: theme.borderStrong,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardContent: {
    gap: 5,
    marginTop: 18,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: theme.text,
    letterSpacing: -0.2,
  },
  description: {
    fontSize: 11,
    lineHeight: 16,
    color: theme.textMuted,
  },
});
