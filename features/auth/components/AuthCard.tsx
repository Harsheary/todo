import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { colors, radius, spacing, typeScale } from "../../../constants/theme";
import type { AuthMode, AuthStage } from "../types";

type AuthCardProps = {
  authMode: AuthMode;
  authStage: AuthStage;
  email: string;
  password: string;
  verificationCode: string;
  verificationEmail: string;
  authBusy: boolean;
  authMessage: string | null;
  setEmail: (value: string) => void;
  setPassword: (value: string) => void;
  setVerificationCode: (value: string) => void;
  setVerificationEmail: (value: string) => void;
  onAuth: () => void;
  onVerifyEmail: () => void;
  onResendCode: () => void;
  onBackToSignIn: () => void;
  onToggleAuthMode: () => void;
};

export default function AuthCard({
  authMode,
  authStage,
  email,
  password,
  verificationCode,
  verificationEmail,
  authBusy,
  authMessage,
  setEmail,
  setPassword,
  setVerificationCode,
  setVerificationEmail,
  onAuth,
  onVerifyEmail,
  onResendCode,
  onBackToSignIn,
  onToggleAuthMode,
}: AuthCardProps) {
  return (
    <View style={styles.authContainer}>
      <Text style={styles.title}>Honey Tasks</Text>
      <Text style={styles.subtitle}>
        Sign in to sync your tasks across sessions.
      </Text>

      <View style={styles.authCard}>
        {authStage === "verify" ? (
          <>
            <TextInput
              value={verificationEmail}
              onChangeText={setVerificationEmail}
              style={styles.authInput}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="Email used for signup"
              placeholderTextColor={colors.textMuted}
            />
            <TextInput
              value={verificationCode}
              onChangeText={setVerificationCode}
              style={styles.authInput}
              keyboardType="number-pad"
              placeholder="Verification code"
              placeholderTextColor={colors.textMuted}
            />
          </>
        ) : (
          <>
            <TextInput
              value={email}
              onChangeText={setEmail}
              style={styles.authInput}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="Email"
              placeholderTextColor={colors.textMuted}
            />
            <TextInput
              value={password}
              onChangeText={setPassword}
              style={styles.authInput}
              secureTextEntry
              placeholder="Password"
              placeholderTextColor={colors.textMuted}
            />
          </>
        )}

        {authMessage ? <Text style={styles.messageText}>{authMessage}</Text> : null}

        <Pressable
          onPress={authStage === "verify" ? onVerifyEmail : onAuth}
          disabled={authBusy}
          style={({ pressed }) => [
            styles.primaryAuthButton,
            pressed && styles.primaryButtonPressed,
            authBusy && styles.disabledButton,
          ]}
        >
          {authBusy ? (
            <ActivityIndicator color={colors.background} />
          ) : (
            <Text style={styles.primaryButtonText}>
              {authStage === "verify"
                ? "Verify Email"
                : authMode === "signIn"
                  ? "Sign In"
                  : "Create Account"}
            </Text>
          )}
        </Pressable>

        {authStage === "verify" ? (
          <>
            <Pressable onPress={onResendCode} style={styles.modeSwitch}>
              <Text style={styles.secondaryButtonText}>Resend code</Text>
            </Pressable>
            <Pressable onPress={onBackToSignIn} style={styles.modeSwitch}>
              <Text style={styles.secondaryButtonText}>Back to sign in</Text>
            </Pressable>
          </>
        ) : (
          <Pressable onPress={onToggleAuthMode} style={styles.modeSwitch}>
            <Text style={styles.secondaryButtonText}>
              {authMode === "signIn"
                ? "Need an account? Sign up"
                : "Already have an account? Sign in"}
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  authContainer: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    gap: spacing.lg,
    backgroundColor: colors.background,
  },
  authCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  authInput: {
    backgroundColor: colors.background,
    color: colors.textPrimary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    fontSize: typeScale.body,
  },
  primaryAuthButton: {
    marginTop: spacing.sm,
    backgroundColor: colors.accent,
    borderRadius: radius.pill,
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonPressed: {
    backgroundColor: colors.accentPressed,
  },
  primaryButtonText: {
    color: colors.background,
    fontWeight: "700",
    fontSize: typeScale.body,
  },
  disabledButton: {
    opacity: 0.7,
  },
  modeSwitch: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.xs,
  },
  secondaryButtonText: {
    color: colors.accent,
    fontWeight: "600",
    fontSize: typeScale.body,
  },
  messageText: {
    color: colors.textMuted,
    fontSize: typeScale.small,
  },
  title: {
    color: colors.accent,
    fontSize: typeScale.heading,
    fontWeight: "800",
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: typeScale.body,
    marginTop: -spacing.sm,
  },
});
