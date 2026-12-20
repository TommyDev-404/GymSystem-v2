
import AppHeader from "@/components/shared/AppHeader";
import { ProfileSidebar } from "@/features/profile/screen/ProfileSidebar";
import { theme } from "@/utils/theme";
import { router, Tabs, usePathname } from "expo-router";
import {
  BotMessageSquare,
  Dumbbell,
  House,
} from "lucide-react-native";
import { useCallback, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function TabLayout() {
  const [profileOpen, setProfileOpen] = useState(false);

  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  const openProfile = useCallback(() => {
    setProfileOpen(true);
  }, []);

  const closeProfile = useCallback(() => {
    setProfileOpen(false);
  }, []);

  const openChatbot = useCallback(() => {
    router.push("/(app)/ai-assistant");
  }, []);

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top,
        },
      ]}
    >
      <AppHeader
        pathname={pathname}
        onProfilePress={openProfile}
      />

      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarShowLabel: true,
          tabBarActiveTintColor: theme.primary,
          tabBarInactiveTintColor: "#777F8D",
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: "600",
            marginTop: 2,
          },
          tabBarItemStyle: {
            paddingTop: 5,
          },
          tabBarStyle: {
            height: 62 + insets.bottom,
            paddingBottom: insets.bottom,
            paddingTop: 5,
            backgroundColor: "#05080F",
            borderTopWidth: StyleSheet.hairlineWidth,
            borderTopColor: "#252B38",
            elevation: 0,
          },
        }}
      >
        <Tabs.Screen
          name="home"
          options={{
            title: "Home",
            tabBarIcon: ({ color, focused }) => (
              <House
                size={focused ? 24 : 22}
                color={color}
                strokeWidth={focused ? 2.4 : 2}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="chatbot"
          options={{
            title: "Chatbot",
            tabBarIcon: ({ color, focused }) => (
              <BotMessageSquare
                size={focused ? 24 : 22}
                color={color}
                strokeWidth={focused ? 2.4 : 2}
              />
            ),
          }}
          listeners={{
            tabPress: (e) => {
              e.preventDefault();
              openChatbot();
            },
          }}
        />

        <Tabs.Screen
          name="workout"
          options={{
            title: "Workouts",
            tabBarIcon: ({ color, focused }) => (
              <Dumbbell
                size={focused ? 24 : 22}
                color={color}
                strokeWidth={focused ? 2.4 : 2}
              />
            ),
          }}
        />
      </Tabs>

      <ProfileSidebar
        visible={profileOpen}
        onRequestClose={closeProfile}
        onClosed={closeProfile}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#05080F",
  },
});
