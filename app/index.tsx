import { useCallback } from "react";
import { SafeAreaView, StatusBar, StyleSheet } from "react-native";
import { colors } from "../constants/theme";
import AuthCard from "../features/auth/components/AuthCard";
import { useAuth } from "../features/auth/hooks/useAuth";
import TodoScreenContent from "../features/todos/components/TodoScreenContent";
import { useTodos } from "../features/todos/hooks/useTodos";

export default function Index() {
  const auth = useAuth();
  const todos = useTodos(auth.currentUser);

  const handleSignOut = useCallback(async () => {
    const didSignOut = await auth.handleSignOut();
    if (didSignOut) {
      todos.clearState();
    }
  }, [auth, todos]);

  if (!auth.currentUser) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" />
        <AuthCard
          authMode={auth.authMode}
          authStage={auth.authStage}
          email={auth.email}
          password={auth.password}
          verificationCode={auth.verificationCode}
          verificationEmail={auth.verificationEmail}
          authBusy={auth.authBusy}
          authMessage={auth.authMessage}
          setEmail={auth.setEmail}
          setPassword={auth.setPassword}
          setVerificationCode={auth.setVerificationCode}
          setVerificationEmail={auth.setVerificationEmail}
          onAuth={auth.handleAuth}
          onVerifyEmail={auth.handleVerifyEmail}
          onResendCode={auth.handleResendCode}
          onBackToSignIn={auth.backToSignIn}
          onToggleAuthMode={auth.toggleAuthMode}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      <TodoScreenContent
        email={auth.currentUser.email}
        onSignOut={handleSignOut}
        todosState={todos}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
