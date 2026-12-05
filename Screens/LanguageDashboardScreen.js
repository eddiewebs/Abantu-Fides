import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { useTheme } from '../theme/ThemeContext';
import { FONTS } from '../theme/colors';

/*
 * ABANTU FIDES
 * Shared dashboard configuration.
 * Each language has independent progress storage.
 */

const LANGUAGE_CONFIG = {
  koineGreek: {
    name: 'Koine Greek',
    nativeName: 'Κοινὴ Ἑλληνική',
    description: 'Your journey into the language of the New Testament.',
    sectionDescription: 'Four progressive stages of Koine Greek.',
    courses: [
      {
        id: 'B01',
        title: 'Foundations',
        subtitle: 'The Greek alphabet and reading basics',
        totalLessons: 9,
        storageKey: 'ABANTU_FIDES_KOINE_B01_PROGRESS',
        status: 'available',
      },
      {
        id: 'B02',
        title: 'Elementary Greek',
        subtitle: 'Nouns, articles and foundational grammar',
        totalLessons: 9,
        storageKey: 'ABANTU_FIDES_KOINE_B02_PROGRESS',
        status: 'available',
      },
      {
        id: 'B03',
        title: 'Intermediate Greek',
        subtitle: 'Verbs, participles and advanced sentence structures',
        totalLessons: 18,
        storageKey: 'ABANTU_FIDES_KOINE_B03_PROGRESS',
        status: 'available',
      },
      {
        id: 'B04',
        title: 'Advanced Greek',
        subtitle: 'Advanced syntax and New Testament exegesis',
        totalLessons: 18,
        storageKey: 'ABANTU_FIDES_KOINE_B04_PROGRESS',
        status: 'available',
      },
    ],
  },

  biblicalHebrew: {
    name: 'Biblical Hebrew',
    nativeName: 'עִבְרִית מִקְרָאִית',
    description: 'Begin studying the language of the Hebrew Scriptures.',
    sectionDescription: 'Your progressive Biblical Hebrew pathway.',
    courses: [
      {
        id: 'B01',
        title: 'Foundations of Biblical Hebrew',
        subtitle: 'Introduction to Hebrew letters and reading',
        totalLessons: 9,
        storageKey: 'ABANTU_FIDES_BIBLICAL_HEBREW_B01_PROGRESS',
        status: 'available',
      },
      {
        id: 'B02',
        title: 'Elementary Biblical Hebrew',
        subtitle: 'Vocabulary and foundational grammar',
        totalLessons: 10,
        storageKey: 'ABANTU_FIDES_BIBLICAL_HEBREW_B02_PROGRESS',
        status: 'available',
      },
      {
        id: 'B03',
        title: 'Intermediate Biblical Hebrew',
        subtitle: 'Verb systems, syntax and guided biblical reading',
        totalLessons: 10,
        storageKey: 'ABANTU_FIDES_BIBLICAL_HEBREW_B03_PROGRESS',
        status: 'available',
      },
      {
        id: 'B04',
        title: 'Advanced Biblical Hebrew',
        subtitle: 'Advanced syntax, discourse, poetry and exegesis',
        totalLessons: 10,
        storageKey: 'ABANTU_FIDES_BIBLICAL_HEBREW_B04_PROGRESS',
        status: 'available',
      },
    ],
  },

  biblicalAramaic: {
    name: 'Biblical Aramaic',
    nativeName: 'אֲרָמִית מִקְרָאִית',
    description: 'Begin studying the Aramaic portions of Scripture.',
    sectionDescription: 'Your Biblical Aramaic foundation pathway.',
    courses: [
      {
        id: 'B01',
        title: 'Foundations of Biblical Aramaic',
        subtitle: 'Script, pronunciation, vocabulary and basic grammar',
        totalLessons: 10,
        storageKey: 'ABANTU_FIDES_BIBLICAL_ARAMAIC_B01_PROGRESS',
        status: 'available',
      },
      {
        id: 'B02',
        title: 'Elementary Biblical Aramaic',
        subtitle: 'Noun states, suffixes, verbal forms and guided reading',
        totalLessons: 10,
        storageKey: 'ABANTU_FIDES_BIBLICAL_ARAMAIC_B02_PROGRESS',
        status: 'available',
      },
      {
        id: 'B03',
        title: 'Intermediate Biblical Aramaic',
        subtitle: 'Verbal stems, clause syntax and guided biblical reading',
        totalLessons: 10,
        storageKey: 'ABANTU_FIDES_BIBLICAL_ARAMAIC_B03_PROGRESS',
        status: 'available',
      },
      {
        id: 'B04',
        title: 'Advanced Biblical Aramaic',
        subtitle: 'Textual awareness, advanced syntax and exegesis',
        totalLessons: 10,
        storageKey: 'ABANTU_FIDES_BIBLICAL_ARAMAIC_B04_PROGRESS',
        status: 'available',
      },
    ],
  }
};

export default function LanguageDashboardScreen({
  language = 'koineGreek',
  onOpenB01,
  onOpenB02,
  onOpenB03,
  onOpenB04,
}) {
  const { colors } = useTheme();

  const [courseProgress, setCourseProgress] = useState({});
  const [loading, setLoading] = useState(true);

  const config =
    LANGUAGE_CONFIG[language] || LANGUAGE_CONFIG.koineGreek;

  const handlers = {
    B01: onOpenB01,
    B02: onOpenB02,
    B03: onOpenB03,
    B04: onOpenB04,
  };

  const palette = {
    background: colors.background || '#F5F0E7',
    surface: colors.surface || '#FFFCF6',
    burgundy: colors.burgundy || '#541C2B',
    gold: colors.gold || '#B18A4A',
    text: colors.text || '#292524',
    muted: colors.muted || '#77716D',
    border: colors.border || '#DED5C8',
    success: '#287A4B',
  };

  /*
   * Load only the progress belonging to the selected language.
   * The course list is obtained inside the effect.
   */

  useEffect(() => {
    let active = true;

    async function loadLanguageProgress() {
      setLoading(true);

      try {
        const coursesToLoad =
          LANGUAGE_CONFIG[language]?.courses ||
          LANGUAGE_CONFIG.koineGreek.courses;

        const savedProgress = {};

        for (const course of coursesToLoad) {
          if (!course.storageKey) continue;
          if (course.status !== 'available') continue;

          try {
            const stored = await AsyncStorage.getItem(
              course.storageKey
            );

            if (!stored) {
              savedProgress[course.id] = {
                completedLessons: [],
              };
              continue;
            }

            const parsed = JSON.parse(stored);

            const completed = Array.isArray(
              parsed?.completedLessons
            )
              ? parsed.completedLessons
              : [];

            const validCompleted = course.totalLessons
              ? completed.filter(
                  (id) =>
                    Number.isInteger(id) &&
                    id >= 1 &&
                    id <= course.totalLessons
                )
              : completed.filter(
                  (id) => Number.isInteger(id) && id >= 1
                );

            savedProgress[course.id] = {
              completedLessons: [...new Set(validCompleted)],
            };
          } catch (courseError) {
            console.log(
              `Could not read ${course.id} progress:`,
              courseError
            );

            savedProgress[course.id] = {
              completedLessons: [],
            };
          }
        }

        if (active) {
          setCourseProgress(savedProgress);
        }
      } catch (error) {
        console.log(
          'Language dashboard loading error:',
          error
        );

        if (active) {
          setCourseProgress({});
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadLanguageProgress();

    return () => {
      active = false;
    };
  }, [language]);

  const availableCourses = config.courses.filter(
    (course) => course.status === 'available'
  );

  const coursesWithKnownTotals = availableCourses.filter(
    (course) =>
      Number.isInteger(course.totalLessons) &&
      course.totalLessons > 0
  );

  const totalLessons = coursesWithKnownTotals.reduce(
    (total, course) => total + course.totalLessons,
    0
  );

  const completedLessons = coursesWithKnownTotals.reduce(
    (total, course) => {
      const completed =
        courseProgress[course.id]?.completedLessons || [];

      return total + completed.length;
    },
    0
  );

  const progress = totalLessons > 0
    ? Math.min(
        100,
        Math.round((completedLessons / totalLessons) * 100)
      )
    : 0;

  const remainingLessons = Math.max(
    totalLessons - completedLessons,
    0
  );

  const allKnownLessonsComplete =
    totalLessons > 0 &&
    completedLessons === totalLessons;

  const getCourseStats = (course) => {
    const completed =
      courseProgress[course.id]?.completedLessons || [];

    const percentage =
      course.totalLessons > 0
        ? Math.min(
            100,
            Math.round(
              (completed.length / course.totalLessons) * 100
            )
          )
        : null;

    return {
      completed: completed.length,
      percentage,
    };
  };

  const openCourse = (course) => {
    if (course.status !== 'available') return;

    const handler = handlers[course.id];

    if (typeof handler === 'function') {
      handler();
    }
  };

  return (
    <ScrollView
      style={[
        styles.container,
        { backgroundColor: palette.background },
      ]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* LANGUAGE HEADER */}

      <View style={styles.header}>
        <Text style={[styles.brand, { color: palette.gold }]}>
          ABANTU FIDES
        </Text>

        <Text style={[styles.heading, { color: palette.burgundy }]}>
          {config.name}
        </Text>

        <Text style={[styles.nativeName, { color: palette.muted }]}>
          {config.nativeName}
        </Text>

        <Text style={[styles.description, { color: palette.muted }]}>
          {config.description}
        </Text>
      </View>

      {/* MAIN PROGRESS CARD */}

      <View
        style={[
          styles.heroCard,
          { backgroundColor: palette.burgundy },
        ]}
      >
        <Text style={styles.heroEyebrow}>
          YOUR LANGUAGE JOURNEY
        </Text>

        <Text style={styles.heroTitle}>
          Every lesson brings you closer.
        </Text>

        <View style={styles.progressRow}>
          <View style={styles.progressCircle}>
            {loading ? (
              <ActivityIndicator color="#B18A4A" />
            ) : (
              <>
                <Text style={styles.progressNumber}>
                  {progress}%
                </Text>

                <Text style={styles.progressLabel}>
                  COMPLETE
                </Text>
              </>
            )}
          </View>

          <View style={styles.progressInfo}>
            <Text style={styles.progressInfoTitle}>
              {allKnownLessonsComplete
                ? 'Pathway milestone achieved!'
                : 'Keep exploring'}
            </Text>

            <Text style={styles.progressInfoText}>
              {completedLessons} of {totalLessons} lessons completed.
            </Text>

            <Text style={styles.progressInfoText}>
              {remainingLessons} lessons remaining in courses with
              configured lesson totals.
            </Text>
          </View>
        </View>

        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${progress}%` },
            ]}
          />
        </View>

        <Text style={styles.heroFooter}>
          FAITH. KNOWLEDGE. WISDOM.
        </Text>
      </View>

      {/* STATISTICS */}

      <View style={styles.statsRow}>
        <View
          style={[
            styles.statCard,
            {
              backgroundColor: palette.surface,
              borderColor: palette.border,
            },
          ]}
        >
          <Text style={[styles.statNumber, { color: palette.burgundy }]}>
            {completedLessons}
          </Text>

          <Text style={[styles.statLabel, { color: palette.muted }]}>
            Lessons completed
          </Text>
        </View>

        <View
          style={[
            styles.statCard,
            {
              backgroundColor: palette.surface,
              borderColor: palette.border,
            },
          ]}
        >
          <Text style={[styles.statNumber, { color: palette.gold }]}>
            {availableCourses.length}
          </Text>

          <Text style={[styles.statLabel, { color: palette.muted }]}>
            Published courses
          </Text>
        </View>
      </View>

      {/* COURSE JOURNEY */}

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: palette.burgundy }]}>
          Your academic journey
        </Text>

        <Text style={[styles.sectionSubtitle, { color: palette.muted }]}>
          {config.sectionDescription}
        </Text>
      </View>

      {config.courses.map((course) => {
        const available = course.status === 'available';
        const canOpen =
          available &&
          typeof handlers[course.id] === 'function';

        const stats = getCourseStats(course);

        return (
          <TouchableOpacity
            key={`${language}-${course.id}`}
            activeOpacity={canOpen ? 0.8 : 1}
            disabled={!canOpen}
            onPress={() => openCourse(course)}
            style={[
              styles.courseCard,
              {
                backgroundColor: palette.surface,
                borderColor: palette.border,
                opacity: available ? 1 : 0.72,
              },
            ]}
          >
            <View
              style={[
                styles.courseNumber,
                {
                  backgroundColor: available
                    ? palette.burgundy
                    : palette.border,
                },
              ]}
            >
              <Text style={styles.courseNumberText}>
                {course.id}
              </Text>
            </View>

            <View style={styles.courseDetails}>
              <Text style={[styles.courseTitle, { color: palette.text }]}>
                {course.title}
              </Text>

              <Text
                style={[
                  styles.courseSubtitle,
                  { color: palette.muted },
                ]}
              >
                {course.subtitle}
              </Text>

              {available ? (
                <>
                  {stats.percentage !== null ? (
                    <>
                      <View style={styles.courseProgressTrack}>
                        <View
                          style={[
                            styles.courseProgressFill,
                            {
                              width: `${stats.percentage}%`,
                              backgroundColor: palette.gold,
                            },
                          ]}
                        />
                      </View>

                      <Text
                        style={[
                          styles.courseStatus,
                          { color: palette.success },
                        ]}
                      >
                        {stats.completed} of {course.totalLessons} lessons
                        completed
                      </Text>
                    </>
                  ) : (
                    <Text
                      style={[
                        styles.courseStatus,
                        { color: palette.muted },
                      ]}
                    >
                      {stats.completed} lessons completed · total pending
                    </Text>
                  )}

                  {!canOpen && (
                    <Text
                      style={[
                        styles.courseStatus,
                        { color: palette.gold },
                      ]}
                    >
                      Navigation connection pending
                    </Text>
                  )}
                </>
              ) : (
                <Text
                  style={[
                    styles.courseStatus,
                    { color: palette.gold },
                  ]}
                >
                  Coming soon
                </Text>
              )}
            </View>

            <Text style={[styles.courseArrow, { color: palette.gold }]}>
              {canOpen ? '›' : '·'}
            </Text>
          </TouchableOpacity>
        );
      })}

      {/* ACHIEVEMENTS */}

      <View
        style={[
          styles.achievementCard,
          {
            backgroundColor: palette.surface,
            borderColor: palette.gold,
          },
        ]}
      >
        <Text style={styles.achievementIcon}>
          {allKnownLessonsComplete ? '🏆' : '✦'}
        </Text>

        <View style={styles.achievementDetails}>
          <Text
            style={[
              styles.achievementTitle,
              { color: palette.burgundy },
            ]}
          >
            {allKnownLessonsComplete
              ? `${config.name} milestone`
              : 'Your achievements await'}
          </Text>

          <Text
            style={[
              styles.achievementText,
              { color: palette.muted },
            ]}
          >
            {allKnownLessonsComplete
              ? 'You have completed all lessons with configured totals in this pathway.'
              : 'Complete lessons and assessments to earn learning milestones.'}
          </Text>
        </View>
      </View>

      <Text style={[styles.footer, { color: palette.muted }]}>
        ABANTU FIDES · Faith. Knowledge. Wisdom.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  content: {
    padding: 18,
    paddingBottom: 45,
  },

  header: {
    marginBottom: 22,
  },

  brand: {
    fontFamily: FONTS.heading,
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2.5,
  },

  heading: {
    fontFamily: FONTS.heading,
    fontSize: 30,
    fontWeight: 'bold',
    marginTop: 7,
  },

  nativeName: {
    fontSize: 16,
    marginTop: 3,
  },

  description: {
    fontFamily: FONTS.body,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
  },

  heroCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
  },

  heroEyebrow: {
    color: '#E3C58E',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 2,
  },

  heroTitle: {
    color: '#FFF9EF',
    fontFamily: FONTS.heading,
    fontSize: 21,
    fontWeight: 'bold',
    marginTop: 10,
    marginBottom: 20,
  },

  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },

  progressCircle: {
    width: 105,
    height: 105,
    borderRadius: 53,
    borderWidth: 5,
    borderColor: '#B18A4A',
    alignItems: 'center',
    justifyContent: 'center',
  },

  progressNumber: {
    color: '#FFF9EF',
    fontSize: 27,
    fontWeight: 'bold',
  },

  progressLabel: {
    color: '#E3C58E',
    fontSize: 8,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginTop: 3,
  },

  progressInfo: {
    flex: 1,
  },

  progressInfoTitle: {
    color: '#FFF9EF',
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 7,
  },

  progressInfoText: {
    color: '#E8DCCB',
    fontSize: 11,
    lineHeight: 17,
    marginBottom: 5,
  },

  progressTrack: {
    height: 7,
    backgroundColor: '#714653',
    borderRadius: 10,
    overflow: 'hidden',
    marginTop: 19,
  },

  progressFill: {
    height: '100%',
    backgroundColor: '#D8B66D',
    borderRadius: 10,
  },

  heroFooter: {
    color: '#E3C58E',
    fontSize: 9,
    letterSpacing: 2,
    textAlign: 'center',
    marginTop: 17,
  },

  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 25,
  },

  statCard: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
  },

  statNumber: {
    fontSize: 25,
    fontWeight: 'bold',
  },

  statLabel: {
    fontSize: 11,
    marginTop: 5,
  },

  sectionHeader: {
    marginBottom: 13,
  },

  sectionTitle: {
    fontFamily: FONTS.heading,
    fontSize: 20,
    fontWeight: 'bold',
  },

  sectionSubtitle: {
    fontSize: 12,
    marginTop: 5,
  },

  courseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 15,
    padding: 14,
    marginBottom: 11,
  },

  courseNumber: {
    width: 47,
    height: 47,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  courseNumberText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },

  courseDetails: {
    flex: 1,
  },

  courseTitle: {
    fontFamily: FONTS.heading,
    fontSize: 15,
    fontWeight: 'bold',
  },

  courseSubtitle: {
    fontSize: 11,
    lineHeight: 16,
    marginTop: 4,
  },

  courseProgressTrack: {
    height: 5,
    backgroundColor: '#E8E0D5',
    borderRadius: 5,
    overflow: 'hidden',
    marginTop: 9,
  },

  courseProgressFill: {
    height: '100%',
    borderRadius: 5,
  },

  courseStatus: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 6,
  },

  courseArrow: {
    fontSize: 25,
    marginLeft: 8,
  },

  achievementCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 15,
    padding: 16,
    marginTop: 15,
  },

  achievementIcon: {
    fontSize: 30,
    marginRight: 13,
  },

  achievementDetails: {
    flex: 1,
  },

  achievementTitle: {
    fontSize: 14,
    fontWeight: 'bold',
  },

  achievementText: {
    fontSize: 11,
    lineHeight: 17,
    marginTop: 5,
  },

  footer: {
    fontSize: 10,
    textAlign: 'center',
    marginTop: 30,
  },
});