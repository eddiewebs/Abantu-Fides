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

export default function AIScreen() {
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
        <Text style={[styles.eyebrow, { color: colors.gold }]}>
          INTELLIGENT ACADEMIC ASSISTANCE
        </Text>

        <Text style={[styles.heading, { color: colors.burgundy }]}>
          FIDES Intelligence
        </Text>

        <Text style={[styles.description, { color: colors.muted }]}>
          Your academic companion for understanding,
          studying and researching biblical languages.
        </Text>
      </View>

      <FeatureCard
        icon="Α"
        title="Biblical Language Tutor"
        description="Learn Greek and Hebrew vocabulary, grammar and
sentence construction."
      />

      <FeatureCard
        icon="Π"
        title="Language Professor"
        description="Explore advanced morphology, syntax and linguistic
concepts."
      />

      <FeatureCard
        icon="⌕"
        title="Academic Research Assistant"
        description="Develop research questions and understand academic
publications."
      />

      <FeatureCard
        icon="✧"
        title="Personal Study Coach"
        description="Organise your studies, revise lessons and evaluate
your progress."
      />

      <FeatureCard
        icon="Ω"
        title="FIDES Word Intelligence"
        description="Investigate original biblical words and their
grammatical structures."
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
          Academic Integrity
        </Text>

        <Text style={[styles.noticeText, { color: colors.muted }]}>
          FIDES AI must distinguish established scholarship,
          disputed interpretations and uncertainty. It must
          never invent academic references.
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

  eyebrow: {
    fontFamily: FONTS.body,
    fontSize: 10,
    fontWeight: "bold",
    letterSpacing: 2,
  },

  heading: {
    fontFamily: FONTS.heading,
    fontSize: 29,
    fontWeight: "bold",
    marginTop: 10,
    letterSpacing: 0.3,
  },

  description: {
    fontFamily: FONTS.body,
    fontSize: 14,
    lineHeight: 23,
    marginTop: 10,
  },

  notice: {
    padding: 18,
    borderRadius: 14,
    borderLeftWidth: 4,
    borderWidth: 1,
    marginTop: 8,
    marginBottom: 30,
  },

  noticeTitle: {
    fontFamily: FONTS.heading,
    fontSize: 17,
    fontWeight: "bold",
  },

  noticeText: {
    fontFamily: FONTS.body,
    lineHeight: 22,
    marginTop: 8,
    fontSize: 13,
  },
});