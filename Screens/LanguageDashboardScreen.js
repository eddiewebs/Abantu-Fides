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

// Each published course contributes to its language dashboard.
// Add future courses here when their lessons are ready.
const COURSES = [
  {
    id: 'B01',
    title: 'Foundations',
    subtitle: 'The Greek alphabet and reading basics',
    status: 'available',
    totalLessons: 9,
    storageKey: 'ABANTU_FIDES_KOINE_B01_PROGRESS',
  },
 {
  id: 'B02',
  title: 'Elementary Greek',
  subtitle: 'Building vocabulary and grammar',
  status: 'available',
  totalLessons: 9,
  storageKey: 'ABANTU_FIDES_KOINE_B02_PROGRESS',
},
  {
    id: 'B03',
    title: 'Intermediate Greek',
    subtitle: 'Developing reading skills',
    status: 'planned',
  },
  {
    id: 'B04',
    title: 'Advanced Greek',
    subtitle: 'Reading and interpreting New Testament texts',
    status: 'planned',
  },
];

export default function LanguageDashboardScreen({
  onOpenB01,
  onOpenB02,
}) {
  const { colors } = useTheme();

  const [courseProgress, setCourseProgress] = useState({});
  const [loading, setLoading] = useState(true);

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

  useEffect(() => {
    let active = true;

    async function loadLanguageProgress() {
      try {
        const savedProgress = {};

        for (const course of COURSES) {
          if (course.status !== 'available') continue;

          const stored = await AsyncStorage.getItem(
            course.storageKey
          );

          if (stored) {
            savedProgress[course.id] = JSON.parse(stored);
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
      } finally {
        if (active) setLoading(false);
      }
    }

    loadLanguageProgress();

    return () => {
      active = false;
    };
  }, []);

  const availableCourses = COURSES.filter(
    (course) => course.status === 'available'
  );

  const totalLessons = availableCourses.reduce(
    (total, course) => total + course.totalLessons,
    0
  );

  const completedLessons = availableCourses.reduce(
    (total, course) => {
      const completed =
        courseProgress[course.id]?.completedLessons || [];

      return total + completed.length;
    },
    0
  );

  const progress = totalLessons > 0
    ? Math.round((completedLessons / totalLessons) * 100)
    : 0;

  const remainingLessons = Math.max(
    totalLessons - completedLessons,
    0
  );

  const isFoundationComplete =
    availableCourses.length > 0 &&
    completedLessons === totalLessons;

  const getCourseProgress = (course) => {
    const completed =
      courseProgress[course.id]?.completedLessons || [];

    return {
      completed: completed.length,
      percentage: Math.round(
        (completed.length / course.totalLessons) * 100
      ),
    };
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
          Koine Greek
        </Text>

        <Text style={[styles.subtitle, { color: palette.muted }]}>
          Κοινὴ Ἑλληνική
        </Text>

        <Text style={[styles.description, { color: palette.muted }]}>
          Your journey into the language of the New Testament.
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
              {isFoundationComplete
                ? 'Foundation mastered!'
                : 'Keep exploring'}
            </Text>

            <Text style={styles.progressInfoText}>
              {completedLessons} of {totalLessons} published lessons
completed.
            </Text>

            <Text style={styles.progressInfoText}>
              {remainingLessons} lessons remaining in the published pathway.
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
            { backgroundColor: palette.surface, borderColor: palette.border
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
            { backgroundColor: palette.surface, borderColor: palette.border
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
          Explore the stages of Koine Greek.
        </Text>
      </View>

      {COURSES.map((course, index) => {
        const available = course.status === 'available';
        const stats = available
          ? getCourseProgress(course)
          : null;

        return (
          <TouchableOpacity
            key={course.id}
            activeOpacity={available ? 0.8 : 1}
            disabled={!available}
          onPress={
  course.id === 'B01'
    ? onOpenB01
    : course.id === 'B02'
      ? onOpenB02
      : undefined
}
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

              <Text style={[styles.courseSubtitle, { color: palette.muted
}]}>
                {course.subtitle}
              </Text>

              {available ? (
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

                  <Text style={[styles.courseStatus, { color:
palette.success }]}>
                    {stats.completed} of {course.totalLessons} lessons
completed
                  </Text>
                </>
              ) : (
                <Text style={[styles.courseStatus, { color: palette.gold
}]}>
                  Coming soon
                </Text>
              )}
            </View>

            <Text style={[styles.courseArrow, { color: palette.gold }]}>
              {available ? '›' : '·'}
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
          {isFoundationComplete ? '🏆' : '✦'}
        </Text>

        <View style={styles.achievementDetails}>
          <Text style={[styles.achievementTitle, { color: palette.burgundy
}]}>
            {isFoundationComplete
              ? 'Foundation Scholar'
              : 'Your achievements await'}
          </Text>

          <Text style={[styles.achievementText, { color: palette.muted }]}>
            {isFoundationComplete
              ? 'You have completed every currently published Koine Greek
foundation lesson.'
              : 'Complete lessons and assessments to earn learning
milestones.'}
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

  subtitle: {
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