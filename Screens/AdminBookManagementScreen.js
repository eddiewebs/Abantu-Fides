import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { supabase } from "../lib/supabase";
import { useTheme } from "../theme/ThemeContext";
import { FONTS } from "../theme/colors";

const ADMIN_EMAIL = "edwinkezanabwo@gmail.com";
const COVER_BUCKET = "store-covers";
const BOOK_BUCKET = "store-digital-books";
const MAX_UPLOAD_SIZE = 100 * 1024 * 1024;

const FORMAT_MIME = {
  pdf: "application/pdf",
  epub: "application/epub+zip",
  mobi: "application/x-mobipocket-ebook",
  azw: "application/vnd.amazon.ebook",
  azw3: "application/vnd.amazon.ebook",
  fb2: "application/x-fictionbook+xml",
  djvu: "image/vnd.djvu",
  cbz: "application/vnd.comicbook+zip",
  cbr: "application/vnd.comicbook-rar",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  doc: "application/msword",
  odt: "application/vnd.oasis.opendocument.text",
  txt: "text/plain",
  rtf: "application/rtf",
  md: "text/markdown",
};

function extensionOf(name = "") {
  return name.split(".").pop()?.toLowerCase() || "";
}

function safeName(name = "") {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_");
}

function makeId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
}

export default function AdminBookManagementScreen() {
  const { colors } = useTheme();
  const [authorized, setAuthorized] = useState(false);
  const [checkingAccess, setCheckingAccess] = useState(true);
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadingBooks, setLoadingBooks] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [language, setLanguage] = useState("");
  const [publisher, setPublisher] = useState("");
  const [isbn, setIsbn] = useState("");
  const [edition, setEdition] = useState("");
  const [price, setPrice] = useState("");
  const [cover, setCover] = useState(null);
  const [digitalFiles, setDigitalFiles] = useState([]);
  const [existingFiles, setExistingFiles] = useState([]);

  const loadBooks = useCallback(async () => {
    setLoadingBooks(true);
    setError("");
    try {
      const [bookResult, categoryResult] = await Promise.all([
        supabase.from("store_books").select("*, store_categories(name), store_book_files(id,format,original_file_name)").order("created_at", { ascending: false }),
        supabase.from("store_categories").select("id,name").order("name"),
      ]);
      if (bookResult.error) throw bookResult.error;
      if (categoryResult.error) throw categoryResult.error;
      setBooks(bookResult.data || []);
      setCategories(categoryResult.data || []);
    } catch (e) {
      setError(e.message || "Unable to load bookstore records.");
    } finally {
      setLoadingBooks(false);
    }
  }, []);

  useEffect(() => {
    let alive = true;
    async function verify() {
      try {
        const { data, error: authError } = await supabase.auth.getUser();
        if (authError) throw authError;
        const email = data?.user?.email?.trim().toLowerCase();
        if (alive) setAuthorized(email === ADMIN_EMAIL);
        if (email === ADMIN_EMAIL) await loadBooks();
      } catch (e) {
        if (alive) setError(e.message || "Unable to verify administrator access.");
      } finally {
        if (alive) setCheckingAccess(false);
      }
    }
    verify();
    return () => { alive = false; };
  }, [loadBooks]);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setAuthor("");
    setDescription("");
    setCategoryId("");
    setLanguage("");
    setPublisher("");
    setIsbn("");
    setEdition("");
    setPrice("");
    setCover(null);
    setDigitalFiles([]);
    setExistingFiles([]);
    setNotice("");
    setError("");
  }

  async function chooseCover() {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["image/jpeg", "image/png", "image/webp"],
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (!result.canceled && result.assets?.[0]) {
        const asset = result.assets[0];
        if (asset.size && asset.size > 10 * 1024 * 1024) {
          setError("The cover image must be 10 MB or smaller.");
          return;
        }
        setCover(asset);
        setError("");
      }
    } catch (e) {
      setError(e.message || "Could not select the cover image.");
    }
  }

  async function chooseDigitalFiles() {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "*/*",
        copyToCacheDirectory: true,
        multiple: true,
      });
      if (result.canceled) return;
      const accepted = [];
      const rejected = [];
      for (const asset of result.assets || []) {
        const ext = extensionOf(asset.name);
        if (!FORMAT_MIME[ext]) rejected.push(asset.name);
        else if (asset.size && asset.size > MAX_UPLOAD_SIZE) rejected.push(asset.name + " (over 100 MB)");
        else accepted.push(asset);
      }
      setDigitalFiles((current) => {
        const merged = [...current];
        accepted.forEach((item) => {
          if (!merged.some((old) => old.name === item.name && old.size === item.size)) merged.push(item);
        });
        return merged;
      });
      if (rejected.length) setNotice("Not added (unsupported or too large): " + rejected.join(", "));
      else setNotice(accepted.length ? accepted.length + " file(s) selected." : "");
      setError("");
    } catch (e) {
      setError(e.message || "Could not select digital book files.");
    }
  }

  function loadForEdit(book) {
    setEditingId(book.id);
    setTitle(book.title || "");
    setAuthor(book.author || "");
    setDescription(book.description || "");
    setCategoryId(book.category_id || "");
    setLanguage(book.language || "");
    setPublisher(book.publisher || "");
    setIsbn(book.isbn || "");
    setEdition(book.edition || "");
    setPrice(String(book.price_tzs ?? ""));
    setCover(null);
    setDigitalFiles([]);
    setExistingFiles(book.store_book_files || []);
    setNotice("Editing: " + book.title);
    setError("");
  }

  async function uploadAsset(bucket, path, asset, contentType) {
    const response = await fetch(asset.uri);
    if (!response.ok) throw new Error("Could not read selected file: " + asset.name);
    const blob = await response.blob();
    const { error: uploadError } = await supabase.storage.from(bucket).upload(path, blob, {
      contentType: contentType || asset.mimeType || "application/octet-stream",
      upsert: false,
    });
    if (uploadError) throw uploadError;
  }

  async function saveBook(status) {
    setError("");
    setNotice("");
    if (!title.trim() || !author.trim()) {
      setError("Book title and author are required.");
      return;
    }
    if (price.trim() && (!Number.isFinite(Number(price)) || Number(price) < 0)) {
      setError("Enter a valid price in Tanzanian shillings.");
      return;
    }
    if (!editingId && !cover) {
      setError("Please select a book cover before saving the listing.");
      return;
    }
    if (!editingId && digitalFiles.length === 0) {
      setError("Please select at least one digital book file.");
      return;
    }

    setSaving(true);
    let bookId = editingId;
    const uploadedPaths = [];
    try {
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      if (userData?.user?.email?.trim().toLowerCase() !== ADMIN_EMAIL) {
        throw new Error("Administrator authorization failed. Please sign in with the designated admin account.");
      }

      const payload = {
        title: title.trim(),
        author: author.trim(),
        description: description.trim() || null,
        category_id: categoryId || null,
        language: language.trim() || null,
        publisher: publisher.trim() || null,
        isbn: isbn.trim() || null,
        edition: edition.trim() || null,
        price_tzs: Number(price || 0),
        status,
        updated_at: new Date().toISOString(),
      };

      if (editingId) {
        const { error: updateError } = await supabase.from("store_books").update(payload).eq("id", editingId);
        if (updateError) throw updateError;
      } else {
        const { data, error: insertError } = await supabase.from("store_books").insert(payload).select("id").single();
        if (insertError) throw insertError;
        bookId = data.id;
      }

      if (cover) {
        const ext = extensionOf(cover.name) || "jpg";
        const path = bookId + "/cover-" + makeId() + "." + ext;
        await uploadAsset(COVER_BUCKET, path, cover, cover.mimeType);
        uploadedPaths.push({ bucket: COVER_BUCKET, path });
        const { error: coverError } = await supabase.from("store_books").update({ cover_path: path }).eq("id", bookId);
        if (coverError) throw coverError;
      }

      for (const asset of digitalFiles) {
        const ext = extensionOf(asset.name);
        const path = bookId + "/" + makeId() + "-" + safeName(asset.name);
        const mime = FORMAT_MIME[ext];
        await uploadAsset(BOOK_BUCKET, path, asset, mime);
        uploadedPaths.push({ bucket: BOOK_BUCKET, path });
        const { error: fileError } = await supabase.from("store_book_files").upsert({
          book_id: bookId,
          format: ext,
          storage_path: path,
          original_file_name: asset.name,
          mime_type: mime,
          size_bytes: asset.size || null,
        }, { onConflict: "book_id,format" });
        if (fileError) throw fileError;
      }

      setNotice(status === "published" ? "Book saved and published successfully." : "Book saved as a draft.");
      resetForm();
      await loadBooks();
    } catch (e) {
      if (uploadedPaths.length) {
        for (const item of uploadedPaths) {
          try { await supabase.storage.from(item.bucket).remove([item.path]); } catch (cleanupError) {
            // Preserve the original save error if cleanup cannot complete.
          }
        }
      }
      setError(e.message || "Unable to save this book.");
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(book, status) {
    try {
      const { error: updateError } = await supabase.from("store_books").update({
        status,
        updated_at: new Date().toISOString(),
      }).eq("id", book.id);
      if (updateError) throw updateError;
      await loadBooks();
    } catch (e) {
      setError(e.message || "Unable to update book status.");
    }
  }

  async function deleteBook(book) {
    Alert.alert(
      "Delete book?",
      "This permanently removes the listing and its file records. Stored files will also be removed.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: async () => {
          try {
            const { data: files } = await supabase.from("store_book_files").select("storage_path").eq("book_id", book.id);
            if (files?.length) await supabase.storage.from(BOOK_BUCKET).remove(files.map((f) => f.storage_path));
            if (book.cover_path) await supabase.storage.from(COVER_BUCKET).remove([book.cover_path]);
            const { error: deleteError } = await supabase.from("store_books").delete().eq("id", book.id);
            if (deleteError) throw deleteError;
            if (editingId === book.id) resetForm();
            await loadBooks();
            setNotice("Book deleted.");
          } catch (e) {
            setError(e.message || "Unable to delete book.");
          }
        } },
      ]
    );
  }

  if (checkingAccess) {
    return <View style={[styles.center, { backgroundColor: colors.background }]}><ActivityIndicator color={colors.gold} /><Text style={[styles.muted, { color: colors.muted }]}>Verifying administrator access...</Text></View>;
  }

  if (!authorized) {
    return <View style={[styles.center, { backgroundColor: colors.background }]}><Text style={[styles.heading, { color: colors.text }]}>Restricted area</Text><Text style={[styles.muted, { color: colors.muted }]}>This management area is available only to the designated ABANTU FIDES administrator.</Text></View>;
  }

  const inputStyle = [styles.input, { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border }];
  const labelStyle = [styles.label, { color: colors.text }];

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={[styles.hero, { backgroundColor: colors.burgundy }]}>
        <Text style={styles.heroEyebrow}>SOLE ADMINISTRATOR</Text>
        <Text style={styles.heroTitle}>Book Management</Text>
        <Text style={styles.heroSubtitle}>Manage the books offered in the ABANTU FIDES Premium Bookstore.</Text>
        <Text style={styles.adminEmail}>{ADMIN_EMAIL}</Text>
      </View>

      <View style={[styles.formCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{editingId ? "Edit book listing" : "Add a new book"}</Text>
        <Text style={[styles.helper, { color: colors.muted }]}>Complete the details, add a cover and attach one or more digital formats.</Text>

        <Text style={labelStyle}>Book title *</Text>
        <TextInput value={title} onChangeText={setTitle} placeholder="Enter book title" placeholderTextColor={colors.muted} style={inputStyle} />
        <Text style={labelStyle}>Author *</Text>
        <TextInput value={author} onChangeText={setAuthor} placeholder="Author's name" placeholderTextColor={colors.muted} style={inputStyle} />
        <Text style={labelStyle}>Description</Text>
        <TextInput value={description} onChangeText={setDescription} multiline numberOfLines={4} placeholder="Describe this book" placeholderTextColor={colors.muted} style={[inputStyle, styles.multiline]} />
        <Text style={labelStyle}>Category</Text>
        <View style={styles.categoryWrap}>
          {categories.map((category) => {
            const selected = categoryId === category.id;
            return <TouchableOpacity key={category.id} onPress={() => setCategoryId(selected ? "" : category.id)} style={[styles.categoryChip, { backgroundColor: selected ? colors.burgundy : colors.surfaceAlt, borderColor: selected ? colors.burgundy : colors.border }]}><Text style={{ color: selected ? "#FFFFFF" : colors.text, fontSize: 11 }}>{category.name}</Text></TouchableOpacity>;
          })}
        </View>
        <Text style={labelStyle}>Language</Text>
        <TextInput value={language} onChangeText={setLanguage} placeholder="e.g. English, Greek, Hebrew" placeholderTextColor={colors.muted} style={inputStyle} />
        <Text style={labelStyle}>Publisher</Text>
        <TextInput value={publisher} onChangeText={setPublisher} placeholder="Publisher name" placeholderTextColor={colors.muted} style={inputStyle} />
        <View style={styles.twoColumns}>
          <View style={styles.column}><Text style={labelStyle}>ISBN</Text><TextInput value={isbn} onChangeText={setIsbn} placeholder="Optional" placeholderTextColor={colors.muted} style={inputStyle} /></View>
          <View style={styles.column}><Text style={labelStyle}>Edition</Text><TextInput value={edition} onChangeText={setEdition} placeholder="e.g. 2nd" placeholderTextColor={colors.muted} style={inputStyle} /></View>
        </View>
        <Text style={labelStyle}>Selling price (TZS)</Text>
        <TextInput value={price} onChangeText={setPrice} keyboardType="decimal-pad" placeholder="e.g. 25000" placeholderTextColor={colors.muted} style={inputStyle} />

        <TouchableOpacity onPress={chooseCover} style={[styles.fileButton, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
          <Text style={[styles.fileButtonTitle, { color: colors.text }]}>{cover ? "Cover selected: " + cover.name : editingId ? "Replace book cover (optional)" : "＋ Select book cover *"}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={chooseDigitalFiles} style={[styles.fileButton, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
          <Text style={[styles.fileButtonTitle, { color: colors.text }]}>＋ Add digital book files</Text>
          <Text style={[styles.helper, { color: colors.muted }]}>PDF, EPUB, MOBI, AZW, AZW3, FB2, DJVU, CBZ, CBR, DOC, DOCX, ODT, TXT, RTF and MD · up to 100 MB each</Text>
        </TouchableOpacity>
        {existingFiles.map((file) => <Text key={file.id} style={[styles.fileName, { color: colors.muted }]}>Already attached: {file.format.toUpperCase()} · {file.original_file_name}</Text>)}
        {digitalFiles.map((file, index) => <View key={file.name + index} style={styles.selectedFile}><Text style={[styles.fileName, { color: colors.text }]}>{file.name}</Text><TouchableOpacity onPress={() => setDigitalFiles((items) => items.filter((_, i) => i !== index))}><Text style={styles.removeText}>Remove</Text></TouchableOpacity></View>)}

        {!!error && <Text style={styles.error}>{error}</Text>}
        {!!notice && <Text style={[styles.notice, { color: colors.gold }]}>{notice}</Text>}
        <TouchableOpacity disabled={saving} onPress={() => saveBook("draft")} style={[styles.secondaryButton, { borderColor: colors.gold, opacity: saving ? 0.6 : 1 }]}>{saving ? <ActivityIndicator color={colors.gold} /> : <Text style={[styles.secondaryButtonText, { color: colors.gold }]}>Save as draft</Text>}</TouchableOpacity>
        <TouchableOpacity disabled={saving} onPress={() => saveBook("published")} style={[styles.primaryButton, { backgroundColor: colors.burgundy, opacity: saving ? 0.6 : 1 }]}>{saving ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.primaryButtonText}>{editingId ? "Save changes & publish" : "Publish book"}</Text>}</TouchableOpacity>
        {editingId && <TouchableOpacity onPress={resetForm} style={styles.cancelButton}><Text style={[styles.helper, { color: colors.muted }]}>Cancel editing</Text></TouchableOpacity>}
      </View>

      <View style={styles.listHeader}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Book listings ({books.length})</Text>
        <TouchableOpacity onPress={loadBooks}><Text style={{ color: colors.gold, fontWeight: "bold" }}>Refresh</Text></TouchableOpacity>
      </View>
      {loadingBooks ? <ActivityIndicator color={colors.gold} /> : books.map((book) => (
        <View key={book.id} style={[styles.bookRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.bookInfo}>
            <Text style={[styles.bookTitle, { color: colors.text }]}>{book.title}</Text>
            <Text style={[styles.helper, { color: colors.muted }]}>{book.author} · TSh {Number(book.price_tzs || 0).toLocaleString()} · {book.status}</Text>
            <Text style={[styles.helper, { color: colors.muted }]}>{(book.store_book_files || []).map((f) => f.format.toUpperCase()).join(", ") || "No digital files"}</Text>
          </View>
          <View style={styles.actions}>
            <TouchableOpacity onPress={() => loadForEdit(book)}><Text style={styles.actionText}>Edit</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => changeStatus(book, book.status === "published" ? "unpublished" : "published")}><Text style={styles.actionText}>{book.status === "published" ? "Unpublish" : "Publish"}</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => deleteBook(book)}><Text style={styles.deleteText}>Delete</Text></TouchableOpacity>
          </View>
        </View>
      ))}
      {!!error && <Text style={styles.error}>{error}</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 40, gap: 13 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 25, gap: 12 },
  hero: { padding: 20, borderRadius: 16 },
  heroEyebrow: { color: "#E8D4A7", fontSize: 10, letterSpacing: 1.5, fontWeight: "bold" },
  heroTitle: { color: "#FFFFFF", fontFamily: FONTS.heading, fontSize: 23, fontWeight: "bold", marginTop: 8 },
  heroSubtitle: { color: "#F1E7DC", fontFamily: FONTS.body, fontSize: 12, lineHeight: 19, marginTop: 6 },
  adminEmail: { color: "#E8D4A7", fontSize: 10, marginTop: 12 },
  formCard: { borderWidth: 1, borderRadius: 15, padding: 15, gap: 9 },
  sectionTitle: { fontFamily: FONTS.heading, fontSize: 19, fontWeight: "bold" },
  helper: { fontFamily: FONTS.body, fontSize: 11, lineHeight: 17 },
  label: { fontFamily: FONTS.body, fontSize: 12, fontWeight: "bold", marginTop: 6 },
  input: { borderWidth: 1, borderRadius: 9, minHeight: 45, paddingHorizontal: 12, fontFamily: FONTS.body, fontSize: 12 },
  multiline: { minHeight: 90, textAlignVertical: "top", paddingTop: 10 },
  categoryWrap: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  categoryChip: { borderWidth: 1, borderRadius: 18, paddingHorizontal: 11, paddingVertical: 8 },
  twoColumns: { flexDirection: "row", gap: 10 },
  column: { flex: 1, gap: 5 },
  fileButton: { borderWidth: 1, borderRadius: 10, padding: 12, gap: 5, marginTop: 5 },
  fileButtonTitle: { fontFamily: FONTS.body, fontSize: 12, fontWeight: "bold" },
  fileName: { fontFamily: FONTS.body, fontSize: 10, flex: 1 },
  selectedFile: { flexDirection: "row", alignItems: "center", gap: 8 },
  removeText: { color: "#B3484B", fontSize: 10, fontWeight: "bold" },
  error: { color: "#B3484B", fontFamily: FONTS.body, fontSize: 12 },
  notice: { fontFamily: FONTS.body, fontSize: 11 },
  secondaryButton: { minHeight: 45, borderWidth: 1, borderRadius: 10, alignItems: "center", justifyContent: "center", marginTop: 8 },
  secondaryButtonText: { fontFamily: FONTS.body, fontWeight: "bold", fontSize: 12 },
  primaryButton: { minHeight: 48, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  primaryButtonText: { color: "#FFFFFF", fontFamily: FONTS.body, fontWeight: "bold", fontSize: 12 },
  cancelButton: { alignItems: "center", padding: 8 },
  listHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 7 },
  bookRow: { borderWidth: 1, borderRadius: 12, padding: 13, gap: 10 },
  bookInfo: { gap: 4 },
  bookTitle: { fontFamily: FONTS.body, fontSize: 13, fontWeight: "bold" },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 18 },
  actionText: { color: "#A77C38", fontSize: 11, fontWeight: "bold" },
  deleteText: { color: "#B3484B", fontSize: 11, fontWeight: "bold" },
});
