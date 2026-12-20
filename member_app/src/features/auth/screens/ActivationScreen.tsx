import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { router } from "expo-router";
import { ShieldCheck, CheckCircle2 } from "lucide-react-native";
import { AuthLayout } from "@/features/auth/layout/AuthLayout";
import * as api from "@/features/auth/api/auth.api";
import { theme } from "@/utils/theme";
import FormField from "@/features/auth/components/FormField";
import PrimaryButton from "@/features/auth/components/PrimaryButton";

export default function ActivateScreen() {
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCodeChange = (text: string) => {
    setCode(text);
    if (error) setError("");
  };

  const handleActivate = async () => {
    if (!code.trim()) {
      setError("Please enter your activation code.");
      return;
    }

    try {
      setError("");
      setIsLoading(true);

      const res = await api.verifyActivationCodeApi(code.trim());

      if (res.success) {
        router.push({
          pathname: "/(auth)/create-account",
          params: {
            username: res.username,
            id: res.memberId,
          },
        });
      } else {
        setError("Invalid or expired code. Please try again.");
      }
    } catch (err: any) {
      setError(err?.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Activate Membership"
      subtitle="Verify your membership before creating your account."
    >
      <View style={styles.container}>
        <View style={styles.infoCard}>
          <View style={styles.iconContainer}>
            <ShieldCheck
              size={22}
              color={theme.primary}
              strokeWidth={2.2}
            />
          </View>

          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>Membership Verification</Text>
            <Text style={styles.infoText}>
              Enter the activation code provided by the gym staff to continue
              creating your account.
            </Text>
          </View>
        </View>

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.formSection}>
          <FormField
            label="ACTIVATION CODE"
            value={code}
            onChangeText={handleCodeChange}
            placeholder="Enter activation code"
            keyboardType="numeric"
            autoCapitalize="none"
          />

          <View style={styles.buttonContainer}>
            <PrimaryButton
              title="Verify Membership"
              onPress={handleActivate}
              loading={isLoading}
              disabled={isLoading}
            />
          </View>
        </View>

        <View style={styles.howItWorks}>
          <View style={styles.howHeader}>
            <View style={styles.howIcon}>
              <CheckCircle2
                size={16}
                color={theme.primary}
                strokeWidth={2.2}
              />
            </View>

            <Text style={styles.howTitle}>How activation works</Text>
          </View>

          <Text style={styles.howText}>
            Enter your code, verify your membership, and continue to create
            your account.
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => router.replace("/(auth)/login")}
          activeOpacity={0.7}
          style={styles.backButton}
        >
          <Text style={styles.backText}>
            Already have an account?{" "}
            <Text style={styles.backHighlight}>Sign In</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },

  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.surface,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 14,
    marginBottom: 20,
  },

  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 11,
    backgroundColor: theme.accentWash,
    borderWidth: 1,
    borderColor: theme.borderAccent,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  infoContent: {
    flex: 1,
  },

  infoTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: theme.text,
    marginBottom: 4,
  },

  infoText: {
    color: theme.textMuted,
    fontSize: 12,
    lineHeight: 18,
  },

  errorBox: {
    backgroundColor: theme.errorBg,
    borderWidth: 1,
    borderColor: theme.errorBorder,
    borderRadius: 10,
    paddingVertical: 11,
    paddingHorizontal: 13,
    marginBottom: 16,
  },

  errorText: {
    color: theme.errorText,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: "500",
  },

  formSection: {
    width: "100%",
  },

  buttonContainer: {
    marginTop: 18,
  },

  howItWorks: {
    backgroundColor: theme.accentWash,
    borderWidth: 1,
    borderColor: theme.borderAccent,
    borderRadius: 12,
    padding: 13,
    marginTop: 22,
  },

  howHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 7,
  },

  howIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: theme.surface,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 9,
  },

  howTitle: {
    color: theme.text,
    fontSize: 12.5,
    fontWeight: "700",
  },

  howText: {
    color: theme.textMuted,
    fontSize: 11.5,
    lineHeight: 17,
  },

  backButton: {
    alignItems: "center",
    paddingVertical: 16,
    marginTop: 8,
  },

  backText: {
    color: theme.textMuted,
    fontSize: 12,
  },

  backHighlight: {
    color: theme.primaryLight,
    fontWeight: "700",
  },
});