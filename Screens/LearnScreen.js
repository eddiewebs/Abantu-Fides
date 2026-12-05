import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';

import { useTheme } from '../theme/ThemeContext';
import { FONTS } from '../theme/colors';

import FeatureCard from '../components/FeatureCard';
import LanguageDashboardScreen from './LanguageDashboardScreen';
import LanguagePathwayScreen from './LanguagePathwayScreen';
import KoineGreekB02Screen from './KoineGreekB02Screen';
import KoineGreekB03Screen from './KoineGreekB03Screen';
import KoineGreekB04Screen from './KoineGreekB04Screen';
import BiblicalHebrewB01Screen from './BiblicalHebrewB01Screen';
import BiblicalHebrewB02Screen from './BiblicalHebrewB02Screen';
import BiblicalHebrewB03Screen from './BiblicalHebrewB03Screen';
import BiblicalHebrewB04Screen from './BiblicalHebrewB04Screen';
import BiblicalAramaicB01Screen from './BiblicalAramaicB01Screen';
import BiblicalAramaicB02Screen from './BiblicalAramaicB02Screen';
import BiblicalAramaicB03Screen from './BiblicalAramaicB03Screen';
import BiblicalAramaicB04Screen from './BiblicalAramaicB04Screen';

export default function LearnScreen() {
  const { colors } = useTheme();
  const [activeScreen, setActiveScreen] = useState('academy');

  const backTo = (screen) => () => setActiveScreen(screen);

  if (activeScreen === 'greekDashboard') {
    return (
      <LanguageDashboardScreen
        language="koineGreek"
        onOpenB01={() => setActiveScreen('greekB01')}
        onOpenB02={() => setActiveScreen('greekB02')}
        onOpenB03={() => setActiveScreen('greekB03')}
        onOpenB04={() => setActiveScreen('greekB04')}
      />
    );
  }

  if (activeScreen === 'greekB01') {
    return <LanguagePathwayScreen onBack={backTo('greekDashboard')} />;
  }

  if (activeScreen === 'greekB02') {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <TouchableOpacity
          onPress={backTo('greekDashboard')}
          style={styles.backButton}
        >
          <Text style={[styles.backText, { color: colors.burgundy }]}>‹  Back to Koine Greek</Text>
        </TouchableOpacity>
        <KoineGreekB02Screen onBack={backTo('greekDashboard')} />
      </View>
    );
  }

  if (activeScreen === 'greekB03') {
    return <KoineGreekB03Screen onBack={backTo('greekDashboard')} />;
  }

  if (activeScreen === 'greekB04') {
    return <KoineGreekB04Screen onBack={backTo('greekDashboard')} />;
  }

  if (activeScreen === 'aramaicDashboard') {
    return (
      <LanguageDashboardScreen
        language="biblicalAramaic"
        onOpenB01={() => setActiveScreen('aramaicB01')}
        onOpenB02={() => setActiveScreen('aramaicB02')}
        onOpenB03={() => setActiveScreen('aramaicB03')}
        onOpenB04={() => setActiveScreen('aramaicB04')}
      />
    );
  }

  if (activeScreen === 'aramaicB01') {
    return <BiblicalAramaicB01Screen onBack={backTo('aramaicDashboard')} />;
  }

  if (activeScreen === 'aramaicB02') {
    return <BiblicalAramaicB02Screen onBack={backTo('aramaicDashboard')} />;
  }

  if (activeScreen === 'aramaicB03') {
    return <BiblicalAramaicB03Screen onBack={backTo('aramaicDashboard')} />;
  }

  if (activeScreen === 'aramaicB04') {
    return <BiblicalAramaicB04Screen onBack={backTo('aramaicDashboard')} />;
  }

  if (activeScreen === 'hebrewDashboard') {
    return (
      <LanguageDashboardScreen
        language="biblicalHebrew"
        onOpenB01={() => setActiveScreen('hebrewB01')}
        onOpenB02={() => setActiveScreen('hebrewB02')}
        onOpenB03={() => setActiveScreen('hebrewB03')}
        onOpenB04={() => setActiveScreen('hebrewB04')}
      />
    );
  }

  if (activeScreen === 'hebrewB01') {
    return <BiblicalHebrewB01Screen onBack={backTo('hebrewDashboard')} />;
  }

  if (activeScreen === 'hebrewB02') {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <TouchableOpacity
          onPress={backTo('hebrewDashboard')}
          style={styles.backButton}
        >
          <Text style={[styles.backText, { color: colors.burgundy }]}>‹  Back to Biblical Hebrew</Text>
        </TouchableOpacity>
        <BiblicalHebrewB02Screen />
      </View>
    );
  }

  if (activeScreen === 'hebrewB03') {
    return <BiblicalHebrewB03Screen onBack={backTo('hebrewDashboard')} />;
  }

  if (activeScreen === 'hebrewB04') {
    return <BiblicalHebrewB04Screen onBack={backTo('hebrewDashboard')} />;
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={[styles.brand, { color: colors.gold }]}>ABANTU FIDES</Text>
        <Text style={[styles.heading, { color: colors.burgundy }]}>
          Biblical Language Academy
        </Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>
          Build your knowledge of the original biblical languages.
        </Text>
      </View>

      <FeatureCard
        icon="Α"
        title="Koine Greek"
        description="Explore Foundation, Intermediate and Advanced Greek courses."
        onPress={() => setActiveScreen('greekDashboard')}
      />

      <FeatureCard
        icon="א"
        title="Biblical Hebrew"
        description="Study Hebrew vocabulary, grammar, verb systems and biblical texts."
        onPress={() => setActiveScreen('hebrewDashboard')}
      />

      <FeatureCard
        icon="א"
        title="Biblical Aramaic"
        description="Discover the language of selected biblical passages."
        onPress={() => setActiveScreen('aramaicDashboard')}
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
        <Text style={[styles.noteTitle, { color: colors.burgundy }]}>
          Your Academic Journey
        </Text>
        <Text style={[styles.noteText, { color: colors.muted }]}>
          Lessons, assignments, examinations and academic progress are
          organised into structured language learning pathways.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 18, paddingBottom: 35 },
  header: { marginBottom: 22 },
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
  backButton: {
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  backText: {
    fontSize: 14,
    fontWeight: '600',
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
