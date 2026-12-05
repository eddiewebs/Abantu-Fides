import React from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";

import { useTheme } from "../theme/ThemeContext";

function FidesEmblem({ colors }) {
  return (
    <View
      style={[
        styles.emblem,
        { backgroundColor: colors.burgundy },
      ]}
    >
      <View style={styles.symbolRow}>
        <Text style={[styles.greek, { color: colors.gold }]}>
          Α
        </Text>

        <Text style={[styles.cross, { color: colors.gold }]}>
          ✝
        </Text>

        <Text style={[styles.greek, { color: colors.gold }]}>
          Ω
        </Text>
      </View>

      <View style={styles.book}>
        <View style={[styles.page, styles.leftPage]}>
          <View style={styles.pageLine} />
          <View style={styles.pageLine} />
        </View>

        <View style={[styles.page, styles.rightPage]}>
          <View style={styles.pageLine} />
          <View style={styles.pageLine} />
        </View>
      </View>
    </View>
  );
}

export default function Header() {
  const { colors, isDarkMode, toggleTheme } = useTheme();

  return (
    <View
      style={[
        styles.header,
        {
          backgroundColor: colors.background,
          borderBottomColor: colors.border,
        },
      ]}
    >
      <View>
        <Text style={[styles.brand, { color: colors.burgundy }]}>
          ABANTU FIDES
        </Text>

        <Text style={[styles.subtitle, { color: colors.muted }]}>
          Biblical Language Academy
        </Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          onPress={toggleTheme}
          activeOpacity={0.8}
          style={[
            styles.themeButton,
            { backgroundColor: colors.surfaceAlt },
          ]}
        >
          <Text style={styles.themeIcon}>
            {isDarkMode ? "☀️" : "🌙"}
          </Text>
        </TouchableOpacity>

        <FidesEmblem colors={colors} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 22,
    paddingVertical: 15,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
  },

  brand: {
    fontSize: 18,
    fontWeight: "900",
    letterSpacing: 1.5,
  },

  subtitle: {
    fontSize: 11,
    marginTop: 3,
  },

  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  themeButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },

  themeIcon: {
    fontSize: 19,
  },

  emblem: {
    width: 46,
    height: 46,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#B18A4A",
    padding: 4,
  },

  symbolRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  greek: {
    color: "#B18A4A",
    fontSize: 12,
    fontWeight: "bold",
  },

  cross: {
    fontSize: 17,
    marginHorizontal: 2,
    fontWeight: "bold",
  },

  book: {
    flexDirection: "row",
    width: 31,
    height: 12,
    marginTop: 1,
  },

  page: {
    width: 15,
    height: 10,
    borderColor: "#B18A4A",
    borderWidth: 1,
    backgroundColor: "#FFFCF6",
    justifyContent: "center",
    paddingHorizontal: 2,
  },

  leftPage: {
    borderTopLeftRadius: 2,
    borderBottomLeftRadius: 2,
    transform: [{ skewY: "-8deg" }],
  },

  rightPage: {
    borderTopRightRadius: 2,
    borderBottomRightRadius: 2,
    transform: [{ skewY: "8deg" }],
  },

  pageLine: {
    height: 1,
    backgroundColor: "#B18A4A",
    marginVertical: 1,
  },
});