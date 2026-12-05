import React, { useState } from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from "react-native";

import { useTheme } from "../theme/ThemeContext";
import { FONTS } from "../theme/colors";
import { supabase } from "../lib/supabase";

console.log("FIDES: RegisterScreen v2 loaded");

export default function RegisterScreen({
  onRegister,
  onLogin,
}) {
  const { colors } = useTheme();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState(null);

  // Shows a message on the screen (Alert.alert does not work in the web
preview)
  function showNotice(title, message, type = "error") {
    setNotice({ title, message, type });
  }

  const inputStyle = [
    styles.input,
    {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      color: colors.text,
    },
  ];

  async function handleRegistration() {
    setNotice(null);
    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password || !confirmPassword) {
      showNotice("Missing information", "Please complete all fields.");
      return;
    }

    if (!cleanEmail.includes("@")) {
      showNotice("Invalid email", "Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      showNotice(
        "Weak password",
        "Your password must contain at least 8 characters."
      );
      return;
    }

    if (password !== confirmPassword) {
      showNotice("Password mismatch", "Your passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      console.log("FIDES: Registration started");

      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password: password,
        options: {
          data: {
            full_name: cleanName,
          },
        },
      });

      console.log("FIDES: Registration response:", {
  user: !!data?.user,
  session: !!data?.session,
  error: error?.message,
});

      if (error) {
        throw error;
      }

      if (data.session) {
        showNotice("Account created", "Welcome to ABANTU FIDES!", "success"
);

        if (onRegister) {
          onRegister({
            fullName: cleanName,
            email: cleanEmail,
            user: data.user,
          });
        }
      } else if (data.user?.identities?.length === 0) {
        console.log("FIDES: email already registered");
        showNotice(
          "Email already registered",
          "This email already has an account. Tap Sign In below.",
          "error"
        );
      } else {
        console.log("FIDES: account created, waiting for email verification"
);
        showNotice(
          "Check your email",
          "Your account was created. Open the verification link we sent to "
+
            cleanEmail +
            " (check Spam too), then tap Sign In below.",
          "success"
        );
      }

    } catch (error) {
      showNotice(
        "Registration failed",
        error.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.content}>

        <Text style={[styles.brand, { color: colors.burgundy }]}>
          ABANTU FIDES
        </Text>

        <Text style={[styles.heading, { color: colors.text }]}>
          Create Your Account
        </Text>

        <Text style={[styles.description, { color: colors.muted }]}>
          Begin your journey into the original languages
          of the Bible.
        </Text>

        <View style={styles.form}>

          <Text style={[styles.label, { color: colors.text }]}>
            Full Name
          </Text>

          <TextInput
            style={inputStyle}
            placeholder="Enter your full name"
            placeholderTextColor={colors.muted}
            value={fullName}
            onChangeText={setFullName}
            editable={!loading}
          />

          <Text style={[styles.label, { color: colors.text }]}>
            Email Address
          </Text>

          <TextInput
            style={inputStyle}
            placeholder="Enter your email address"
            placeholderTextColor={colors.muted}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            value={email}
            onChangeText={setEmail}
            editable={!loading}
          />

          <Text style={[styles.label, { color: colors.text }]}>
            Password
          </Text>

          <View
            style={[
              styles.passwordContainer,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <TextInput
              style={[styles.passwordInput, { color: colors.text }]}
              placeholder="Create a password"
              placeholderTextColor={colors.muted}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              value={password}
              onChangeText={setPassword}
              editable={!loading}
            />

            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              disabled={loading}
            >
              <Text style={[styles.showText, { color: colors.gold }]}>
                {showPassword ? "Hide" : "Show"}
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={[styles.label, { color: colors.text }]}>
            Confirm Password
          </Text>

          <TextInput
            style={inputStyle}
            placeholder="Confirm your password"
            placeholderTextColor={colors.muted}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            editable={!loading}
          />

          {notice && (
            <View
              style={[
                styles.notice,
                {
                  backgroundColor: colors.surface,
                  borderColor:
                    notice.type === "success" ? colors.gold :
colors.burgundy,
                },
              ]}
            >
              <Text
                style={[
                  styles.noticeTitle,
                  {
                    color:
                      notice.type === "success" ? colors.gold :
colors.burgundy,
                  },
                ]}
              >
                {notice.title}
              </Text>
              <Text style={[styles.noticeText, { color: colors.text }]}>
                {notice.message}
              </Text>
            </View>
          )}

          <TouchableOpacity
            style={[
              styles.registerButton,
              {
                backgroundColor: colors.burgundy,
                opacity: loading ? 0.7 : 1,
              },
            ]}
            onPress={handleRegistration}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFCF6" />
            ) : (
              <Text style={styles.registerButtonText}>
                Create Account →
              </Text>
            )}
          </TouchableOpacity>

        </View>

        <View style={styles.loginContainer}>
          <Text style={[styles.loginText, { color: colors.muted }]}>
            Already have an account?
          </Text>

          <TouchableOpacity onPress={onLogin} disabled={loading}>
            <Text style={[styles.loginLink, { color: colors.gold }]}>
              Sign In
            </Text>
          </TouchableOpacity>
        </View>

      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
  },

  content: {
    padding: 25,
  },

  brand: {
    fontFamily: FONTS.heading,
    fontSize: 17,
    fontWeight: "bold",
    letterSpacing: 2,
    textAlign: "center",
  },

  heading: {
    fontFamily: FONTS.heading,
    fontSize: 28,
    fontWeight: "bold",
    marginTop: 40,
  },

  description: {
    fontFamily: FONTS.body,
    fontSize: 13,
    lineHeight: 21,
    marginTop: 9,
  },

  form: {
    marginTop: 25,
  },

  label: {
    fontFamily: FONTS.body,
    fontSize: 13,
    fontWeight: "bold",
    marginBottom: 9,
    marginTop: 17,
  },

  input: {
    height: 52,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 15,
    fontFamily: FONTS.body,
    fontSize: 13,
  },

  passwordContainer: {
    height: 52,
    borderWidth: 1,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
  },

  passwordInput: {
    flex: 1,
    fontFamily: FONTS.body,
    fontSize: 13,
  },

  showText: {
    fontFamily: FONTS.body,
    fontWeight: "bold",
    fontSize: 12,
  },

  registerButton: {
    height: 53,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 30,
  },

  registerButtonText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: "bold",
    color: "#FFFCF6",
  },

  loginContainer: {
    alignItems: "center",
    marginTop: 30,
    marginBottom: 20,
  },

  loginText: {
    fontFamily: FONTS.body,
    fontSize: 13,
  },

  loginLink: {
    fontFamily: FONTS.body,
    fontWeight: "bold",
    fontSize: 13,
    marginTop: 10,
  },

  notice: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 14,
    marginTop: 22,
  },

  noticeTitle: {
    fontFamily: FONTS.body,
    fontSize: 13,
    fontWeight: "bold",
    marginBottom: 4,
  },

  noticeText: {
    fontFamily: FONTS.body,
    fontSize: 13,
    lineHeight: 20,
  },
});