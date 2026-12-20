
import React, { ReactNode, useCallback, useState } from "react";
import {
  Dimensions,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { ChevronLeft } from "lucide-react-native";
import { router, useFocusEffect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { theme } from "@/utils/theme";

type Props = {
  title?: string;
  subtitle?: string;
  children: ReactNode;
};

const { height: SCREEN_HEIGHT } = Dimensions.get("window");
const ONBOARDING_KEY = "onboarding_completed";

const ANIMATION_CONFIG = {
  duration: 300,
  easing: Easing.out(Easing.cubic),
};

export function AuthLayout({
  title = "Sign in",
  subtitle = "Access your IRON GYM membership.",
  children,
}: Props) {
  const [onboardingCompleted, setOnboardingCompleted] = useState(false);

  const childrenY = useSharedValue(20);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const checkOnboarding = async () => {
        try {
          const value = await AsyncStorage.getItem(ONBOARDING_KEY);

          if (isActive) {
            setOnboardingCompleted(value === "true");
          }
        } catch {
          if (isActive) {
            setOnboardingCompleted(false);
          }
        }
      };

      checkOnboarding();

      childrenY.value = 20;
      childrenY.value = withTiming(0, ANIMATION_CONFIG);

      return () => {
        isActive = false;
      };
    }, [childrenY])
  );

  const childrenStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: childrenY.value }],
  }));

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />

      <KeyboardAwareScrollView
        style={styles.keyboardScroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        bottomOffset={20}
        extraKeyboardSpace={0}
        disableScrollOnKeyboardHide
      >
        <View style={styles.header}>
          <LinearGradient
            colors={["#17243A", "#101827", theme.bg]}
            locations={[0, 0.55, 1]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.headerGradient}
          >
            {onboardingCompleted && (
              <Pressable
                onPress={() => router.back()}
                hitSlop={12}
                style={({ pressed }) => [
                  styles.backButton,
                  pressed && styles.backButtonPressed,
                ]}
              >
                <ChevronLeft
                  size={22}
                  color={theme.text}
                  strokeWidth={2.2}
                />
              </Pressable>
            )}
          </LinearGradient>
        </View>

        <View style={styles.content}>
          <Animated.View style={[styles.formContainer, childrenStyle]}>
            <View style={styles.contentHeader}>
              <Text style={styles.appTitle}>{title}</Text>

              {subtitle ? (
                <Text style={styles.appSubtitle}>{subtitle}</Text>
              ) : null}
            </View> 

            {children}
          </Animated.View>
        </View>
      </KeyboardAwareScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bg,
  },

  keyboardScroll: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    minHeight: SCREEN_HEIGHT,
  },

  header: {
    height: SCREEN_HEIGHT * 0.2,
    minHeight: 130,
    maxHeight: 180,
  },

  headerGradient: {
    flex: 1,
    paddingHorizontal: 24,
  },

  backButton: {
    position: "absolute",
    top: Platform.OS === "ios" ? 58 : 46,
    left: 20,
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
  },

  backButtonPressed: {
    opacity: 0.7,
  },

  content: {
    flexGrow: 1,
    alignItems: "center",
    paddingHorizontal: 26,
    paddingTop: 22,
    paddingBottom: 24,
    backgroundColor: theme.bg,
  },

  contentHeader: {
    width: "100%",
    alignItems: "center",
    marginBottom: 24,
  },

  appTitle: {
    color: theme.text,
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.6,
    lineHeight: 30,
    textAlign: "center",
  },

  appSubtitle: {
    marginTop: 6,
    color: theme.textMuted,
    fontSize: 13,
    fontWeight: "400",
    lineHeight: 19,
    textAlign: "center",
  },

  formContainer: {
    width: "100%",
    alignItems: "center",
  },
});