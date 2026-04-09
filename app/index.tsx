import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  SafeAreaView,
  View,
  Text,
  FlatList,
  StyleSheet,
  StatusBar,
  TextInput,
  Pressable,
} from "react-native";
import TodoInput from "../components/TodoInput";
import TodoItem from "../components/TodoItem";
import DateStrip from "../components/DateStrip";
import { colors, spacing, radius, typeScale } from "../constants/theme";
import { insforge } from "../lib/insforge";

type Todo = {
  id: string;
  text: string;
  dueDate: string;
};

type TodoRow = {
  id: string;
  text: string;
  due_date: string;
  created_at?: string;
  updated_at?: string;
  user_id?: string;
};

type AuthUser = {
  id: string;
  email?: string | null;
};

type AuthMode = "signIn" | "signUp";
type AuthStage = "auth" | "verify";

const toDateKey = (date: Date) => date.toISOString().slice(0, 10);

const makeDateList = (days: number) => {
  const today = new Date();
  const items = [] as { key: string; label: string; day: string }[];
  for (let i = 0; i < days; i += 1) {
    const next = new Date(today);
    next.setDate(today.getDate() + i);
    const key = toDateKey(next);
    items.push({
      key,
      label: next.getDate().toString(),
      day: next.toLocaleDateString("en-US", { weekday: "short" }),
    });
  }
  return items;
};

const getAuthUser = (data: unknown): AuthUser | null => {
  if (!data || typeof data !== "object") {
    return null;
  }

  const source =
    "user" in data ? (data as { user?: unknown }).user ?? null : data;
  if (!source || typeof source !== "object") {
    return null;
  }

  const id = (source as { id?: unknown }).id;
  if (typeof id !== "string") {
    return null;
  }

  const email = (source as { email?: unknown }).email;
  return {
    id,
    email: typeof email === "string" ? email : null,
  };
};

export default function Index() {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [authMode, setAuthMode] = useState<AuthMode>("signIn");
  const [authStage, setAuthStage] = useState<AuthStage>("auth");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [verificationEmail, setVerificationEmail] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [authMessage, setAuthMessage] = useState<string | null>(null);

  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoadingTodos, setIsLoadingTodos] = useState(false);
  const [todoBusy, setTodoBusy] = useState(false);
  const [todoMessage, setTodoMessage] = useState<string | null>(null);

  const [draft, setDraft] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState(toDateKey(new Date()));

  const isEditing = useMemo(() => editingId !== null, [editingId]);
  const dateOptions = useMemo(() => makeDateList(14), []);

  const resetDraft = () => {
    setDraft("");
    setEditingId(null);
  };

  const refreshCurrentUser = useCallback(async () => {
    const { data, error } = await insforge.auth.getCurrentUser();
    if (error) {
      setCurrentUser(null);
      return null;
    }

    const nextUser = getAuthUser(data);
    setCurrentUser(nextUser);
    return nextUser;
  }, []);

  const loadTodosForDate = useCallback(async () => {
    if (!currentUser) {
      setTodos([]);
      return;
    }

    setIsLoadingTodos(true);
    setTodoMessage(null);

    const { data, error } = await insforge.database
      .from("todos")
      .select("*")
      .eq("user_id", currentUser.id)
      .eq("due_date", selectedDate)
      .order("created_at", { ascending: false });

    if (error) {
      setTodoMessage(error.message ?? "Failed to load todos.");
      setTodos([]);
      setIsLoadingTodos(false);
      return;
    }

    const rows = Array.isArray(data) ? (data as TodoRow[]) : [];
    const normalized: Todo[] = rows
      .filter(
        (row) =>
          typeof row.id === "string" &&
          typeof row.text === "string" &&
          typeof row.due_date === "string"
      )
      .map((row) => ({
        id: row.id,
        text: row.text,
        dueDate: row.due_date,
      }));

    setTodos(normalized);
    setIsLoadingTodos(false);
  }, [currentUser, selectedDate]);

  useEffect(() => {
    void refreshCurrentUser();
  }, [refreshCurrentUser]);

  useEffect(() => {
    if (!currentUser) {
      setTodos([]);
      return;
    }
    void loadTodosForDate();
  }, [currentUser, loadTodosForDate]);

  const isVerificationRequiredError = (message: string | undefined) =>
    typeof message === "string" &&
    /verification required|email verification/i.test(message);

  const handleAuth = async () => {
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password) {
      setAuthMessage("Email and password are required.");
      return;
    }

    setAuthBusy(true);
    setAuthMessage(null);

    const { error } =
      authMode === "signUp"
        ? await insforge.auth.signUp({ email: trimmedEmail, password })
        : await insforge.auth.signInWithPassword({
            email: trimmedEmail,
            password,
          });

    if (error) {
      setAuthBusy(false);
      if (
        authMode === "signIn" &&
        isVerificationRequiredError(error.message)
      ) {
        setVerificationEmail(trimmedEmail);
        setAuthStage("verify");
        setAuthMessage(
          "Email verification required. Enter the code sent to your inbox."
        );
        return;
      }
      setAuthMessage(error.message ?? "Authentication failed.");
      return;
    }

    const nextUser = await refreshCurrentUser();
    setPassword("");
    setAuthBusy(false);

    if (authMode === "signUp" && !nextUser) {
      setVerificationEmail(trimmedEmail);
      setAuthStage("verify");
      setAuthMessage("We sent a verification code. Enter it below.");
    }
  };

  const handleVerifyEmail = async () => {
    const trimmedEmail = verificationEmail.trim().toLowerCase();
    const code = verificationCode.trim();

    if (!trimmedEmail || !code) {
      setAuthMessage("Email and verification code are required.");
      return;
    }

    setAuthBusy(true);
    setAuthMessage(null);

    const { error } = await insforge.auth.verifyEmail({
      email: trimmedEmail,
      otp: code,
    });

    if (error) {
      setAuthBusy(false);
      setAuthMessage(error.message ?? "Failed to verify email.");
      return;
    }

    const nextUser = await refreshCurrentUser();
    setAuthBusy(false);
    setVerificationCode("");

    if (nextUser) {
      setAuthStage("auth");
      return;
    }

    setAuthStage("auth");
    setAuthMode("signIn");
    setPassword("");
    setAuthMessage("Email verified. Sign in with your email and password.");
  };

  const handleResendCode = async () => {
    const trimmedEmail = verificationEmail.trim().toLowerCase();
    if (!trimmedEmail) {
      setAuthMessage("Enter the email address you signed up with.");
      return;
    }

    setAuthBusy(true);
    setAuthMessage(null);

    const { error } = await insforge.auth.resendVerificationEmail({
      email: trimmedEmail,
    });

    setAuthBusy(false);
    if (error) {
      setAuthMessage(error.message ?? "Failed to resend verification code.");
      return;
    }

    setAuthMessage("Verification code sent again. Check your inbox.");
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    const { error } = await insforge.auth.signOut();
    if (error) {
      setAuthMessage(error.message ?? "Failed to sign out.");
      setAuthBusy(false);
      return;
    }

    setCurrentUser(null);
    setTodos([]);
    setDraft("");
    setEditingId(null);
    setAuthBusy(false);
  };

  const handleSubmit = async () => {
    if (!currentUser) return;
    const trimmed = draft.trim();
    if (!trimmed) return;

    setTodoBusy(true);
    setTodoMessage(null);

    if (editingId) {
      const { error } = await insforge.database
        .from("todos")
        .update({
          text: trimmed,
          due_date: selectedDate,
          updated_at: new Date().toISOString(),
        })
        .eq("id", editingId)
        .eq("user_id", currentUser.id);

      if (error) {
        setTodoBusy(false);
        setTodoMessage(error.message ?? "Failed to update todo.");
        return;
      }

      await loadTodosForDate();
      setTodoBusy(false);
      return;
    }

    const { error } = await insforge.database.from("todos").insert([
      {
        user_id: currentUser.id,
        text: trimmed,
        due_date: selectedDate,
      },
    ]);

    if (error) {
      setTodoBusy(false);
      setTodoMessage(error.message ?? "Failed to add todo.");
      return;
    }

    await loadTodosForDate();
    setDraft("");
    setTodoBusy(false);
  };

  const handleDelete = async (id: string) => {
    if (!currentUser) return;

    setTodoBusy(true);
    setTodoMessage(null);

    const { error } = await insforge.database
      .from("todos")
      .delete()
      .eq("id", id)
      .eq("user_id", currentUser.id);

    if (error) {
      setTodoBusy(false);
      setTodoMessage(error.message ?? "Failed to delete todo.");
      return;
    }

    await loadTodosForDate();
    if (editingId === id) {
      resetDraft();
    }
    setTodoBusy(false);
  };

  const handleEdit = (id: string) => {
    const current = todos.find((item) => item.id === id);
    if (!current) return;
    setDraft(current.text);
    setEditingId(id);
    setSelectedDate(current.dueDate);
  };

  if (!currentUser) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" />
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
              onPress={authStage === "verify" ? handleVerifyEmail : handleAuth}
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
                <Pressable onPress={handleResendCode} style={styles.modeSwitch}>
                  <Text style={styles.secondaryButtonText}>Resend code</Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    setAuthStage("auth");
                    setAuthMode("signIn");
                    setVerificationCode("");
                    setAuthMessage(null);
                  }}
                  style={styles.modeSwitch}
                >
                  <Text style={styles.secondaryButtonText}>Back to sign in</Text>
                </Pressable>
              </>
            ) : (
              <Pressable
                onPress={() => {
                  setAuthMode((prev) => (prev === "signIn" ? "signUp" : "signIn"));
                  setAuthStage("auth");
                  setAuthMessage(null);
                  setPassword("");
                }}
                style={styles.modeSwitch}
              >
                <Text style={styles.secondaryButtonText}>
                  {authMode === "signIn"
                    ? "Need an account? Sign up"
                    : "Already have an account? Sign in"}
                </Text>
              </Pressable>
            )}
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>Honey Tasks</Text>
          <Pressable onPress={handleSignOut} style={styles.signOutButton}>
            <Text style={styles.signOutText}>Sign Out</Text>
          </Pressable>
        </View>
        <Text style={styles.subtitle}>
          {currentUser.email ?? "Signed in"} - Keep it simple. Pick a date, then add tasks.
        </Text>

        <View style={styles.panel}>
          <DateStrip
            dates={dateOptions}
            selectedKey={selectedDate}
            onSelect={setSelectedDate}
          />
          <TodoInput
            value={draft}
            onChangeText={setDraft}
            onSubmit={handleSubmit}
            onCancel={resetDraft}
            isEditing={isEditing}
          />
        </View>

        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>Your Tasks</Text>
          <Text style={styles.listCount}>{todos.length}</Text>
        </View>

        {todoMessage ? <Text style={styles.messageText}>{todoMessage}</Text> : null}
        {isLoadingTodos ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator color={colors.accent} />
          </View>
        ) : null}

        <FlatList
          data={todos}
          keyExtractor={(item) => item.id}
          contentContainerStyle={
            todos.length ? styles.listContent : styles.emptyList
          }
          renderItem={({ item }) => (
            <TodoItem item={item} onEdit={handleEdit} onDelete={handleDelete} />
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>No tasks yet</Text>
              <Text style={styles.emptyText}>
                Add a task for this date to get started.
              </Text>
            </View>
          }
          scrollEnabled={!todoBusy}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: spacing.lg,
    backgroundColor: colors.background,
  },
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
  loadingWrap: {
    paddingVertical: spacing.md,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  signOutButton: {
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  signOutText: {
    color: colors.accent,
    fontWeight: "700",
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
  panel: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.lg,
  },
  listHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  listTitle: {
    color: colors.textPrimary,
    fontSize: typeScale.subheading,
    fontWeight: "700",
  },
  listCount: {
    color: colors.background,
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    fontWeight: "700",
  },
  listContent: {
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: "center",
    paddingBottom: spacing.xl,
  },
  emptyState: {
    alignItems: "center",
    gap: spacing.xs,
  },
  emptyTitle: {
    color: colors.textPrimary,
    fontSize: typeScale.subheading,
    fontWeight: "700",
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: typeScale.body,
  },
});
