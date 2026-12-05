import React, { useState } from "react";

import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Platform,
} from "react-native";

import { useTheme } from "../theme/ThemeContext";
import { FONTS } from "../theme/colors";

import FeatureCard from "../components/FeatureCard";
import { supabase } from "../lib/supabase";

export default function ProfileScreen() {
  const { colors } = useTheme();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (loggingOut) return;

    const performLogout = async () => {
      setLoggingOut(true);

      try {
        const { error } = await supabase.auth.signOut();

        if (error) {
          throw error;
        }
      } catch (error) {
        if (Platform.OS === "web") {
          window.alert(error.message || "Unable to sign out.");
        } else {
          Alert.alert(
            "Sign Out Failed",
            error.message || "Unable to sign out."
          );
        }

        setLoggingOut(false);
      }
    };

    if (Platform.OS === "web") {
      const confirmed = window.confirm(
        "Are you sure you want to sign out of ABANTU FIDES?"
      );

      if (confirmed) {
        await performLogout();
      }
    } else {
      Alert.alert(
        "Sign Out",
        "Are you sure you want to sign out of ABANTU FIDES?",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Sign Out",
            style: "destructive",
            onPress: performLogout,
          },
        ]
      );
    }
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <View style={styles.profileHeader}>
        <View
          style={[
            styles.avatar,
            { backgroundColor: colors.burgundyDark },
          ]}
        >
          <Text style={[styles.avatarText, { color: colors.gold }]}>
            F
          </Text>
        </View>

        <Text style={[styles.heading, { color: colors.burgundy }]}>
          My Academic Profile
        </Text>

        <Text style={[styles.description, { color: colors.muted }]}>
          Manage your academic identity and learning preferences.
        </Text>
      </View>

      <FeatureCard
        icon="◉"
        title="Personal Information"
        description="Manage your name, email and personal information."
      />

      <FeatureCard
        icon="Α"
        title="Language Preferences"
        description="Choose Koine Greek, Biblical Hebrew or both."
      />

      <FeatureCard
        icon="▤"
        title="Academic Performance"
        description="Review your learning progress, assessments and
achievements."
      />

      <FeatureCard
        icon="◇"
        title="Subscription"
        description="Manage your FIDES access plan and payment history."
      />

      <FeatureCard
        icon="⚙"
        title="Settings"
        description="Customise your application preferences and account
security."
      />

      <View
        style={[
          styles.notice,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.noticeTitle, { color: colors.gold }]}>
          ABANTU FIDES
        </Text>

        <Text style={[styles.description, { color: colors.muted }]}>
          Faith. Knowledge. Wisdom.
        </Text>

        <Text style={[styles.version, { color: colors.muted }]}>
          Version 1.0.0 — Development
        </Text>
      </View>

      <TouchableOpacity
        style={[
          styles.logoutButton,
          { backgroundColor: colors.burgundy },
          loggingOut && styles.disabledButton,
        ]}
        onPress={handleLogout}
        disabled={loggingOut}
        activeOpacity={0.8}
      >
        {loggingOut ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.logoutText}>
            Sign Out
          </Text>
        )}
      </TouchableOpacity>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 18,
  },

  profileHeader: {
    alignItems: "center",
    marginBottom: 25,
  },

  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },

  avatarText: {
    fontFamily: FONTS.heading,
    fontSize: 38,
    fontWeight: "bold",
  },

  heading: {
    fontFamily: FONTS.heading,
    fontSize: 23,
    fontWeight: "bold",
  },

  description: {
    fontFamily: FONTS.body,
    fontSize: 13,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 8,
  },

  notice: {
    padding: 20,
    borderRadius: 14,
    alignItems: "center",
    borderWidth: 1,
    marginTop: 10,
    marginBottom: 20,
  },

  noticeTitle: {
    fontFamily: FONTS.heading,
    fontSize: 19,
    fontWeight: "bold",
    letterSpacing: 1,
  },

  version: {
    fontFamily: FONTS.body,
    fontSize: 11,
    marginTop: 12,
  },

  logoutButton: {
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 5,
  },

  logoutText: {
    color: "#FFFFFF",
    fontFamily: FONTS.body,
    fontSize: 15,
    fontWeight: "bold",
  },

  disabledButton: {
    opacity: 0.6,
  },
});