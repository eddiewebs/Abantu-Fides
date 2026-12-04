import React, { useState } from 'react';

import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';

import { useTheme } from '../theme/ThemeContext';
import { FONTS } from '../theme/colors';

import FeatureCard from '../components/FeatureCard';
import LanguageDashboardScreen from './LanguageDashboardScreen';
import LanguagePathwayScreen from './LanguagePathwayScreen';
import KoineGreekB02Screen from './KoineGreekB02Screen';

export default function LearnScreen() {
  const { colors } = useTheme();
  const [showKoineB02, setShowKoineB02] = useState(false);

  const [showKoineDashboard, setShowKoineDashboard] =
    useState(false);

  const [showKoinePathway, setShowKoinePathway] =
    useState(false);

  // Open the existing B01 lessons from the dashboard
  if (showKoinePathway) {
    return (
      <LanguagePathwayScreen
        onBack={() => setShowKoinePathway(false)}
      />
    );
  }

  // Open the overall Koine Greek language dashboard
  if (showKoineB02) {
  return (
    <KoineGreekB02Screen
      onBack={() => setShowKoineB02(false)}
    />
  );
}
  if (showKoineDashboard) {
    return (
      <LanguageDashboardScreen
  onOpenB01={() => setShowKoinePathway(true)}
  onOpenB02={() => setShowKoineB02(true)}
/>
    );
  }

  // Biblical Language Academy landing page
  return (
    <ScrollView
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text
          style={[
            styles.brand,
            { color: colors.gold },
          ]}
        >
          ABANTU FIDES
        </Text>

        <Text
          style={[
            styles.heading,
            { color: colors.burgundy },
          ]}
        >
          Biblical Language Academy
        </Text>

        <Text
          style={[
            styles.subtitle,
            { color: colors.muted },
          ]}
        >
          Build your knowledge of the original biblical languages.
        </Text>
      </View>

      <FeatureCard
        icon="Α"
        title="Koine Greek"
        description="Explore Foundation, Intermediate and Advanced Greek
courses."
        onPress={() => setShowKoineDashboard(true)}
      />

      <FeatureCard
        icon="א"
        title="Biblical Hebrew"
        description="Explore Hebrew vocabulary, grammar and biblical texts."
      />

      <FeatureCard
        icon="א"
        title="Biblical Aramaic"
        description="Discover the language of selected biblical passages."
      />

      <View
        style={[
          styles.note,
          {
            backgroundColor: colors.surface,
            borderLeftColor: colors.gold,
            borderColor: colors.border,
          },
        ]}
      >
        <Text
          style={[
            styles.noteTitle,
            { color: colors.burgundy },
          ]}
        >
          Your Academic Journey
        </Text>

        <Text
          style={[
            styles.noteText,
            { color: colors.muted },
          ]}
        >
          Lessons, assignments, examinations and academic
          progress are organised into structured language
          learning pathways.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  content: {
    padding: 18,
    paddingBottom: 35,
  },

  header: {
    marginBottom: 22,
  },

  brand: {
    fontFamily: FONTS.heading,
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2.5,
    marginBottom: 8,
  },

  heading: {
    fontFamily: FONTS.heading,
    fontSize: 24,
    fontWeight: 'bold',
  },

  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 13,
    lineHeight: 21,
    marginTop: 8,
  },

  note: {
    padding: 18,
    borderRadius: 14,
    marginTop: 15,
    marginBottom: 30,
    borderLeftWidth: 4,
    borderWidth: 1,
  },

  noteTitle: {
    fontFamily: FONTS.heading,
    fontSize: 17,
    fontWeight: 'bold',
  },

  noteText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    lineHeight: 20,
    marginTop: 8,
  },
});