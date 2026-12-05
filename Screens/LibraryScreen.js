import React, { useState } from "react";

import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Linking,
  Alert,
} from "react-native";

import { useTheme } from "../theme/ThemeContext";
import { FONTS } from "../theme/colors";

const TABS = ["Discover", "My Library", "Premium"];

export default function LibraryScreen() {
  const { colors } = useTheme();
  const [activeTab, setActiveTab] = useState("Discover");
  const [searchQuery, setSearchQuery] = useState("");

  async function openExternalSearch() {
    const query = searchQuery.trim();

    if (!query) {
      Alert.alert("Search for a book", "Enter a title, author or subject first.");
      return;
    }

    const url =
      "https://www.gutenberg.org/ebooks/search/?query=" +
      encodeURIComponent(query);

    try {
      await Linking.openURL(url);
    } catch (error) {
      Alert.alert(
        "Unable to open the catalogue",
        "Please check your internet connection and try again."
      );
    }
  }

  async function openExternalLibrary() {
    try {
      await Linking.openURL("https://www.gutenberg.org/");
    } catch (error) {
      Alert.alert(
        "Unable to open the source",
        "Please try again when your internet connection is available."
      );
    }
  }

  function renderTabContent() {
    if (activeTab === "My Library") {
      return (
        <View
          style={[
            styles.emptyCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View
            style={[
              styles.largeIcon,
              { backgroundColor: colors.surfaceAlt },
            ]}
          >
            <Text style={[styles.largeIconText, { color: colors.gold }]}>▤</Text>
          </View>

          <Text style={[styles.cardTitle, { color: colors.text }]}>
            Your personal library
          </Text>

          <Text style={[styles.bodyText, { color: colors.muted }]}>
            Books you purchase and PDF documents you add will appear here.
            Your personal collection is being prepared.
          </Text>

          <View
            style={[
              styles.statusPill,
              { backgroundColor: colors.surfaceAlt },
            ]}
          >
            <Text style={[styles.statusText, { color: colors.gold }]}>
              PDF uploads — next development step
            </Text>
          </View>
        </View>
      );
    }

    if (activeTab === "Premium") {
      return (
        <View
          style={[
            styles.emptyCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View
            style={[
              styles.largeIcon,
              { backgroundColor: colors.surfaceAlt },
            ]}
          >
            <Text style={[styles.largeIconText, { color: colors.gold }]}>✦</Text>
          </View>

          <Text style={[styles.cardTitle, { color: colors.text }]}>
            FIDES Premium Books
          </Text>

          <Text style={[styles.bodyText, { color: colors.muted }]}>
            Discover books published or distributed by ABANTU FIDES. Paid
            titles will become available in your account after verified payment.
          </Text>

          <View
            style={[
              styles.statusPill,
              { backgroundColor: colors.surfaceAlt },
            ]}
          >
            <Text style={[styles.statusText, { color: colors.gold }]}>
              Storefront — next development step
            </Text>
          </View>
        </View>
      );
    }

    return (
      <>
        <View
          style={[
            styles.searchCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.sectionEyebrow, { color: colors.gold }]}>
            EXTERNAL BOOK COLLECTION
          </Text>

          <Text style={[styles.cardTitle, { color: colors.text }]}>
            Discover books
          </Text>

          <Text style={[styles.bodyText, { color: colors.muted }]}>
            Search the Project Gutenberg catalogue. Results and downloads are
            provided by the external source, not hosted by ABANTU FIDES.
          </Text>

          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={openExternalSearch}
            returnKeyType="search"
            placeholder="Search title, author or subject..."
            placeholderTextColor={colors.muted}
            selectionColor={colors.gold}
            style={[
              styles.searchInput,
              {
                color: colors.text,
                backgroundColor: colors.background,
                borderColor: colors.border,
              },
            ]}
          />

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={openExternalSearch}
            style={[
              styles.primaryButton,
              { backgroundColor: colors.burgundy },
            ]}
          >
            <Text style={styles.primaryButtonText}>Search external catalogue</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={openExternalLibrary}
            style={styles.textButton}
          >
            <Text style={[styles.textButtonLabel, { color: colors.gold }]}>
              Browse Project Gutenberg
            </Text>
          </TouchableOpacity>
        </View>

        <View
          style={[
            styles.sourceNotice,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderLeftColor: colors.gold,
            },
          ]}
        >
          <Text style={[styles.noticeTitle, { color: colors.text }]}>
            External source notice
          </Text>
          <Text style={[styles.bodyText, { color: colors.muted }]}>
            The original catalogue opens separately. Its own terms, copyright
            notices and download options apply. Availability and redistribution
            rights may differ by country and by book.
          </Text>
          <Text style={[styles.sourceName, { color: colors.gold }]}>
            Source: Project Gutenberg
          </Text>
        </View>

        <View style={styles.nextSection}>
          <Text style={[styles.sectionHeading, { color: colors.burgundy }]}>
            Inside FIDES
          </Text>

          <View
            style={[
              styles.featureRow,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.featureIcon, { color: colors.gold }]}>▤</Text>
            <View style={styles.featureCopy}>
              <Text style={[styles.featureTitle, { color: colors.text }]}>
                Personal PDF collection
              </Text>
              <Text style={[styles.featureDescription, { color: colors.muted }]}>
                Add and organise your own study documents.
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.featureRow,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.featureIcon, { color: colors.gold }]}>✦</Text>
            <View style={styles.featureCopy}>
              <Text style={[styles.featureTitle, { color: colors.text }]}>
                Premium academic books
              </Text>
              <Text style={[styles.featureDescription, { color: colors.muted }]}>
                Access authorised books after purchase.
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.featureRow,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.featureIcon, { color: colors.gold }]}>✧</Text>
            <View style={styles.featureCopy}>
              <Text style={[styles.featureTitle, { color: colors.text }]}>
                FIDES document intelligence
              </Text>
              <Text style={[styles.featureDescription, { color: colors.muted }]}>
                Study summaries, questions and page-referenced answers.
              </Text>
            </View>
          </View>
        </View>
      </>
    );
  }

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <View style={styles.intro}>
        <Text style={[styles.eyebrow, { color: colors.gold }]}>
          FAITH. KNOWLEDGE. WISDOM.
        </Text>
        <Text style={[styles.heading, { color: colors.burgundy }]}>
          FIDES Digital Library
        </Text>
        <Text style={[styles.description, { color: colors.muted }]}>
          A home for theological resources, biblical-language books and your
          academic documents.
        </Text>
      </View>

      <View
        style={[
          styles.tabBar,
          { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
        ]}
      >
        {TABS.map((tab) => {
          const selected = activeTab === tab;

          return (
            <TouchableOpacity
              key={tab}
              activeOpacity={0.85}
              onPress={() => setActiveTab(tab)}
              style={[
                styles.tab,
                selected && { backgroundColor: colors.burgundy },
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: selected ? "#FFFFFF" : colors.muted },
                ]}
              >
                {tab}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {renderTabContent()}

      <Text style={[styles.footer, { color: colors.muted }]}>
        ABANTU FIDES · DIGITAL LIBRARY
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
    paddingBottom: 34,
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
    fontSize: 27,
    fontWeight: "bold",
    marginTop: 8,
  },

  description: {
    fontFamily: FONTS.body,
    fontSize: 13,
    lineHeight: 21,
    marginTop: 9,
  },

  tabBar: {
    flexDirection: "row",
    padding: 4,
    borderRadius: 13,
    borderWidth: 1,
    marginBottom: 17,
  },

  tab: {
    flex: 1,
    minHeight: 42,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 5,
  },

  tabText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: "bold",
  },

  searchCard: {
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
  },

  sectionEyebrow: {
    fontFamily: FONTS.body,
    fontSize: 10,
    fontWeight: "bold",
    letterSpacing: 1.5,
  },

  cardTitle: {
    fontFamily: FONTS.heading,
    fontSize: 19,
    fontWeight: "bold",
    marginTop: 8,
  },

  bodyText: {
    fontFamily: FONTS.body,
    fontSize: 13,
    lineHeight: 21,
    marginTop: 8,
  },

  searchInput: {
    minHeight: 49,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 13,
    fontFamily: FONTS.body,
    fontSize: 13,
    marginTop: 17,
  },

  primaryButton: {
    minHeight: 48,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 12,
    paddingHorizontal: 14,
  },

  primaryButtonText: {
    color: "#FFFFFF",
    fontFamily: FONTS.body,
    fontSize: 13,
    fontWeight: "bold",
  },

  textButton: {
    alignItems: "center",
    paddingVertical: 13,
  },

  textButtonLabel: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: "bold",
  },

  sourceNotice: {
    padding: 16,
    borderRadius: 13,
    borderWidth: 1,
    borderLeftWidth: 4,
    marginTop: 13,
  },

  noticeTitle: {
    fontFamily: FONTS.heading,
    fontSize: 15,
    fontWeight: "bold",
  },

  sourceName: {
    fontFamily: FONTS.body,
    fontSize: 11,
    fontWeight: "bold",
    marginTop: 10,
  },

  nextSection: {
    marginTop: 24,
  },

  sectionHeading: {
    fontFamily: FONTS.heading,
    fontSize: 19,
    fontWeight: "bold",
    marginBottom: 12,
  },

  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderRadius: 13,
    borderWidth: 1,
    marginBottom: 10,
  },

  featureIcon: {
    width: 38,
    fontSize: 25,
    textAlign: "center",
  },

  featureCopy: {
    flex: 1,
    marginLeft: 10,
  },

  featureTitle: {
    fontFamily: FONTS.body,
    fontSize: 13,
    fontWeight: "bold",
  },

  featureDescription: {
    fontFamily: FONTS.body,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 4,
  },

  emptyCard: {
    padding: 22,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
  },

  largeIcon: {
    width: 64,
    height: 64,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },

  largeIconText: {
    fontSize: 31,
  },

  statusPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 17,
  },

  statusText: {
    fontFamily: FONTS.body,
    fontSize: 10,
    fontWeight: "bold",
  },

  footer: {
    textAlign: "center",
    fontFamily: FONTS.body,
    fontSize: 9,
    letterSpacing: 1.4,
    marginTop: 25,
  },
});
