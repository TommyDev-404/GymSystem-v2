import React, { memo, useState } from "react";
import { router } from "expo-router";
import { Bell, UserRound } from "lucide-react-native";
import {
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import ProfileSidebar from "@/features/profile/ProfileTab";

const COLORS = {
  primary: "#292524",
  white: "#FFFFFF",
  muted: "#D6D3D1",
  danger: "#DC2626",
};

const HEADER_HEIGHT = 64;

function AppHeader() {
  const insets = useSafeAreaInsets();
  const [profileSidebarVisible, setProfileSidebarVisible] = useState(false);

  const unreadCount = 5;

  return (
    <>
      <StatusBar
        barStyle="light-content"
        backgroundColor={COLORS.primary}
        translucent={false}
      />

      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top,
          },
        ]}
      >
        <View style={styles.headerContent}>
          <View style={styles.textContainer}>
            <Text style={styles.title}>eStampMo</Text>
            <Text style={styles.subtitle}>SSG Officer App</Text>
          </View>

          <View style={styles.actions}>
            <Pressable
              onPress={() => router.push("/notifications")}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={`Notifications, ${unreadCount} unread`}
              style={({ pressed }) => [
                styles.actionButton,
                pressed && styles.pressed,
              ]}
            >
              <Bell
                size={19}
                color={COLORS.white}
                strokeWidth={2}
              />

              {unreadCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </Text>
                </View>
              )}
            </Pressable>

            <Pressable
              onPress={() => setProfileSidebarVisible(true)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Open profile menu"
              style={({ pressed }) => [
                styles.actionButton,
                pressed && styles.pressed,
              ]}
            >
              <UserRound
                size={19}
                color={COLORS.white}
                strokeWidth={2}
              />
            </Pressable>
          </View>
        </View>
      </View>

      <ProfileSidebar
        visible={profileSidebarVisible}
        onClose={() => setProfileSidebarVisible(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    width: "100%",
    backgroundColor: COLORS.primary,
  },
  headerContent: {
    minHeight: HEADER_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  textContainer: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    color: COLORS.white,
    fontSize: 21,
    lineHeight: 25,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  subtitle: {
    marginTop: 2,
    color: COLORS.muted,
    fontSize: 11,
    lineHeight: 15,
    fontWeight: "500",
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  actionButton: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  badge: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 17,
    height: 17,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: COLORS.danger,
    borderWidth: 2,
    borderColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 9,
    fontWeight: "800",
  },
  pressed: {
    opacity: 0.65,
  },
});

export default memo(AppHeader);