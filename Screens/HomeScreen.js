import React from "react";

import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import { useTheme } from "../theme/ThemeContext";
import { FONTS } from "../theme/colors";

import FeatureCard from "../components/FeatureCard";

export default function HomeScreen({ onBeginLearning }) {
  const { colors } = useTheme();

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <View
        style={[
          styles.hero,
          { backgroundColor: colors.burgundyDark },
        ]}
      >
        <Text style={[styles.eyebrow, { color: colors.gold }]}>
          FAITH. KNOWLEDGE. WISDOM.
        </Text>

        <Text
          style={[
            styles.heroTitle,
            { color: "#FFFCF6" },
          ]}
        >
          Discover the{"\n"}
          Languages of{"\n"}
          the Bible.
        </Text>

        <Text
          style={[
            styles.heroDescription,
            { color: colors.textLight },
          ]}
        >
          A dedicated academic environment for studying
          Biblical Greek and Hebrew.
        </Text>

        <TouchableOpacity
          style={[
            styles.button,
            { backgroundColor: colors.gold },
          ]}
          activeOpacity={0.8}
          onPress={onBeginLearning}
        >
          <Text
            style={[
              styles.buttonText,
              { color: colors.charcoal },
            ]}
          >
            Begin Learning →
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Your Learning Environment
        </Text>

        <Text style={[styles.subtitle, { color: colors.muted }]}>
          Explore your academic journey.
        </Text>

        <FeatureCard
          icon="Α"
          title="Koine Greek"
          description="Study the original language of the New Testament."
        />

        <FeatureCard
          icon="א"
          title="Biblical Hebrew"
          description="Explore the language of the Old Testament."
        />

        <FeatureCard
          icon="✧"
          title="FIDES Intelligence"
          description="Intelligent academic assistance for biblical
language learning."
        />

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Academic Resources
        </Text>

        <View
          style={[
            styles.resource,
            {
              backgroundColor: colors.surface,
              borderLeftColor: colors.gold,
              borderColor: colors.border,
            },
          ]}
        >
          <Text
            style={[
              styles.resourceTitle,
              { color: colors.burgundy },
            ]}
          >
            Biblical Text Laboratory
          </Text>

          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Investigate original biblical texts and individual words.
          </Text>
        </View>

        <View
          style={[
            styles.resource,
            {
              backgroundColor: colors.surface,
              borderLeftColor: colors.gold,
              borderColor: colors.border,
            },
          ]}
        >
          <Text
            style={[
              styles.resourceTitle,
              { color: colors.burgundy },
            ]}
          >
            Digital Library
          </Text>

          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Explore books, research papers and personal study materials.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  hero: {
    margin: 16,
    padding: 25,
    borderRadius: 20,
  },

  eyebrow: {
    fontFamily: FONTS.body,
    fontSize: 10,
    fontWeight: "bold",
    letterSpacing: 2,
  },

  heroTitle: {
    fontFamily: FONTS.heading,
    fontSize: 35,
    fontWeight: "bold",
    lineHeight: 43,
    marginTop: 18,
  },

  heroDescription: {
    fontFamily: FONTS.body,
    fontSize: 14,
    lineHeight: 22,
    marginTop: 14,
  },

  button: {
    padding: 15,
    borderRadius: 10,
    alignSelf: "flex-start",
    marginTop: 23,
  },

  buttonText: {
    fontFamily: FONTS.body,
    fontWeight: "bold",
    fontSize: 13,
  },

  content: {
    paddingHorizontal: 17,
    paddingBottom: 25,
  },

  sectionTitle: {
    fontFamily: FONTS.heading,
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 20,
  },

  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 13,
    lineHeight: 21,
    marginTop: 5,
    marginBottom: 13,
  },

  resource: {
    padding: 17,
    borderRadius: 13,
    borderLeftWidth: 4,
    borderWidth: 1,
    marginBottom: 12,
  },

  resourceTitle: {
    fontFamily: FONTS.heading,
    fontSize: 15,
    fontWeight: "bold",
  },
});