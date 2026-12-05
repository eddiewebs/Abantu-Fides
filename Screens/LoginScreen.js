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

console.log("FIDES: LoginScreen v2 loaded");

export default function LoginScreen({
  onLogin,
  onRegister,
  onForgotPassword,
}) {
  const { colors } = useTheme();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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

  async function handleLogin() {
    setNotice(null);
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      showNotice(
        "Missing information",
        "Please enter your email and password."
      );
      return;
    }

    try {
      setLoading(true);

      const { data, error } =
        await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

      if (error) throw error;

      if (data.session && data.user) {
        if (onLogin) {
          onLogin({
            email: data.user.email,
            user: data.user,
            session: data.session,
          });
        }
      }
    } catch (error) {
      console.log("FIDES: sign in error:", error.message);

      const unconfirmed = /not confirmed/i.test(error.message || "");

      showNotice(
        "Sign In Failed",
        unconfirmed
          ? "Please verify your email first. Open the link we sent you
(check Spam too), then sign in."
          : error.message || "Unable to sign in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      style={{ backgroundColor: colors.background }}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.content}>

        <Text style={[styles.brand, { color: colors.burgundy }]}>
          ABANTU FIDES
        </Text>

        <Text style={[styles.heading, { color: colors.text }]}>
          Welcome Back
        </Text>

        <Text style={[styles.description, { color: colors.muted }]}>
          Sign in to continue your academic journey.
        </Text>

        <View style={styles.form}>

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
              placeholder="Enter your password"
              placeholderTextColor={colors.muted}
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
              autoCapitalize="none"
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

          <TouchableOpacity
            style={styles.forgotButton}
            onPress={onForgotPassword}
            disabled={loading}
          >
            <Text style={[styles.forgotText, { color: colors.gold }]}>
              Forgot Password?
            </Text>
          </TouchableOpacity>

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
              styles.loginButton,
              {
                backgroundColor: colors.burgundy,
                opacity: loading ? 0.7 : 1,
              },
            ]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFCF6" />
            ) : (
              <Text style={styles.loginText}>
                Sign In →
              </Text>
            )}
          </TouchableOpacity>

        </View>

        <View style={styles.registerContainer}>
          <Text style={[styles.registerText, { color: colors.muted }]}>
            Don't have an account?
          </Text>

          <TouchableOpacity onPress={onRegister} disabled={loading}>
            <Text style={[styles.registerLink, { color: colors.gold }]}>
              Create Account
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
    fontSize: 30,
    fontWeight: "bold",
    marginTop: 55,
  },

  description: {
    fontFamily: FONTS.body,
    fontSize: 14,
    marginTop: 9,
    lineHeight: 22,
  },

  form: {
    marginTop: 35,
  },

  label: {
    fontFamily: FONTS.body,
    fontSize: 13,
    fontWeight: "bold",
    marginBottom: 9,
    marginTop: 18,
  },

  input: {
    height: 53,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 15,
    fontFamily: FONTS.body,
    fontSize: 13,
  },

  passwordContainer: {
    height: 53,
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

  forgotButton: {
    alignSelf: "flex-end",
    marginTop: 15,
  },

  forgotText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: "bold",
  },

  loginButton: {
    height: 53,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 30,
  },

  loginText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: "bold",
    color: "#FFFCF6",
  },

  registerContainer: {
    alignItems: "center",
    marginTop: 35,
  },

  registerText: {
    fontFamily: FONTS.body,
    fontSize: 13,
  },

  registerLink: {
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