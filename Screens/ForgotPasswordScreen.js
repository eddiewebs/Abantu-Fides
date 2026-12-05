import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";

import { supabase } from "../lib/supabase";
import { useTheme } from "../theme/ThemeContext";

export default function ForgotPasswordScreen({ onBackToLogin }) {
  const { colors } = useTheme();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleResetPassword = async () => {
    setMessage("");
    setError("");

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setError("Please enter your email address.");
      return;
    }

    setLoading(true);

    try {
      const { error: resetError } =
        await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo:
            "
https://snack.expo.dev/@tarantula_webs/abantu-fides?preview=true&platform=web
",
        });

      if (resetError) {
        throw resetError;
      }

      setMessage(
        "Password recovery instructions have been sent to your email.
Please check your inbox."
      );
    } catch (err) {
      setError(
        err.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={[
            styles.card,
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

          <Text style={[styles.title, { color: colors.text }]}>
            Forgot Password?
          </Text>

          <Text style={[styles.description, { color: colors.muted }]}>
            Enter the email address associated with your account.
            We will send you instructions to reset your password.
          </Text>

          <Text style={[styles.label, { color: colors.text }]}>
            Email Address
          </Text>

          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.background,
                color: colors.text,
                borderColor: colors.border,
              },
            ]}
            placeholder="Enter your email"
            placeholderTextColor={colors.muted}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            value={email}
            onChangeText={setEmail}
          />

          {error ? (
            <Text style={styles.error}>{error}</Text>
          ) : null}

          {message ? (
            <Text style={styles.success}>{message}</Text>
          ) : null}

          <TouchableOpacity
            style={[
              styles.button,
              { backgroundColor: colors.burgundy },
              loading && styles.disabledButton,
            ]}
            onPress={handleResetPassword}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>
                Send Recovery Email
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.backButton}
            onPress={onBackToLogin}
          >
            <Text style={[styles.backText, { color: colors.gold }]}>
              Back to Sign In
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },

  card: {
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

  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 12,
  },

  description: {
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
    marginBottom: 25,
  },

  label: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 9,
  },

  input: {
    height: 50,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 14,
    marginBottom: 18,
  },

  button: {
    height: 50,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
  },

  disabledButton: {
    opacity: 0.6,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },

  backButton: {
    alignItems: "center",
    marginTop: 22,
  },

  backText: {
    fontSize: 14,
    fontWeight: "600",
  },

  error: {
    color: "#B83B42",
    fontSize: 13,
    marginBottom: 12,
  },

  success: {
    color: "#347A55",
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 12,
  },
});