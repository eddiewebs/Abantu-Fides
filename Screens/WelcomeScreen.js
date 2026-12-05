import React from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";

import { useTheme } from "../theme/ThemeContext";
import { FONTS } from "../theme/colors";

export default function WelcomeScreen({
  onLogin,
  onRegister,
}) {
  const { colors } = useTheme();

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      style={{ backgroundColor: colors.background }}
    >
      <View style={styles.content}>

        <View
          style={[
            styles.logo,
            { backgroundColor: colors.burgundyDark },
          ]}
        >
          <Text style={[styles.logoText, { color: colors.gold }]}>
            F
          </Text>
        </View>

        <Text style={[styles.brand, { color: colors.burgundy }]}>
          ABANTU FIDES
        </Text>

        <Text style={[styles.tagline, { color: colors.gold }]}>
          FAITH. KNOWLEDGE. WISDOM.
        </Text>

        <View style={styles.introduction}>
          <Text style={[styles.heading, { color: colors.text }]}>
            Welcome to Your{"\n"}Biblical Language Academy.
          </Text>

          <Text style={[styles.description, { color: colors.muted }]}>
            Discover the original languages of Scripture
            through structured learning, academic research
            and intelligent study assistance.
          </Text>
        </View>

        <View style={styles.actions}>

          <TouchableOpacity
            style={[
              styles.primaryButton,
              { backgroundColor: colors.burgundy },
            ]}
            onPress={onRegister}
          >
            <Text style={[styles.primaryText, { color: "#FFFCF6" }]}>
              Create Account →
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.secondaryButton,
              {
                borderColor: colors.gold,
                backgroundColor: colors.surface,
              },
            ]}
            onPress={onLogin}
          >
            <Text style={[styles.secondaryText, { color: colors.text }]}>
              Sign In
            </Text>
          </TouchableOpacity>

        </View>

        <Text style={[styles.footer, { color: colors.muted }]}>
          Your journey into Biblical languages begins here.
        </Text>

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
    paddingHorizontal: 25,
    paddingVertical: 40,
    alignItems: "center",
  },

  logo: {
    width: 85,
    height: 85,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },

  logoText: {
    fontFamily: FONTS.heading,
    fontSize: 55,
    fontWeight: "bold",
  },

  brand: {
    fontFamily: FONTS.heading,
    fontSize: 25,
    fontWeight: "bold",
    letterSpacing: 2,
    marginTop: 20,
  },

  tagline: {
    fontFamily: FONTS.body,
    fontSize: 10,
    letterSpacing: 2,
    marginTop: 9,
  },

  introduction: {
    marginTop: 65,
    alignItems: "center",
  },

  heading: {
    fontFamily: FONTS.heading,
    fontSize: 29,
    fontWeight: "bold",
    lineHeight: 39,
    textAlign: "center",
  },

  description: {
    fontFamily: FONTS.body,
    fontSize: 14,
    lineHeight: 24,
    textAlign: "center",
    marginTop: 18,
  },

  actions: {
    width: "100%",
    marginTop: 45,
  },

  primaryButton: {
    padding: 17,
    borderRadius: 12,
    alignItems: "center",
  },

  primaryText: {
    fontFamily: FONTS.body,
    fontWeight: "bold",
    fontSize: 14,
  },

  secondaryButton: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    marginTop: 13,
  },

  secondaryText: {
    fontFamily: FONTS.body,
    fontWeight: "bold",
    fontSize: 14,
  },

  footer: {
    fontFamily: FONTS.body,
    fontSize: 11,
    textAlign: "center",
    marginTop: 45,
  },
});