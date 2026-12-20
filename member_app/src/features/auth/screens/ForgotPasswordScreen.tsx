
import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { router } from "expo-router";
import {
  ShieldCheck,
  Mail,
  KeyRound,
  LockKeyhole,
  CircleCheck,
} from "lucide-react-native";
import { AuthLayout } from "@/features/auth/layout/AuthLayout";
import * as api from "@/features/auth/api/auth.api";
import { theme } from "@/utils/theme";
import FormField from "@/features/auth/components/FormField";
import PrimaryButton from "@/features/auth/components/PrimaryButton";

export default function ForgotPasswordScreen() {
  const [step, setStep] = useState(1);
  const [errorMessage, setErrorMessage] = useState("");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const clearError = () => {
    if (errorMessage) setErrorMessage("");
  };

  const handleSendEmail = async () => {
    if (!email.trim() || !email.includes("@")) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    try {
      setErrorMessage("");
      setIsLoading(true);

      const res = await api.sendOtpApi(email.trim());

      if (res.success) {
        setStep(2);
      } else {
        setErrorMessage(res.message || "Failed to send recovery code.");
      }
    } catch (error: any) {
      setErrorMessage(error?.message || "Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCodeVerify = async () => {
    if (code.length !== 6) {
      setErrorMessage("Please enter the 6-digit code.");
      return;
    }

    try {
      setErrorMessage("");
      setIsLoading(true);

      const res = await api.verifyOtpApi({ email, code });

      if (res.success) {
        setStep(3);
      } else {
        setErrorMessage(res.message || "Invalid verification code.");
      }
    } catch (error: any) {
      setErrorMessage(error?.message || "Failed to verify code.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!password || !confirm) {
      setErrorMessage("Please fill in all fields.");
      return;
    }

    if (password.length < 8) {
      setErrorMessage("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirm) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    try {
      setErrorMessage("");
      setIsLoading(true);

      const res = await api.resetPasswordApi({
        email,
        newPassword: confirm,
      });

      if (res.success) {
        router.replace("/(auth)/login");
      } else {
        setErrorMessage(res.message || "Failed to update password.");
      }
    } catch (error: any) {
      setErrorMessage(error?.message || "Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  const getTitle = () => {
    if (step === 1) return "Forgot Password?";
    if (step === 2) return "Verify Your Email";
    return "Create New Password";
  };

  const getSubtitle = () => {
    if (step === 1) return "Enter your email to receive a verification code.";
    if (step === 2) return "Enter the 6-digit code sent to your email.";
    return "Create a new secure password for your account.";
  };

  return (
    <AuthLayout title={getTitle()} subtitle={getSubtitle()}>
      <View style={styles.container}>
        <View style={styles.stepsContainer}>
          {[1, 2, 3].map((item, index) => {
            const isActive = step === item;
            const isCompleted = step > item;

            return (
              <React.Fragment key={item}>
                <View
                  style={[
                    styles.stepCircle,
                    isCompleted && styles.stepCircleCompleted,
                    isActive && styles.stepCircleActive,
                  ]}
                >
                  {isCompleted ? (
                    <Text style={styles.stepCheck}>✓</Text>
                  ) : (
                    <Text
                      style={[
                        styles.stepNumber,
                        isActive && styles.stepNumberActive,
                      ]}
                    >
                      {item}
                    </Text>
                  )}
                </View>

                {index < 2 && (
                  <View
                    style={[
                      styles.stepLine,
                      step > item && styles.stepLineActive,
                    ]}
                  />
                )}
              </React.Fragment>
            );
          })}
        </View>

        {errorMessage ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        ) : null}

        {step === 1 && (
          <View style={styles.formSection}>
            <FormField
              label="EMAIL ADDRESS"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                clearError();
              }}
              placeholder="your@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <View style={styles.buttonSpacing}>
              <PrimaryButton
                title={isLoading ? "Sending..." : "Send Recovery Code"}
                onPress={handleSendEmail}
                loading={isLoading}
                disabled={isLoading}
              />
            </View>
          </View>
        )}

        {step === 2 && (
          <View style={styles.formSection}>
            <View style={styles.infoCard}>
              <View style={styles.iconBox}>
                <ShieldCheck
                  size={20}
                  color={theme.primary}
                  strokeWidth={2.2}
                />
              </View>

              <View style={styles.infoContent}>
                <Text style={styles.infoTitle}>Check your inbox</Text>
                <Text style={styles.infoText}>
                  We sent a verification code to{" "}
                  <Text style={styles.emailHighlight}>{email}</Text>
                </Text>
              </View>
            </View>

            <FormField
              label="VERIFICATION CODE"
              value={code}
              onChangeText={(text) => {
                setCode(text.replace(/\D/g, "").slice(0, 6));
                clearError();
              }}
              placeholder="Enter 6-digit code"
              keyboardType="numeric"
              autoCapitalize="none"
            />

            <View style={styles.buttonSpacing}>
              <PrimaryButton
                title={isLoading ? "Verifying..." : "Verify Code"}
                onPress={handleCodeVerify}
                loading={isLoading}
                disabled={isLoading}
              />
            </View>
          </View>
        )}

        {step === 3 && (
          <View style={styles.formSection}>
            <FormField
              label="NEW PASSWORD"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                clearError();
              }}
              placeholder="Minimum 8 characters"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
            />

            <View style={styles.confirmPassword}>
              <FormField
                label="CONFIRM PASSWORD"
                value={confirm}
                onChangeText={(text) => {
                  setConfirm(text);
                  clearError();
                }}
                placeholder="Re-enter your password"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />
            </View>

            <TouchableOpacity
              style={styles.showPasswordRow}
              onPress={() => setShowPassword((prev) => !prev)}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.checkbox,
                  showPassword && styles.checkboxChecked,
                ]}
              >
                {showPassword && (
                  <Text style={styles.checkMark}>✓</Text>
                )}
              </View>

              <Text style={styles.checkboxLabel}>Show password</Text>
            </TouchableOpacity>

            <PrimaryButton
              title={isLoading ? "Updating..." : "Reset Password"}
              onPress={handleResetPassword}
              loading={isLoading}
              disabled={isLoading}
            />
          </View>
        )}

        <View style={styles.bottomSection}>
          {step === 1 && (
            <View style={styles.helpSection}>
              <View style={styles.helpHeader}>
                <View style={styles.helpIcon}>
                  <LockKeyhole
                    size={17}
                    color={theme.primary}
                    strokeWidth={2.2}
                  />
                </View>

                <View style={styles.helpHeaderText}>
                  <Text style={styles.helpTitle}>
                    Secure account recovery
                  </Text>
                  <Text style={styles.helpSubtitle}>
                    Follow these steps to regain access.
                  </Text>
                </View>
              </View>

              <View style={styles.recoverySteps}>
                <RecoveryStep
                  icon={<Mail size={15} color={theme.primary} />}
                  title="Check your email"
                  description="We'll send a verification code to your registered email."
                />

                <RecoveryStep
                  icon={<KeyRound size={15} color={theme.primary} />}
                  title="Verify your identity"
                  description="Enter the 6-digit code we send you."
                />

                <RecoveryStep
                  icon={<LockKeyhole size={15} color={theme.primary} />}
                  title="Create a new password"
                  description="Set a strong password to regain access."
                />
              </View>
            </View>
          )}

          {step === 2 && (
            <View style={styles.securityNote}>
              <CircleCheck
                size={17}
                color={theme.primary}
                strokeWidth={2.2}
              />
              <Text style={styles.securityNoteText}>
                Your verification code ensures only you can reset this
                account.
              </Text>
            </View>
          )}

          {step === 3 && (
            <View style={styles.securityNote}>
              <ShieldCheck
                size={17}
                color={theme.primary}
                strokeWidth={2.2}
              />
              <Text style={styles.securityNoteText}>
                Use at least 8 characters and avoid reusing old passwords.
              </Text>
            </View>
          )}

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.replace("/(auth)/login")}
            activeOpacity={0.7}
          >
            <Text style={styles.backText}>
              Remember your password?{" "}
              <Text style={styles.backHighlight}>Sign In</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </AuthLayout>
  );
}

function RecoveryStep({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <View style={styles.recoveryStep}>
      <View style={styles.recoveryIcon}>{icon}</View>

      <View style={styles.recoveryContent}>
        <Text style={styles.recoveryTitle}>{title}</Text>
        <Text style={styles.recoveryDescription}>{description}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },

  stepsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 22,
    paddingHorizontal: 20,
  },

  stepCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: theme.borderStrong,
    backgroundColor: theme.surface,
    alignItems: "center",
    justifyContent: "center",
  },

  stepCircleActive: {
    borderColor: theme.primary,
    backgroundColor: theme.accentWash,
  },

  stepCircleCompleted: {
    borderColor: theme.primary,
    backgroundColor: theme.primary,
  },

  stepNumber: {
    fontSize: 12,
    fontWeight: "700",
    color: theme.textMuted,
  },

  stepNumberActive: {
    color: theme.primaryLight,
  },

  stepCheck: {
    fontSize: 13,
    fontWeight: "800",
    color: "#FFFFFF",
  },

  stepLine: {
    width: 48,
    height: 2,
    backgroundColor: theme.border,
    marginHorizontal: 7,
  },

  stepLineActive: {
    backgroundColor: theme.primary,
  },

  formSection: {
    width: "100%",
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
    fontSize: 13,
    fontWeight: "500",
    lineHeight: 18,
  },

  buttonSpacing: {
    marginTop: 18,
  },

  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 14,
    marginBottom: 18,
  },

  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: theme.accentWash,
    borderWidth: 1,
    borderColor: theme.borderAccent,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  infoContent: {
    flex: 1,
  },

  infoTitle: {
    color: theme.text,
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 3,
  },

  infoText: {
    color: theme.textMuted,
    fontSize: 12,
    lineHeight: 18,
  },

  emailHighlight: {
    color: theme.primaryLight,
    fontWeight: "700",
  },

  confirmPassword: {
    marginTop: 16,
  },

  showPasswordRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginTop: 14,
    marginBottom: 20,
  },

  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: theme.borderStrong,
    backgroundColor: theme.inputBg,
    alignItems: "center",
    justifyContent: "center",
  },

  checkboxChecked: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },

  checkMark: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
  },

  checkboxLabel: {
    fontSize: 12,
    color: theme.textSub,
    fontWeight: "500",
  },

  bottomSection: {
    marginTop: 24,
  },

  helpSection: {
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 13,
    padding: 14,
  },

  helpHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },

  helpIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: theme.accentWash,
    borderWidth: 1,
    borderColor: theme.borderAccent,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },

  helpHeaderText: {
    flex: 1,
  },

  helpTitle: {
    color: theme.text,
    fontSize: 13,
    fontWeight: "700",
  },

  helpSubtitle: {
    color: theme.textMuted,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 3,
  },

  recoverySteps: {
    gap: 14,
  },

  recoveryStep: {
    flexDirection: "row",
    alignItems: "flex-start",
  },

  recoveryIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: theme.accentWash,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },

  recoveryContent: {
    flex: 1,
    paddingTop: 2,
  },

  recoveryTitle: {
    color: theme.text,
    fontSize: 12,
    fontWeight: "700",
  },

  recoveryDescription: {
    color: theme.textMuted,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 3,
  },

  securityNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 9,
    backgroundColor: theme.accentWash,
    borderWidth: 1,
    borderColor: theme.borderAccent,
    borderRadius: 11,
    paddingVertical: 12,
    paddingHorizontal: 13,
  },

  securityNoteText: {
    flex: 1,
    color: theme.textSub,
    fontSize: 12,
    lineHeight: 18,
  },

  backButton: {
    alignItems: "center",
    paddingVertical: 16,
    marginTop: 4,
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