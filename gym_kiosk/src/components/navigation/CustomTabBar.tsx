import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { BottomTabBarProps } from "expo-router/build/react-navigation/bottom-tabs";
import type { LucideIcon } from "lucide-react-native";
import {
  Bell,
  House,
  UserRound,
  UsersRound,
} from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { theme } from "@/features/utils/theme";
import TabIcon from "./TabIcon";
import ScanButton from "./ScanButton";

type TabConfig = {
  icon: LucideIcon;
  label: string;
};

const TAB_CONFIG: Record<string, TabConfig> = {
  home: {
    icon: House,
    label: "Home",
  },
  notifications: {
    icon: Bell,
    label: "Notifications",
  },
  profile: {
    icon: UserRound,
    label: "Profile",
  },
};

export default function CustomTabBar({
  state,
  navigation,
}: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  const unreadNotifications = 25;

  const handleTabPress = (
    route: (typeof state.routes)[number],
    focused: boolean,
  ) => {
    const event = navigation.emit({
      type: "tabPress",
      target: route.key,
      canPreventDefault: true,
    });

    if (!focused && !event.defaultPrevented) {
      navigation.navigate(route.name);
    }
  };

  const handleTabLongPress = (
    route: (typeof state.routes)[number],
  ) => {
    navigation.emit({
      type: "tabLongPress",
      target: route.key,
    });
  };

  const renderTab = (
    route: (typeof state.routes)[number],
  ) => {
    const config = TAB_CONFIG[route.name];

    if (!config) {
      return null;
    }

    const focused =
      state.routes[state.index]?.key === route.key;

    return (
      <Pressable
        key={route.key}
        onPress={() => handleTabPress(route, focused)}
        onLongPress={() => handleTabLongPress(route)}
        accessibilityRole="tab"
        accessibilityState={{ selected: focused }}
        accessibilityLabel={config.label}
        style={({ pressed }) => [
          styles.tab,
          pressed && styles.tabPressed,
        ]}
      >
        <View style={styles.iconContainer}>
          <TabIcon
            focused={focused}
            Icon={config.icon}
          />

          {route.name === "notifications" &&
            unreadNotifications > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {unreadNotifications > 9
                    ? "9+"
                    : unreadNotifications}
                </Text>
              </View>
            )}
        </View>

        <Text
          numberOfLines={1}
          style={[
            styles.label,
            focused && styles.activeLabel,
          ]}
        >
          {config.label}
        </Text>
      </Pressable>
    );
  };

  const mainRoutes = state.routes.filter(
    (route) => TAB_CONFIG[route.name],
  );

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.outerContainer,
        {
          paddingBottom: Math.max(insets.bottom, 6) + 8,
        },
      ]}
    >
      <View style={styles.tabBarContainer}>
        <View style={styles.navGroup}>
          {mainRoutes.slice(0, 2).map(renderTab)}

          <View style={styles.centerSlot}>
            <ScanButton
              focused={
                state.routes[state.index]?.name === "scan"
              }
            />
          </View>

          {mainRoutes.slice(2).map(renderTab)}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: "center",
    backgroundColor: "transparent",
    zIndex: 100,
  },
  tabBarContainer: {
    width: "94%",
    maxWidth: 420,
    flexDirection: "row",
    alignItems: "center",
  },
  navGroup: {
    flex: 1,
    height: 60,
    paddingHorizontal: 5,
    paddingBottom: 5,
    flexDirection: "row",
    alignItems: "flex-end",
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 24,
    backgroundColor: theme.surface,
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 8,
  },
  tab: {
    flex: 1,
    height: 52,
    alignItems: "center",
    justifyContent: "flex-end",
    paddingBottom: 3,
  },
  tabPressed: {
    opacity: 0.7,
  },
  iconContainer: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    top: -6,
    right: -2,
    minWidth: 15,
    height: 15,
    paddingHorizontal: 3,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: theme.surface,
    backgroundColor: "#EF4444",
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 8,
    lineHeight: 10,
    fontWeight: "800",
  },
  label: {
    marginTop: 1,
    color: theme.textMuted,
    fontSize: 9,
    lineHeight: 11,
    fontWeight: "500",
  },
  activeLabel: {
    color: theme.primary,
    fontWeight: "700",
  },
  centerSlot: {
    width: 62,
    height: 45,
    alignItems: "center",
    justifyContent: "flex-start",
  },
});