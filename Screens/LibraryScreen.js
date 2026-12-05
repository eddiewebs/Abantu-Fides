import React from "react";

import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from "react-native";

import { useTheme } from "../theme/ThemeContext";
import { FONTS } from "../theme/colors";

import FeatureCard from "../components/FeatureCard";

export default function LibraryScreen() {
  const { colors } = useTheme();

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <View style={styles.intro}>
        <Text style={[styles.heading, { color: colors.burgundy }]}>
          FIDES Digital Library
        </Text>

        <Text style={[styles.description, { color: colors.muted }]}>
          A dedicated academic environment for biblical
          language resources and theological research.
        </Text>
      </View>

      <FeatureCard
        icon="Β"
        title="Greek Reference Collection"
        description="Greek dictionaries, lexicons, grammars and language
references."
      />

      <FeatureCard
        icon="א"
        title="Hebrew Reference Collection"
        description="Hebrew dictionaries, lexicons and grammatical
resources."
      />

      <FeatureCard
        icon="▤"
        title="Academic Publications"
        description="Research papers, scholarly articles and academic
publications."
      />

      <FeatureCard
        icon="▣"
        title="My Personal Documents"
        description="A private space for your uploaded books, PDFs, notes
and study materials."
      />

      <View
        style={[
          styles.notice,
          {
            backgroundColor: colors.surface,
            borderLeftColor: colors.gold,
            borderColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.noticeTitle, { color: colors.gold }]}>
          Document Intelligence
        </Text>

        <Text style={[styles.description, { color: colors.muted }]}>
          The planned document assistant will help users
          analyse uploaded documents, summarise chapters
          and prepare revision materials with page references.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 18,
  },

  intro: {
    marginBottom: 20,
  },

  heading: {
    fontFamily: FONTS.heading,
    fontSize: 26,
    fontWeight: "bold",
  },

  description: {
    fontFamily: FONTS.body,
    fontSize: 13,
    lineHeight: 21,
    marginTop: 9,
  },

  notice: {
    padding: 18,
    borderRadius: 14,
    borderLeftWidth: 4,
    borderWidth: 1,
    marginTop: 10,
    marginBottom: 30,
  },

  noticeTitle: {
    fontFamily: FONTS.heading,
    fontSize: 17,
    fontWeight: "bold",
    marginBottom: 5,
  },
});