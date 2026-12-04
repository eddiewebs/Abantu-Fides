import React, { useState, useEffect } from "react";

import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import { ThemeProvider, useTheme } from "./theme/ThemeContext";
import { supabase } from "./lib/supabase";

import Header from "./components/Header";
import BottomNavigation from "./components/BottomNavigation";

import HomeScreen from "./Screens/HomeScreen";
import LearnScreen from "./Screens/LearnScreen";
import AIScreen from "./Screens/AIScreen";
import LibraryScreen from "./Screens/LibraryScreen";
import ProfileScreen from "./Screens/ProfileScreen";

import WelcomeScreen from "./Screens/WelcomeScreen";
import LoginScreen from "./Screens/LoginScreen";
import RegisterScreen from "./Screens/RegisterScreen";
import ForgotPasswordScreen from "./Screens/ForgotPasswordScreen";
import AcademicProfileScreen from "./Screens/AcademicProfileScreen";

function MainApp() {
  const { colors, isDarkMode } = useTheme();

  const [activeTab, setActiveTab] = useState("Home");
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [authScreen, setAuthScreen] = useState("Welcome");

  const [profileStatus, setProfileStatus] = useState("idle");
  const [profileError, setProfileError] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // PASSWORD RECOVERY
  const [isRecoveringPassword, setIsRecoveringPassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // ========================================
  // 1. SUPABASE AUTHENTICATION
  // ========================================

  useEffect(() => {
    let mounted = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;

      setUser(session?.user || null);

      if (event === "PASSWORD_RECOVERY") {
        setIsRecoveringPassword(true);
      }

      if (event === "SIGNED_OUT") {
        setIsRecoveringPassword(false);
        setAuthScreen("Welcome");
        setProfileStatus("idle");
        setProfileError("");
        setActiveTab("Home");
      }
    });

    async function checkSession() {
      try {
        // Detect password recovery tokens in the browser URL.
        if (Platform.OS === "web" && typeof window !== "undefined") {
          const hash = window.location.hash;

          if (hash) {
            const params = new URLSearchParams(hash.substring(1));

            const accessToken = params.get("access_token");
            const refreshToken = params.get("refresh_token");
            const recoveryType = params.get("type");

            if (
              recoveryType === "recovery" &&
              accessToken &&
              refreshToken
            ) {
              const { data, error } = await supabase.auth.setSession({
                access_token: accessToken,
                refresh_token: refreshToken,
              });

              if (error) {
                throw error;
              }

              if (mounted) {
                setUser(data.session?.user || null);
                setIsRecoveringPassword(true);
              }

              // Remove tokens from the browser address bar.
              window.history.replaceState(
                null,
                document.title,
                window.location.pathname + window.location.search
              );

              return;
            }
          }
        }

        const { data, error } = await supabase.auth.getSession();

        if (error) {
          throw error;
        }

        if (mounted) {
          setUser(data.session?.user || null);
        }

      } catch (error) {
        console.log("Session error:", error.message);

        if (mounted) {
          setPasswordError(
            "Unable to verify your recovery link. Please request a new recovery email."
          );
        }

      } finally {
        if (mounted) {
          setCheckingSession(false);
        }
      }
    }

    checkSession();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // ========================================
  // 2. UPDATE PASSWORD
  // ========================================

  async function handlePasswordUpdate() {
    setPasswordMessage("");
    setPasswordError("");

    if (!newPassword || !confirmPassword) {
      setPasswordError("Please complete both password fields.");
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError("Your password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("The passwords do not match.");
      return;
    }

    setPasswordLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        throw error;
      }

      setPasswordMessage(
        "Your password has been updated successfully. You can now sign in using your new password."
      );

      setNewPassword("");
      setConfirmPassword("");

    } catch (error) {
      setPasswordError(
        error.message || "Unable to update your password."
      );

    } finally {
      setPasswordLoading(false);
    }
  }

  // ========================================
  // 3. CHECK ACADEMIC PROFILE
  // ========================================

  useEffect(() => {
    if (!user || isRecoveringPassword) {
      setProfileStatus("idle");
      setProfileError("");
      return;
    }

    let mounted = true;

    async function checkAcademicProfile() {
      setProfileStatus("checking");
      setProfileError("");

      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("id")
          .eq("id", user.id)
          .maybeSingle();

        if (error) {
          throw error;
        }

        if (mounted) {
          setProfileStatus(data ? "complete" : "required");
        }

      } catch (error) {
        console.log("Profile check error:", error.message);

        if (mounted) {
          setProfileError(error.message);
          setProfileStatus("error");
        }
      }
    }

    checkAcademicProfile();

    return () => {
      mounted = false;
    };
  }, [user, isRecoveringPassword]);

  // ========================================
  // 4. SAVE ACADEMIC PROFILE
  // ========================================

  async function handleProfileContinue(profileData) {
    if (!user) return;

    setSavingProfile(true);
    setProfileError("");

    try {
      const { error } = await supabase
        .from("profiles")
        .upsert(
          {
            id: user.id,
            full_name: profileData.fullName,
            institution: profileData.institution || null,
            country: profileData.country,
            academic_level: profileData.academicLevel,
            study_area: profileData.studyArea,
            selected_languages: profileData.selectedLanguages,
            updated_at: new Date().toISOString(),
          },
          {
            onConflict: "id",
          }
        );

      if (error) {
        throw error;
      }

      setProfileStatus("complete");
      setActiveTab("Home");

    } catch (error) {
      console.log("Profile saving error:", error.message);
      setProfileError(error.message);

    } finally {
      setSavingProfile(false);
    }
  }

  // ========================================
  // 5. MAIN NAVIGATION
  // ========================================

  function renderMainScreen() {
    switch (activeTab) {
      case "Home":
        return <HomeScreen />;

      case "Learn":
        return <LearnScreen />;

      case "FIDES AI":
        return <AIScreen />;

      case "Library":
        return <LibraryScreen />;

      case "Profile":
        return <ProfileScreen />;

      default:
        return <HomeScreen />;
    }
  }

  // ========================================
  // 6. SESSION LOADING
  // ========================================

  if (checkingSession) {
    return (
      <View
        style={[
          styles.loading,
          { backgroundColor: colors.background },
        ]}
      >
        <ActivityIndicator size="large" color={colors.gold} />
      </View>
    );
  }

  // ========================================
  // 7. SET NEW PASSWORD SCREEN
  // ========================================

  if (isRecoveringPassword) {
    return (
      <SafeAreaView
        style={[
          styles.container,
          { backgroundColor: colors.background },
        ]}
      >
        <StatusBar
          barStyle={isDarkMode ? "light-content" : "dark-content"}
          backgroundColor={colors.background}
        />

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.recoveryContainer}
            keyboardShouldPersistTaps="handled"
          >
            <View
              style={[
                styles.recoveryCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text style={[styles.brand, { color: colors.burgundy }]}>
                ABANTU FIDES
              </Text>

              <Text style={[styles.tagline, { color: colors.gold }]}>
                Faith. Knowledge. Wisdom.
              </Text>

              <View style={styles.divider} />

              <Text style={[styles.recoveryTitle, { color: colors.text }]}>
                Set New Password
              </Text>

              <Text
                style={[
                  styles.recoveryDescription,
                  { color: colors.muted },
                ]}
              >
                Create a new password for your ABANTU FIDES account.
              </Text>

              <Text style={[styles.inputLabel, { color: colors.text }]}>
                New Password
              </Text>

              <TextInput
                style={[
                  styles.passwordInput,
                  {
                    color: colors.text,
                    backgroundColor: colors.background,
                    borderColor: colors.border,
                  },
                ]}
                placeholder="Enter new password"
                placeholderTextColor={colors.muted}
                secureTextEntry
                autoCapitalize="none"
                value={newPassword}
                onChangeText={setNewPassword}
              />

              <Text style={[styles.inputLabel, { color: colors.text }]}>
                Confirm New Password
              </Text>

              <TextInput
                style={[
                  styles.passwordInput,
                  {
                    color: colors.text,
                    backgroundColor: colors.background,
                    borderColor: colors.border,
                  },
                ]}
                placeholder="Confirm new password"
                placeholderTextColor={colors.muted}
                secureTextEntry
                autoCapitalize="none"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />

              {!!passwordError && (
                <Text style={styles.passwordError}>
                  {passwordError}
                </Text>
              )}

              {!!passwordMessage && (
                <Text style={styles.passwordSuccess}>
                  {passwordMessage}
                </Text>
              )}

              {!passwordMessage && (
                <TouchableOpacity
                  style={[
                    styles.recoveryButton,
                    { backgroundColor: colors.burgundy },
                    passwordLoading && { opacity: 0.6 },
                  ]}
                  onPress={handlePasswordUpdate}
                  disabled={passwordLoading}
                >
                  {passwordLoading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.recoveryButtonText}>
                      Update Password
                    </Text>
                  )}
                </TouchableOpacity>
              )}

              {!!passwordMessage && (
                <TouchableOpacity
                  style={[
                    styles.recoveryButton,
                    { backgroundColor: colors.burgundy },
                  ]}
                  onPress={async () => {
                    await supabase.auth.signOut();
                    setIsRecoveringPassword(false);
                    setAuthScreen("Login");
                    setPasswordMessage("");
                  }}
                >
                  <Text style={styles.recoveryButtonText}>
                    Return to Sign In
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  // ========================================
  // 8. AUTHENTICATION SCREENS
  // ========================================

  if (!user) {
    let screen;

    switch (authScreen) {
      case "Register":
        screen = (
          <RegisterScreen
            onRegister={(result) => {
              if (result?.user) {
                setUser(result.user);
              }
            }}
            onLogin={() => setAuthScreen("Login")}
          />
        );
        break;

      case "Login":
        screen = (
          <LoginScreen
            onLogin={(result) => {
              if (result?.user) {
                setUser(result.user);
              }
            }}
            onRegister={() => setAuthScreen("Register")}
            onForgotPassword={() => setAuthScreen("ForgotPassword")}
          />
        );
        break;

      case "ForgotPassword":
        screen = (
          <ForgotPasswordScreen
            onBackToLogin={() => setAuthScreen("Login")}
          />
        );
        break;

      default:
        screen = (
          <WelcomeScreen
            onLogin={() => setAuthScreen("Login")}
            onRegister={() => setAuthScreen("Register")}
          />
        );
        break;
    }

    return (
      <SafeAreaView
        style={[
          styles.container,
          { backgroundColor: colors.background },
        ]}
      >
        <StatusBar
          barStyle={isDarkMode ? "light-content" : "dark-content"}
          backgroundColor={colors.background}
        />

        {screen}
      </SafeAreaView>
    );
  }

  // ========================================
  // 9. PROFILE CHECK LOADING
  // ========================================

  if (
    profileStatus === "idle" ||
    profileStatus === "checking"
  ) {
    return (
      <View
        style={[
          styles.loading,
          { backgroundColor: colors.background },
        ]}
      >
        <ActivityIndicator size="large" color={colors.gold} />
      </View>
    );
  }

  // ========================================
  // 10. PROFILE CHECK ERROR
  // ========================================

  if (profileStatus === "error") {
    return (
      <SafeAreaView
        style={[
          styles.container,
          styles.center,
          { backgroundColor: colors.background },
        ]}
      >
        <Text style={[styles.errorTitle, { color: colors.text }]}>
          Unable to load your academic profile
        </Text>

        <Text style={[styles.errorMessage, { color: colors.muted }]}>
          {profileError}
        </Text>

        <TouchableOpacity
          style={[
            styles.retryButton,
            { backgroundColor: colors.burgundy },
          ]}
          onPress={() => {
            setProfileStatus("idle");
            setProfileError("");

            setUser((currentUser) =>
              currentUser ? { ...currentUser } : null
            );
          }}
        >
          <Text style={styles.retryText}>Try Again</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  // ========================================
  // 11. ACADEMIC PROFILE ONBOARDING
  // ========================================

  if (profileStatus === "required") {
    return (
      <SafeAreaView
        style={[
          styles.container,
          { backgroundColor: colors.background },
        ]}
      >
        <StatusBar
          barStyle={isDarkMode ? "light-content" : "dark-content"}
          backgroundColor={colors.background}
        />

        <AcademicProfileScreen
          onContinue={handleProfileContinue}
        />

        {savingProfile && (
          <View style={styles.savingOverlay}>
            <ActivityIndicator size="large" color={colors.gold} />

            <Text style={styles.savingText}>
              Saving your academic profile...
            </Text>
          </View>
        )}

        {!!profileError && (
          <Text style={styles.saveError}>
            {profileError}
          </Text>
        )}
      </SafeAreaView>
    );
  }

  // ========================================
  // 12. MAIN APPLICATION
  // ========================================

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <StatusBar
        barStyle={isDarkMode ? "light-content" : "dark-content"}
        backgroundColor={colors.background}
      />

      <Header />

      <View style={styles.main}>
        {renderMainScreen()}
      </View>

      <BottomNavigation
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />
    </SafeAreaView>
  );
}

// ========================================
// ROOT APPLICATION
// ========================================

export default function App() {
  return (
    <ThemeProvider>
      <MainApp />
    </ThemeProvider>
  );
}

// ========================================
// STYLES
// ========================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  main: {
    flex: 1,
  },

  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  center: {
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },

  errorTitle: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
  },

  errorMessage: {
    fontSize: 13,
    textAlign: "center",
    marginTop: 12,
  },

  retryButton: {
    paddingHorizontal: 25,
    paddingVertical: 13,
    borderRadius: 10,
    marginTop: 20,
  },

  retryText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },

  savingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.65)",
    justifyContent: "center",
    alignItems: "center",
  },

  savingText: {
    color: "#FFFFFF",
    marginTop: 15,
    fontSize: 14,
  },

  saveError: {
    color: "#FF5555",
    textAlign: "center",
    padding: 12,
  },

  recoveryContainer: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },

  recoveryCard: {
    width: "100%",
    maxWidth: 440,
    padding: 26,
    borderRadius: 20,
    borderWidth: 1,
    elevation: 3,
  },

  brand: {
    fontSize: 25,
    fontWeight: "bold",
    textAlign: "center",
    letterSpacing: 2,
  },

  tagline: {
    fontSize: 12,
    textAlign: "center",
    marginTop: 6,
    letterSpacing: 1,
  },

  divider: {
    height: 1,
    backgroundColor: "#B18A4A",
    marginVertical: 25,
  },

  recoveryTitle: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 12,
  },

  recoveryDescription: {
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
    marginBottom: 25,
  },

  inputLabel: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 9,
  },

  passwordInput: {
    height: 50,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 14,
    marginBottom: 18,
  },

  recoveryButton: {
    height: 50,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 12,
  },

  recoveryButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },

  passwordError: {
    color: "#B83B42",
    fontSize: 13,
    marginBottom: 12,
  },

  passwordSuccess: {
    color: "#347A55",
    fontSize: 13,
    lineHeight: 21,
    marginBottom: 12,
  },
});