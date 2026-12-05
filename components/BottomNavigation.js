import React from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import { useTheme } from "../theme/ThemeContext";
import { FONTS } from "../theme/colors";

const TABS = [
  { id: "Home", icon: "⌂" },
  { id: "Learn", icon: "▤" },
  { id: "FIDES AI", icon: "✧" },
  { id: "Library", icon: "▥" },
  { id: "Profile", icon: "◉" },
];

export default function BottomNavigation({
  activeTab,
  onTabChange,
}) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.navigation,
        {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
      ]}
    >
      {TABS.map((tab) => {
        const active = activeTab === tab.id;

        return (
          <TouchableOpacity
            key={tab.id}
            style={styles.navItem}
            onPress={() => onTabChange(tab.id)}
          >
            <Text
              style={[
                styles.navIcon,
                { color: active ? colors.gold : colors.muted },
              ]}
            >
              {tab.icon}
            </Text>

            <Text
              style={[
                styles.navLabel,
                {
                  color: active ? colors.gold : colors.muted,
                  fontWeight: active ? "bold" : "normal",
                },
              ]}
            >
              {tab.id}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  navigation: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    borderTopWidth: 1,
    paddingVertical: 10,
  },

  navItem: {
    alignItems: "center",
    flex: 1,
  },

  navIcon: {
    fontSize: 21,
  },

  navLabel: {
    fontFamily: FONTS.body,
    fontSize: 10,
    marginTop: 4,
  },
});