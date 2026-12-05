import React, { useState } from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from "react-native";

import { useTheme } from "../theme/ThemeContext";
import { FONTS } from "../theme/colors";

const ACADEMIC_LEVELS = [
  "Certificate",
  "Diploma",
  "Bachelor's Degree",
  "Master's Degree",
  "Doctorate (PhD)",
  "Independent Learner",
  "Other",
];

const STUDY_AREAS = [
  "Theology",
  "Biblical Studies",
  "Religious Studies",
  "Philosophy",
  "Languages",
  "Other",
];

const LANGUAGES = [
  "Koine Greek",
  "Biblical Hebrew",
  "Biblical Aramaic",
];

export default function AcademicProfileScreen({
  onContinue,
  onBack,
}) {
  const { colors } = useTheme();

  const [fullName, setFullName] = useState("");
  const [institution, setInstitution] = useState("");
  const [country, setCountry] = useState("");
  const [academicLevel, setAcademicLevel] = useState("");
  const [studyArea, setStudyArea] = useState("");
  const [selectedLanguages, setSelectedLanguages] = useState([
    "Koine Greek",
  ]);

  function toggleLanguage(language) {
    setSelectedLanguages((previous) =>
      previous.includes(language)
        ? previous.filter((item) => item !== language)
        : [...previous, language]
    );
  }

  function handleContinue() {
    if (!fullName.trim() || !country.trim()) {
      alert("Please enter your full name and country.");
      return;
    }

    if (!academicLevel || !studyArea) {
      alert("Please select your academic level and area of study.");
      return;
    }

    if (selectedLanguages.length === 0) {
      alert("Please select at least one biblical language.");
      return;
    }

    if (onContinue) {
      onContinue({
        fullName: fullName.trim(),
        institution: institution.trim(),
        country: country.trim(),
        academicLevel,
        studyArea,
        selectedLanguages,
      });
    }
  }

  function renderOptions(options, selected, onSelect) {
    return (
      <View style={styles.options}>
        {options.map((option) => {
          const active = selected === option;

          return (
            <TouchableOpacity
              key={option}
              style={[
                styles.option,
                {
                  backgroundColor: active
                    ? colors.burgundy
                    : colors.surface,
                  borderColor: active
                    ? colors.gold
                    : colors.border,
                },
              ]}
              onPress={() => onSelect(option)}
            >
              <Text
                style={[
                  styles.optionText,
                  {
                    color: active
                      ? "#FFFCF6"
                      : colors.text,
                  },
                ]}
              >
                {option}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    );
  }

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.content}>

        <Text style={[styles.brand, { color: colors.burgundy }]}>
          ABANTU FIDES
        </Text>

        <Text style={[styles.heading, { color: colors.text }]}>
          Your Academic Profile
        </Text>

        <Text style={[styles.description, { color: colors.muted }]}>
          Tell us about your academic background so we
          can organise your learning experience.
        </Text>

        {/* PERSONAL INFORMATION */}

        <Text style={[styles.sectionTitle, { color: colors.gold }]}>
          Personal Information
        </Text>

        <Text style={[styles.label, { color: colors.text }]}>
          Full Name *
        </Text>

        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              color: colors.text,
            },
          ]}
          placeholder="Your full name"
          placeholderTextColor={colors.muted}
          value={fullName}
          onChangeText={setFullName}
        />

        <Text style={[styles.label, { color: colors.text }]}>
          Country *
        </Text>

        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              color: colors.text,
            },
          ]}
          placeholder="Your country"
          placeholderTextColor={colors.muted}
          value={country}
          onChangeText={setCountry}
        />

        {/* ACADEMIC INFORMATION */}

        <Text style={[styles.sectionTitle, { color: colors.gold }]}>
          Academic Background
        </Text>

        <Text style={[styles.label, { color: colors.text }]}>
          Institution
        </Text>

        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              color: colors.text,
            },
          ]}
          placeholder="University, seminary or college"
          placeholderTextColor={colors.muted}
          value={institution}
          onChangeText={setInstitution}
        />

        <Text style={[styles.label, { color: colors.text }]}>
          Academic Level *
        </Text>

        {renderOptions(
          ACADEMIC_LEVELS,
          academicLevel,
          setAcademicLevel
        )}

        <Text style={[styles.label, { color: colors.text }]}>
          Area of Study *
        </Text>

        {renderOptions(
          STUDY_AREAS,
          studyArea,
          setStudyArea
        )}

        {/* LANGUAGE PREFERENCES */}

        <Text style={[styles.sectionTitle, { color: colors.gold }]}>
          Biblical Language Preferences
        </Text>

        <Text style={[styles.description, { color: colors.muted }]}>
          Select the languages you want to study.
          You can change these preferences later.
        </Text>

        {LANGUAGES.map((language) => {
          const active = selectedLanguages.includes(language);

          return (
            <TouchableOpacity
              key={language}
              style={[
                styles.languageOption,
                {
                  backgroundColor: active
                    ? colors.burgundyDark
                    : colors.surface,
                  borderColor: active
                    ? colors.gold
                    : colors.border,
                },
              ]}
              onPress={() => toggleLanguage(language)}
            >
              <Text
                style={[
                  styles.languageText,
                  {
                    color: active
                      ? "#FFFCF6"
                      : colors.text,
                  },
                ]}
              >
                {active ? "✓ " : "○ "}
                {language}
              </Text>
            </TouchableOpacity>
          );
        })}

        {/* ACTIONS */}

        <TouchableOpacity
          style={[
            styles.continueButton,
            { backgroundColor: colors.burgundy },
          ]}
          onPress={handleContinue}
        >
          <Text style={styles.continueText}>
            Continue →
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.backButton}
          onPress={onBack}
        >
          <Text style={[styles.backText, { color: colors.gold }]}>
            ← Go Back
          </Text>
        </TouchableOpacity>

        <Text style={[styles.footer, { color: colors.muted }]}>
          FAITH. KNOWLEDGE. WISDOM.
        </Text>

      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
  },

  content: {
    padding: 22,
    paddingBottom: 45,
  },

  brand: {
    fontFamily: FONTS.heading,
    fontSize: 17,
    fontWeight: "bold",
    letterSpacing: 2,
    textAlign: "center",
    marginBottom: 35,
  },

  heading: {
    fontFamily: FONTS.heading,
    fontSize: 27,
    fontWeight: "bold",
  },

  description: {
    fontFamily: FONTS.body,
    fontSize: 13,
    lineHeight: 22,
    marginTop: 10,
  },

  sectionTitle: {
    fontFamily: FONTS.heading,
    fontSize: 17,
    fontWeight: "bold",
    marginTop: 30,
    marginBottom: 12,
  },

  label: {
    fontFamily: FONTS.body,
    fontSize: 13,
    fontWeight: "bold",
    marginTop: 17,
    marginBottom: 9,
  },

  input: {
    height: 52,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontFamily: FONTS.body,
    fontSize: 13,
  },

  options: {
    marginTop: 2,
  },

  option: {
    padding: 14,
    borderWidth: 1,
    borderRadius: 10,
    marginBottom: 9,
  },

  optionText: {
    fontFamily: FONTS.body,
    fontSize: 13,
  },

  languageOption: {
    padding: 16,
    borderWidth: 1,
    borderRadius: 11,
    marginTop: 10,
  },

  languageText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: "bold",
  },

  continueButton: {
    height: 54,
    borderRadius: 11,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 35,
  },

  continueText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: "bold",
    color: "#FFFCF6",
  },

  backButton: {
    alignItems: "center",
    marginTop: 22,
  },

  backText: {
    fontFamily: FONTS.body,
    fontSize: 13,
    fontWeight: "bold",
  },

  footer: {
    fontFamily: FONTS.body,
    fontSize: 10,
    letterSpacing: 2,
    textAlign: "center",
    marginTop: 35,
  },
});