import React, { useRef, useState } from "react";

import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  BackHandler,
  Platform,
} from "react-native";

import { WebView } from "react-native-webview";
import { useTheme } from "../theme/ThemeContext";
import { FONTS } from "../theme/colors";

const TABS = ["Discover", "My Library", "Premium"];

export default function LibraryScreen() {
  const { colors } = useTheme();
  const webViewRef = useRef(null);
  const [activeTab, setActiveTab] = useState("Discover");
  const [searchQuery, setSearchQuery] = useState("");
  const [readerUrl, setReaderUrl] = useState("");
  const [pageTitle, setPageTitle] = useState("Project Gutenberg");
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [canGoBack, setCanGoBack] = useState(false);

  function openGutenberg(url) {
    setLoadError("");
    setPageTitle("Project Gutenberg");
    setReaderUrl(url);
  }

  function searchGutenberg() {
    const query = searchQuery.trim();

    if (!query) {
      setLoadError("Enter a title, author or subject to search.");
      return;
    }

    openGutenberg(
      "https://www.gutenberg.org/ebooks/search/?query=" +
        encodeURIComponent(query)
    );
  }

  function closeReader() {
    setReaderUrl("");
    setCanGoBack(false);
    setLoadError("");
  }

  React.useEffect(() => {
    if (!readerUrl || Platform.OS !== "android") return undefined;

    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        if (canGoBack && webViewRef.current) {
          webViewRef.current.goBack();
        } else {
          closeReader();
        }
        return true;
      }
    );

    return () => subscription.remove();
  }, [readerUrl, canGoBack]);

  if (readerUrl) {
    return (
      <View style={[styles.readerScreen, { backgroundColor: colors.background }]}>
        <View
          style={[
            styles.readerHeader,
            { backgroundColor: colors.surface, borderBottomColor: colors.border },
          ]}
        >
          <TouchableOpacity
            onPress={() => {
              if (canGoBack && webViewRef.current) {
                webViewRef.current.goBack();
              } else {
                closeReader();
              }
            }}
            style={[styles.readerBackButton, { backgroundColor: colors.surfaceAlt }]}
            activeOpacity={0.8}
          >
            <Text style={[styles.readerBackText, { color: colors.burgundy }]}>
              ‹
            </Text>
          </TouchableOpacity>

          <View style={styles.readerHeading}>
            <Text style={[styles.readerTitle, { color: colors.text }]} numberOfLines={1}>
              {pageTitle}
            </Text>
            <Text style={[styles.readerSubtitle, { color: colors.muted }]}>
              Reading inside ABANTU FIDES
            </Text>
          </View>

          <TouchableOpacity
            onPress={closeReader}
            style={styles.doneButton}
            activeOpacity={0.8}
          >
            <Text style={[styles.doneButtonText, { color: colors.gold }]}>
              Library
            </Text>
          </TouchableOpacity>
        </View>

        {loading && (
          <View style={[styles.loadingBar, { backgroundColor: colors.surfaceAlt }]}>
            <ActivityIndicator size="small" color={colors.gold} />
            <Text style={[styles.loadingText, { color: colors.muted }]}>
              Loading book catalogue...
            </Text>
          </View>
        )}

        {!!loadError && (
          <View style={[styles.errorNotice, { backgroundColor: colors.surface }]}>
            <Text style={[styles.bodyText, { color: colors.muted }]}>{loadError}</Text>
            <TouchableOpacity onPress={() => webViewRef.current?.reload()}>
              <Text style={[styles.retryText, { color: colors.gold }]}>Try again</Text>
            </TouchableOpacity>
          </View>
        )}

        <WebView
          ref={webViewRef}
          source={{ uri: readerUrl }}
          style={styles.webView}
          originWhitelist={["http://*", "https://*"]}
          javaScriptEnabled
          domStorageEnabled
          sharedCookiesEnabled
          setSupportMultipleWindows={false}
          onLoadStart={() => {
            setLoading(true);
            setLoadError("");
          }}
          onLoadEnd={() => setLoading(false)}
          onError={() => {
            setLoading(false);
            setLoadError("The catalogue could not load. Check your internet connection and try again.");
          }}
          onHttpError={(event) => {
            if (event.nativeEvent.statusCode >= 400) {
              setLoading(false);
              setLoadError("This page is unavailable right now. Try another book or search again.");
            }
          }}
          onNavigationStateChange={(navigation) => {
            setCanGoBack(navigation.canGoBack);
            if (navigation.title && navigation.title !== "about:blank") {
              setPageTitle(navigation.title);
            }
          }}
          onOpenWindow={(event) => {
            const targetUrl = event.nativeEvent.targetUrl;
            if (targetUrl && /^https?:\/\//i.test(targetUrl)) {
              openGutenberg(targetUrl);
            }
          }}
          onShouldStartLoadWithRequest={(request) =>
            /^https?:\/\//i.test(request.url)
          }
          allowsBackForwardNavigationGestures
          startInLoadingState
        />
        <View style={[styles.readerFooter, { backgroundColor: colors.surface }]}>
          <Text style={[styles.readerFooterText, { color: colors.muted }]}>
            Source: Project Gutenberg · Book rights and notices remain with the source.
          </Text>
        </View>
      </View>
    );
  }

  function renderTabContent() {
    if (activeTab === "My Library") {
      return (
        <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={[styles.largeIcon, { backgroundColor: colors.surfaceAlt }]}>
            <Text style={[styles.largeIconText, { color: colors.gold }]}>▤</Text>
          </View>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Your personal library</Text>
          <Text style={[styles.bodyText, { color: colors.muted }]}>
            Books you purchase and PDF documents you add will appear here. Your personal collection is being prepared.
          </Text>
          <View style={[styles.statusPill, { backgroundColor: colors.surfaceAlt }]}>
            <Text style={[styles.statusText, { color: colors.gold }]}>PDF uploads — next development step</Text>
          </View>
        </View>
      );
    }

    if (activeTab === "Premium") {
      return (
        <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={[styles.largeIcon, { backgroundColor: colors.surfaceAlt }]}>
            <Text style={[styles.largeIconText, { color: colors.gold }]}>✦</Text>
          </View>
          <Text style={[styles.cardTitle, { color: colors.text }]}>FIDES Premium Books</Text>
          <Text style={[styles.bodyText, { color: colors.muted }]}>
            Discover books published or distributed by ABANTU FIDES. Paid titles will become available in your account after verified payment.
          </Text>
          <View style={[styles.statusPill, { backgroundColor: colors.surfaceAlt }]}>
            <Text style={[styles.statusText, { color: colors.gold }]}>Storefront — next development step</Text>
          </View>
        </View>
      );
    }

    return (
      <>
        <View style={[styles.searchCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionEyebrow, { color: colors.gold }]}>EXTERNAL BOOK COLLECTION</Text>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Discover books</Text>
          <Text style={[styles.bodyText, { color: colors.muted }]}>
            Search the Project Gutenberg catalogue and open book pages in the FIDES in-app reader. You will not be sent to another browser.
          </Text>

          <TextInput
            value={searchQuery}
            onChangeText={(value) => {
              setSearchQuery(value);
              setLoadError("");
            }}
            onSubmitEditing={searchGutenberg}
            returnKeyType="search"
            placeholder="Search title, author or subject..."
            placeholderTextColor={colors.muted}
            selectionColor={colors.gold}
            style={[
              styles.searchInput,
              { color: colors.text, backgroundColor: colors.background, borderColor: colors.border },
            ]}
          />

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={searchGutenberg}
            style={[styles.primaryButton, { backgroundColor: colors.burgundy }]}
          >
            <Text style={styles.primaryButtonText}>Search Project Gutenberg</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => openGutenberg("https://www.gutenberg.org/")}
            style={styles.textButton}
          >
            <Text style={[styles.textButtonLabel, { color: colors.gold }]}>
              Browse catalogue inside FIDES
            </Text>
          </TouchableOpacity>

          {!!loadError && !readerUrl && (
            <Text style={styles.inlineError}>{loadError}</Text>
          )}
        </View>

        <View style={[styles.sourceNotice, { backgroundColor: colors.surface, borderColor: colors.border, borderLeftColor: colors.gold }]}>
          <Text style={[styles.noticeTitle, { color: colors.text }]}>About this collection</Text>
          <Text style={[styles.bodyText, { color: colors.muted }]}>
            Project Gutenberg is an independent source. FIDES displays its catalogue and readable book pages inside the app; source attribution, copyright notices and country-specific rights still apply.
          </Text>
          <Text style={[styles.sourceName, { color: colors.gold }]}>Source: Project Gutenberg</Text>
        </View>

        <View style={styles.nextSection}>
          <Text style={[styles.sectionHeading, { color: colors.burgundy }]}>Inside FIDES</Text>
          {[
            ["▤", "Personal PDF collection", "Add and organise your own study documents."],
            ["✦", "Premium academic books", "Access authorised books after purchase."],
            ["✧", "FIDES document intelligence", "Study summaries, questions and page-referenced answers."],
          ].map(([icon, title, description]) => (
            <View key={title} style={[styles.featureRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.featureIcon, { color: colors.gold }]}>{icon}</Text>
              <View style={styles.featureCopy}>
                <Text style={[styles.featureTitle, { color: colors.text }]}>{title}</Text>
                <Text style={[styles.featureDescription, { color: colors.muted }]}>{description}</Text>
              </View>
            </View>
          ))}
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
        <Text style={[styles.eyebrow, { color: colors.gold }]}>FAITH. KNOWLEDGE. WISDOM.</Text>
        <Text style={[styles.heading, { color: colors.burgundy }]}>FIDES Digital Library</Text>
        <Text style={[styles.description, { color: colors.muted }]}>
          A home for theological resources, biblical-language books and your academic documents.
        </Text>
      </View>

      <View style={[styles.tabBar, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
        {TABS.map((tab) => {
          const selected = activeTab === tab;
          return (
            <TouchableOpacity
              key={tab}
              activeOpacity={0.85}
              onPress={() => setActiveTab(tab)}
              style={[styles.tab, selected && { backgroundColor: colors.burgundy }]}
            >
              <Text style={[styles.tabText, { color: selected ? "#FFFFFF" : colors.muted }]}>{tab}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {renderTabContent()}
      <Text style={[styles.footer, { color: colors.muted }]}>ABANTU FIDES · DIGITAL LIBRARY</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 18, paddingBottom: 34 },
  intro: { marginBottom: 20 },
  eyebrow: { fontFamily: FONTS.body, fontSize: 10, fontWeight: "bold", letterSpacing: 2 },
  heading: { fontFamily: FONTS.heading, fontSize: 27, fontWeight: "bold", marginTop: 8 },
  description: { fontFamily: FONTS.body, fontSize: 13, lineHeight: 21, marginTop: 9 },
  tabBar: { flexDirection: "row", padding: 4, borderRadius: 13, borderWidth: 1, marginBottom: 17 },
  tab: { flex: 1, minHeight: 42, borderRadius: 10, justifyContent: "center", alignItems: "center", paddingHorizontal: 5 },
  tabText: { fontFamily: FONTS.body, fontSize: 12, fontWeight: "bold" },
  searchCard: { padding: 18, borderRadius: 16, borderWidth: 1 },
  sectionEyebrow: { fontFamily: FONTS.body, fontSize: 10, fontWeight: "bold", letterSpacing: 1.5 },
  cardTitle: { fontFamily: FONTS.heading, fontSize: 19, fontWeight: "bold", marginTop: 8 },
  bodyText: { fontFamily: FONTS.body, fontSize: 13, lineHeight: 21, marginTop: 8 },
  searchInput: { minHeight: 49, borderWidth: 1, borderRadius: 10, paddingHorizontal: 13, fontFamily: FONTS.body, fontSize: 13, marginTop: 17 },
  primaryButton: { minHeight: 48, borderRadius: 10, justifyContent: "center", alignItems: "center", marginTop: 12, paddingHorizontal: 14 },
  primaryButtonText: { color: "#FFFFFF", fontFamily: FONTS.body, fontSize: 13, fontWeight: "bold" },
  textButton: { alignItems: "center", paddingVertical: 13 },
  textButtonLabel: { fontFamily: FONTS.body, fontSize: 12, fontWeight: "bold" },
  sourceNotice: { padding: 16, borderRadius: 13, borderWidth: 1, borderLeftWidth: 4, marginTop: 13 },
  noticeTitle: { fontFamily: FONTS.heading, fontSize: 15, fontWeight: "bold" },
  sourceName: { fontFamily: FONTS.body, fontSize: 11, fontWeight: "bold", marginTop: 10 },
  nextSection: { marginTop: 24 },
  sectionHeading: { fontFamily: FONTS.heading, fontSize: 19, fontWeight: "bold", marginBottom: 12 },
  featureRow: { flexDirection: "row", alignItems: "center", padding: 15, borderRadius: 13, borderWidth: 1, marginBottom: 10 },
  featureIcon: { width: 38, fontSize: 25, textAlign: "center" },
  featureCopy: { flex: 1, marginLeft: 10 },
  featureTitle: { fontFamily: FONTS.body, fontSize: 13, fontWeight: "bold" },
  featureDescription: { fontFamily: FONTS.body, fontSize: 11, lineHeight: 17, marginTop: 4 },
  emptyCard: { padding: 22, borderRadius: 16, borderWidth: 1, alignItems: "center" },
  largeIcon: { width: 64, height: 64, borderRadius: 18, justifyContent: "center", alignItems: "center" },
  largeIconText: { fontSize: 31 },
  statusPill: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, marginTop: 17 },
  statusText: { fontFamily: FONTS.body, fontSize: 10, fontWeight: "bold" },
  footer: { textAlign: "center", fontFamily: FONTS.body, fontSize: 9, letterSpacing: 1.4, marginTop: 25 },
  readerScreen: { flex: 1 },
  readerHeader: { minHeight: 66, paddingHorizontal: 12, flexDirection: "row", alignItems: "center", borderBottomWidth: 1 },
  readerBackButton: { width: 38, height: 38, borderRadius: 10, justifyContent: "center", alignItems: "center" },
  readerBackText: { fontSize: 30, lineHeight: 34 },
  readerHeading: { flex: 1, marginLeft: 10 },
  readerTitle: { fontFamily: FONTS.body, fontSize: 13, fontWeight: "bold" },
  readerSubtitle: { fontFamily: FONTS.body, fontSize: 10, marginTop: 3 },
  doneButton: { paddingHorizontal: 9, paddingVertical: 10 },
  doneButtonText: { fontFamily: FONTS.body, fontSize: 12, fontWeight: "bold" },
  loadingBar: { minHeight: 34, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  loadingText: { fontFamily: FONTS.body, fontSize: 11 },
  webView: { flex: 1, backgroundColor: "#FFFFFF" },
  readerFooter: { minHeight: 27, justifyContent: "center", alignItems: "center", paddingHorizontal: 8 },
  readerFooterText: { fontFamily: FONTS.body, fontSize: 9, textAlign: "center" },
  errorNotice: { padding: 10 },
  retryText: { fontFamily: FONTS.body, fontWeight: "bold", marginTop: 8 },
  inlineError: { color: "#B83B42", fontFamily: FONTS.body, fontSize: 12, marginTop: 10 },
});
