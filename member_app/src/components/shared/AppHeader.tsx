
import { theme } from "@/utils/theme";
import { router } from "expo-router";
import { Bell, UserRound } from "lucide-react-native";
import { memo, useCallback } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface AppHeaderProps {
  pathname: string;
  onProfilePress?: () => void;
}

function AppHeader({
  pathname,
  onProfilePress,
}: AppHeaderProps) {
  const handleProfilePress = useCallback(() => {
    if (onProfilePress) {
      onProfilePress();
    } else {
      router.push("/(app)/profile");
    }
  }, [onProfilePress]);

  const handleNotificationPress = useCallback(() => {
    router.push("/(app)/notifications");
  }, []);

  return (
    <View style={styles.header}>
      <View style={styles.brandContainer}>
        <View style={styles.brandMark}>
          <Text style={styles.brandMarkText}>I</Text>
        </View>

        <View style={styles.brandTextContainer}>
          <Text style={styles.gymName}>IRON GYM</Text>
          <Text style={styles.brandSubtitle}>FITNESS CLUB</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          onPress={handleNotificationPress}
          hitSlop={8}
          style={({ pressed }) => [
            styles.notificationButton,
            pressed && styles.pressed,
          ]}
        >
          <Bell
            size={21}
            color={theme.textSub}
            strokeWidth={1.9}
          />

          <View style={styles.notificationDot} />
        </Pressable>

        <Pressable
          onPress={handleProfilePress}
          hitSlop={8}
          style={({ pressed }) => [
            styles.profileButton,
            pressed && styles.pressed,
          ]}
        >
          <UserRound
            size={19}
            color={theme.primary}
            strokeWidth={2}
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 68,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    backgroundColor: "#05080F",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.border,
  },

  brandContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },

  brandMark: {
    width: 37,
    height: 37,
    borderRadius: 11,
    backgroundColor: theme.primary,
    alignItems: "center",
    justifyContent: "center",
  },

  brandMarkText: {
    color: "#05080F",
    fontSize: 24,
    fontWeight: "900",
    fontStyle: "italic",
  },

  brandTextContainer: {
    gap: 2,
  },

  gymName: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 1.4,
  },

  brandSubtitle: {
    color: theme.textMuted,
    fontSize: 9,
    fontWeight: "600",
    letterSpacing: 2,
  },

  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  notificationButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
  },

  notificationDot: {
    position: "absolute",
    top: 8,
    right: 9,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#EF4444",
    borderWidth: 1,
    borderColor: "#05080F",
  },

  profileButton: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: "#151C29",
    borderWidth: 1,
    borderColor: "#293244",
    alignItems: "center",
    justifyContent: "center",
  },

  pressed: {
    opacity: 0.65,
  },
});

export default memo(AppHeader);
