
import React, { useCallback, useState } from "react";
import {
  Dimensions,
  ImageBackground,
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
import { router, useFocusEffect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ChevronLeft, Eye, EyeOff } from "lucide-react-native";

import { useAuth } from "@/context/AuthContext";
import { theme } from "@/utils/theme";
import FormField from "@/features/auth/components/FormField";
import PrimaryButton from "@/features/auth/components/PrimaryButton";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");
const ONBOARDING_KEY = "onboarding_completed";

const ANIMATION_CONFIG = {
  duration: 300,
  easing: Easing.out(Easing.cubic),
};

export default function LoginScreen() {
  const { login } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [onboardingCompleted, setOnboardingCompleted] = useState(false);

  const formY = useSharedValue(20);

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

      formY.value = 20;
      formY.value = withTiming(0, ANIMATION_CONFIG);

      return () => {
        isActive = false;
      };
    }, [formY])
  );

  const formAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: formY.value }],
  }));

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      setErrorMessage("Please fill in all fields.");
      return;
    }

    try {
      setErrorMessage("");
      setIsLoading(true);

      await login(username, password);  
      router.push("/(app)/(tabs)/home");
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Login failed. Please try again.";

      setErrorMessage(message);
    } finally {
      setIsLoading(false);
    }
  };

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
          <ImageBackground
            source={require("@/assets/images/gymBG.png")}
            resizeMode="cover"
            style={styles.headerBackground}
          >
            <LinearGradient
              colors={[
                "rgba(8, 11, 18, 0.48)",
                "rgba(8, 11, 18, 0.78)",
                "rgba(8, 11, 18, 0.98)",
              ]}
              locations={[0, 0.55, 1]}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={styles.headerOverlay}
            >
              <View style={styles.brandContent}>
                <Text style={styles.brandName}>IRON GYM</Text>

                <Text style={styles.brandTagline}>
                  TRAIN HARD. STAY STRONG.
                </Text>

                <View style={styles.brandAccent} />
              </View>
            </LinearGradient>
          </ImageBackground>
        </View>

        <View style={styles.content}>
          <Animated.View style={[styles.formContainer, formAnimatedStyle]}>
            <View style={styles.contentHeader}>
              <Text style={styles.appTitle}>Sign in</Text>

              <Text style={styles.appSubtitle}>
                Access your IRON GYM membership.
              </Text>
            </View>
            
            <View style={styles.form}>
              {errorMessage ? (
                <View style={styles.errorBox}>
                  <View style={styles.errorIndicator} />
                  <Text style={styles.errorText}>{errorMessage}</Text>
                </View>
              ) : null}

              <View style={styles.field}>
                <FormField
                  label="USERNAME"
                  value={username}
                  onChangeText={(text) => {
                    setUsername(text);
                    if (errorMessage) setErrorMessage("");
                  }}
                  placeholder="Enter your username"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.passwordField}>
                <FormField
                  label="PASSWORD"
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    if (errorMessage) setErrorMessage("");
                  }}
                  placeholder="Enter your password"
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />

                <Pressable
                  style={styles.passwordToggle}
                  onPress={() => setShowPassword((prev) => !prev)}
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={19} color={theme.textMuted} />
                  ) : (
                    <Eye size={19} color={theme.textMuted} />
                  )}
                </Pressable>
              </View>

              <View style={styles.optionsRow}>
                <Pressable
                  onPress={() =>
                    router.push("/(auth)/forgot-password")
                  }
                  hitSlop={8}
                >
                  <Text style={styles.forgotText}>
                    Forgot password?
                  </Text>
                </Pressable>
              </View>

              <View style={styles.buttonWrapper}>
                <PrimaryButton
                  title={isLoading ? "Signing in..." : "Sign In"}
                  onPress={handleLogin}
                  loading={isLoading}
                  disabled={isLoading}
                />
              </View>

              <View style={styles.helper}>
                <Text style={styles.helperText}>
                  Don't have an account?{" "}
                  <Text
                    style={styles.helperHighlight}
                    onPress={() =>
                      router.push("/(auth)/account-activation")
                    }
                  >
                    Activate your membership
                  </Text>
                </Text>
              </View>
            </View>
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
    height: SCREEN_HEIGHT * 0.25,
    minHeight: 160,
    maxHeight: 220,
  },

  headerBackground: {
    flex: 1,
    width: "100%",
  },

  headerOverlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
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
    backgroundColor: "rgba(255,255,255,0.10)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },

  backButtonPressed: {
    opacity: 0.7,
  },

  brandContent: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 20,
  },

  brandName: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "900",
    letterSpacing: 2,
    textAlign: "center",
  },

  brandTagline: {
    marginTop: 7,
    color: "rgba(255,255,255,0.68)",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.8,
    textAlign: "center",
  },

  brandAccent: {
    width: 32,
    height: 3,
    borderRadius: 2,
    backgroundColor: theme.primary,
    marginTop: 14,
  },

  content: {
    flexGrow: 1,
    paddingHorizontal: 26,
    paddingTop: 22,
    paddingBottom: 24,
    backgroundColor: theme.bg,
  },

  contentHeader: {
    marginBottom: 24,
  },

  appTitle: {
    color: theme.text,
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.6,
    lineHeight: 30,
  },

  appSubtitle: {
    marginTop: 6,
    color: theme.textMuted,
    fontSize: 13,
    fontWeight: "400",
    lineHeight: 19,
  },

  formContainer: {
    width: "100%",
  },

  form: {
    width: "100%",
    maxWidth: 420,
    alignSelf: "center",
  },

  field: {
    marginBottom: 16,
  },

  passwordField: {
    position: "relative",
  },

  passwordToggle: {
    position: "absolute",
    top: 40,
    right: 15,
    padding: 4,
    zIndex: 2,
  },

  optionsRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    marginTop: 12,
    marginBottom: 22,
  },

  forgotText: {
    color: theme.primaryLight,
    fontFamily: "sans-serif",
    fontSize: 12,
    fontWeight: "700",
  },

  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.errorBg,
    borderWidth: 1,
    borderColor: theme.errorBorder,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 16,
    gap: 10,
  },

  errorIndicator: {
    width: 4,
    alignSelf: "stretch",
    borderRadius: 4,
    backgroundColor: theme.errorText,
  },

  errorText: {
    flex: 1,
    color: theme.errorText,
    fontFamily: "sans-serif",
    fontSize: 12,
    lineHeight: 18,
    fontWeight: "500",
  },

  buttonWrapper: {
    marginTop: 2,
  },

  helper: {
    alignItems: "center",
    marginTop: 20,
    paddingHorizontal: 8,
  },

  helperText: {
    color: theme.textMuted,
    fontFamily: "sans-serif",
    fontSize: 12,
    lineHeight: 19,
    textAlign: "center",
  },

  helperHighlight: {
    color: theme.primaryLight,
    fontWeight: "700",
  },
});

