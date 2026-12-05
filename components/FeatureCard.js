import React from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import { useTheme } from "../theme/ThemeContext";
import { FONTS } from "../theme/colors";

export default function FeatureCard({
  icon,
  title,
  description,
  onPress,
}) {
  const { colors } = useTheme();

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}
      activeOpacity={0.8}
      onPress={onPress}
    >
      <View
        style={[
          styles.iconContainer,
          { backgroundColor: colors.surfaceAlt },
        ]}
      >
        <Text style={[styles.icon, { color: colors.gold }]}>
          {icon}
        </Text>
      </View>

      <Text style={[styles.title, { color: colors.text }]}>
        {title}
      </Text>

      <Text style={[styles.description, { color: colors.muted }]}>
        {description}
      </Text>

      <Text style={[styles.link, { color: colors.gold }]}>
        Explore →
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 19,
    borderRadius: 15,
    borderWidth: 1,
    marginBottom: 12,
  },

  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },

  icon: {
    fontSize: 27,
  },

  title: {
    fontFamily: FONTS.heading,
    fontSize: 17,
    fontWeight: "bold",
  },

  description: {
    fontFamily: FONTS.body,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 6,
  },

  link: {
    fontFamily: FONTS.body,
    fontWeight: "bold",
    marginTop: 13,
    fontSize: 12,
  },
});