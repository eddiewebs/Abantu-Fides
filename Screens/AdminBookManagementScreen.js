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
  const [activeSection, setActiveSection] = useState("books");
  const [submissions, setSubmissions] = useState([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);
  const [reviewingId, setReviewingId] = useState(null);
  const [submissionFilter, setSubmissionFilter] = useState("submitted");
  const [paymentError, setPaymentError] = useState("");
  const [paymentNotice, setPaymentNotice] = useState("");
  const [receivingNumber, setReceivingNumber] = useState("");
  const [paymentInstructions, setPaymentInstructions] = useState("Send the exact order amount to the HaloPesa number shown. After payment, enter the transaction ID from your mobile-money confirmation message.");
  const [loadingPaymentSettings, setLoadingPaymentSettings] = useState(false);
  const [savingPaymentSettings, setSavingPaymentSettings] = useState(false);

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

  const loadSubmissions = useCallback(async () => {
    setLoadingSubmissions(true);
    setPaymentError("");
    try {
      const { data, error: queryError } = await supabase
        .from("store_payment_submissions")
        .select(`
          id,
          user_id,
          transaction_id,
          sender_network,
          status,
          submitted_at,
          reviewed_at,
          admin_note,
          order:store_orders!store_payment_submissions_order_id_fkey (
            order_reference,
            total_tzs,
            currency,
            status,
            expires_at,
            created_at,
            items:store_order_items!store_order_items_order_id_fkey (
              title_snapshot,
              author_snapshot,
              format_snapshot,
              price_tzs
            )
          )
        `)
        .order("submitted_at", { ascending: false });
      if (queryError) throw queryError;
      setSubmissions(data || []);
    } catch (e) {
      setPaymentError(e.message || "Unable to load payment submissions.");
    } finally {
      setLoadingSubmissions(false);
    }
  }, []);

  const loadPaymentSettings = useCallback(async () => {
    setLoadingPaymentSettings(true);
    setPaymentError("");
    try {
      const { data, error: queryError } = await supabase
        .from("store_payment_settings")
        .select("id,receiving_number,instructions,is_active,updated_at")
        .eq("id", "active")
        .maybeSingle();
      if (queryError) throw queryError;
      setReceivingNumber(data?.receiving_number || "");
      setPaymentInstructions(data?.instructions || "Send the exact order amount to the HaloPesa number shown. After payment, enter the transaction ID from your mobile-money confirmation message.");
    } catch (e) {
      setPaymentError(e.message || "Unable to load HaloPesa settings. Deploy migration 004 first.");
    } finally {
      setLoadingPaymentSettings(false);
    }
  }, []);

  const savePaymentSettings = useCallback(async () => {
    const number = receivingNumber.trim();
    const instructions = paymentInstructions.trim();
    if (number.length < 5 || number.length > 30) {
      setPaymentError("Enter a valid HaloPesa receiving number (5–30 characters).");
      return;
    }
    if (instructions.length < 10 || instructions.length > 1000) {
      setPaymentError("Payment instructions must contain 10–1000 characters.");
      return;
    }
    setSavingPaymentSettings(true);
    setPaymentError("");
    setPaymentNotice("");
    try {
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      const { error: saveError } = await supabase.from("store_payment_settings").upsert({
        id: "active",
        receiving_number: number,
        instructions,
        is_active: true,
        updated_by: userData?.user?.id || null,
        updated_at: new Date().toISOString(),
      }, { onConflict: "id" });
      if (saveError) throw saveError;
      setPaymentNotice("HaloPesa checkout settings saved. Students can now see these instructions at checkout.");
    } catch (e) {
      setPaymentError(e.message || "Unable to save HaloPesa settings.");
    } finally {
      setSavingPaymentSettings(false);
    }
  }, [receivingNumber, paymentInstructions]);

  useEffect(() => {
    let alive = true;
    async function verify() {
      try {
        const { data, error: authError } = await supabase.auth.getUser();
        if (authError) throw authError;
        const email = data?.user?.email?.trim().toLowerCase();
        if (alive) setAuthorized(email === ADMIN_EMAIL);
        if (email === ADMIN_EMAIL) await Promise.all([loadBooks(), loadSubmissions(), loadPaymentSettings()]);
      } catch (e) {
        if (alive) setError(e.message || "Unable to verify administrator access.");
      } finally {
        if (alive) setCheckingAccess(false);
      }
    }
    verify();
    return () => { alive = false; };
  }, [loadBooks, loadSubmissions, loadPaymentSettings]);

  function reviewSubmission(submission, decision) {
    const order = submission.order || {};
    const title = decision === "approve" ? "Verify and approve payment?" : "Reject payment claim?";
    const message = decision === "approve"
      ? "Only approve after you have independently found this exact transaction ID in your HaloPesa transaction history and confirmed the amount matches this order. The student's submitted ID alone is not proof. Approval unlocks the purchased book(s).\n\nOrder: " + (order.order_reference || "Unknown") + "\nTransaction: " + submission.transaction_id + "\nAmount: TSh " + Number(order.total_tzs || 0).toLocaleString()
      : "Reject this student's payment claim? No books will be unlocked.";
    Alert.alert(title, message, [
      { text: "Cancel", style: "cancel" },
      {
        text: decision === "approve" ? "I verified — approve" : "Reject claim",
        style: decision === "approve" ? "default" : "destructive",
        onPress: async () => {
          setReviewingId(submission.id);
          setPaymentError("");
          setPaymentNotice("");
          try {
            const { data, error: invokeError } = await supabase.functions.invoke("review-store-payment", {
              body: {
                submission_id: submission.id,
                decision,
                admin_note: null,
              },
            });
            if (invokeError) throw invokeError;
            if (data?.error) throw new Error(data.error);
            setPaymentNotice(decision === "approve"
              ? "Payment approved. The order is paid and its book entitlements have been granted."
              : "Payment claim rejected.");
            await Promise.all([loadSubmissions(), loadBooks()]);
          } catch (e) {
            setPaymentError(e.message || "Unable to review this payment claim.");
          } finally {
            setReviewingId(null);
          }
        },
      },
    ]);
  }

  function formatNetwork(network) {
    const names = {
      mpesa: "M-Pesa",
      mixx_by_yas: "Mixx by Yas",
      airtel_money: "Airtel Money",
      halopesa: "HaloPesa",
    };
    return names[network] || network || "Not provided";
  }

  function formatDate(value) {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
  }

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

      <View style={[styles.sectionTabs, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <TouchableOpacity
          onPress={() => setActiveSection("books")}
          style={[styles.sectionTab, activeSection === "books" && { backgroundColor: colors.burgundy }]}
        >
          <Text style={[styles.sectionTabText, { color: activeSection === "books" ? "#FFFFFF" : colors.text }]}>Book Management</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => { setActiveSection("payments"); loadSubmissions(); }}
          style={[styles.sectionTab, activeSection === "payments" && { backgroundColor: colors.burgundy }]}
        >
          <Text style={[styles.sectionTabText, { color: activeSection === "payments" ? "#FFFFFF" : colors.text }]}>Payment Verification</Text>
          {submissions.filter((item) => item.status === "submitted").length > 0 && (
            <View style={styles.pendingBadge}>
              <Text style={styles.pendingBadgeText}>{submissions.filter((item) => item.status === "submitted").length}</Text>
            </View>
          )}
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => { setActiveSection("settings"); loadPaymentSettings(); }}
          style={[styles.sectionTab, activeSection === "settings" && { backgroundColor: colors.burgundy }]}
        >
          <Text style={[styles.sectionTabText, { color: activeSection === "settings" ? "#FFFFFF" : colors.text }]}>Payment Settings</Text>
        </TouchableOpacity>
      </View>

      {activeSection === "books" ? (
        <>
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
        </>
      ) : activeSection === "payments" ? (
        <View style={styles.paymentSection}>
          <View style={[styles.paymentIntro, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Payment Verification</Text>
            <Text style={[styles.helper, { color: colors.muted }]}>
              Review student-submitted mobile-money claims. Check each transaction in your actual HaloPesa transaction history before approving.
            </Text>
            <Text style={styles.verificationWarning}>
              IMPORTANT: A transaction ID entered by a student is only a claim, not proof of payment. Never approve from this screen until you have independently verified the transaction and exact amount.
            </Text>
          </View>

          <View style={styles.filterRow}>
            {[
              { key: "submitted", label: "Pending" },
              { key: "approved", label: "Approved" },
              { key: "rejected", label: "Rejected" },
              { key: "all", label: "All" },
            ].map((filter) => (
              <TouchableOpacity
                key={filter.key}
                onPress={() => setSubmissionFilter(filter.key)}
                style={[styles.filterChip, { backgroundColor: submissionFilter === filter.key ? colors.burgundy : colors.surface, borderColor: submissionFilter === filter.key ? colors.burgundy : colors.border }]}
              >
                <Text style={{ color: submissionFilter === filter.key ? "#FFFFFF" : colors.text, fontSize: 11, fontWeight: "bold" }}>{filter.label}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity onPress={loadSubmissions} style={styles.refreshPayments}>
              <Text style={{ color: colors.gold, fontSize: 11, fontWeight: "bold" }}>Refresh</Text>
            </TouchableOpacity>
          </View>

          {!!paymentError && <Text style={styles.error}>{paymentError}</Text>}
          {!!paymentNotice && <Text style={[styles.notice, { color: colors.gold }]}>{paymentNotice}</Text>}

          {loadingSubmissions ? (
            <ActivityIndicator color={colors.gold} />
          ) : submissions.filter((item) => submissionFilter === "all" || item.status === submissionFilter).length === 0 ? (
            <View style={[styles.emptyPayments, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.bookTitle, { color: colors.text }]}>No {submissionFilter === "all" ? "" : submissionFilter + " "}payment submissions</Text>
              <Text style={[styles.helper, { color: colors.muted }]}>New student payment claims will appear here after they submit their transaction details.</Text>
            </View>
          ) : submissions
            .filter((item) => submissionFilter === "all" || item.status === submissionFilter)
            .map((submission) => {
              const order = submission.order || {};
              const orderItems = Array.isArray(order.items) ? order.items : [];
              const expired = order.expires_at && new Date(order.expires_at).getTime() <= Date.now();
              return (
                <View key={submission.id} style={[styles.submissionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <View style={styles.submissionTop}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.bookTitle, { color: colors.text }]}>{order.order_reference || "Order reference unavailable"}</Text>
                      <Text style={[styles.helper, { color: colors.muted }]}>Submitted {formatDate(submission.submitted_at)}</Text>
                    </View>
                    <View style={[styles.statusPill, { backgroundColor: submission.status === "approved" ? "#E1F1E7" : submission.status === "rejected" ? "#F8E5E5" : "#F5EBD6" }]}>
                      <Text style={{ color: submission.status === "approved" ? "#27633D" : submission.status === "rejected" ? "#9B3535" : "#8A6426", fontSize: 10, fontWeight: "bold" }}>{submission.status.toUpperCase()}</Text>
                    </View>
                  </View>

                  <View style={styles.paymentFacts}>
                    <Text style={[styles.paymentFact, { color: colors.text }]}>Amount: <Text style={styles.paymentFactStrong}>TSh {Number(order.total_tzs || 0).toLocaleString()}</Text></Text>
                    <Text style={[styles.paymentFact, { color: colors.text }]}>Sender network: <Text style={styles.paymentFactStrong}>{formatNetwork(submission.sender_network)}</Text></Text>
                    <Text style={[styles.paymentFact, { color: colors.text }]}>Transaction ID: <Text style={styles.paymentFactStrong}>{submission.transaction_id}</Text></Text>
                    <Text style={[styles.paymentFact, { color: colors.text }]}>Student account ID: <Text style={styles.paymentFactStrong}>{submission.user_id}</Text></Text>
                    <Text style={[styles.paymentFact, { color: colors.text }]}>Order status: <Text style={styles.paymentFactStrong}>{order.status || "Unknown"}</Text></Text>
                    <Text style={[styles.paymentFact, { color: colors.text }]}>Order expires: <Text style={styles.paymentFactStrong}>{formatDate(order.expires_at)}</Text></Text>
                  </View>

                  <Text style={[styles.label, { color: colors.text }]}>Books in this order</Text>
                  {orderItems.length ? orderItems.map((item, index) => (
                    <Text key={index} style={[styles.helper, { color: colors.muted }]}>• {item.title_snapshot} — {item.author_snapshot} ({String(item.format_snapshot || "").toUpperCase()}) · TSh {Number(item.price_tzs || 0).toLocaleString()}</Text>
                  )) : <Text style={[styles.helper, { color: colors.muted }]}>Order item details unavailable.</Text>}

                  {!!submission.admin_note && <Text style={[styles.helper, { color: colors.muted }]}>Admin note: {submission.admin_note}</Text>}
                  {!!submission.reviewed_at && <Text style={[styles.helper, { color: colors.muted }]}>Reviewed: {formatDate(submission.reviewed_at)}</Text>}

                  {submission.status === "submitted" && (
                    <View style={styles.reviewActions}>
                      {expired && <Text style={styles.expiredWarning}>This order has expired. Do not approve it using the normal flow.</Text>}
                      <TouchableOpacity
                        disabled={!!reviewingId || expired || order.status !== "pending_payment"}
                        onPress={() => reviewSubmission(submission, "approve")}
                        style={[styles.approveButton, { opacity: reviewingId || expired || order.status !== "pending_payment" ? 0.45 : 1 }]}
                      >
                        {reviewingId === submission.id ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.primaryButtonText}>Verify & approve</Text>}
                      </TouchableOpacity>
                      <TouchableOpacity
                        disabled={!!reviewingId}
                        onPress={() => reviewSubmission(submission, "reject")}
                        style={[styles.rejectButton, { opacity: reviewingId ? 0.45 : 1 }]}
                      >
                        <Text style={styles.rejectButtonText}>Reject claim</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              );
            })}
        </View>
      ) : (
        <View style={styles.paymentSection}>
          <View style={[styles.paymentIntro, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>HaloPesa Checkout Settings</Text>
            <Text style={[styles.helper, { color: colors.muted }]}>
              Set the number that receives student payments. This number is stored in Supabase, not in the app source code. Authenticated students can read it only as part of checkout; only the administrator can change it.
            </Text>
          </View>
          <View style={[styles.formCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={labelStyle}>HaloPesa receiving number *</Text>
            <TextInput
              value={receivingNumber}
              onChangeText={setReceivingNumber}
              placeholder="Enter your HaloPesa receiving number"
              placeholderTextColor={colors.muted}
              keyboardType="phone-pad"
              style={inputStyle}
              maxLength={30}
            />
            <Text style={labelStyle}>Student payment instructions *</Text>
            <TextInput
              value={paymentInstructions}
              onChangeText={setPaymentInstructions}
              placeholder="Explain how students should pay and submit their transaction ID."
              placeholderTextColor={colors.muted}
              multiline
              numberOfLines={5}
              maxLength={1000}
              style={[inputStyle, styles.multiline]}
            />
            <Text style={[styles.helper, { color: colors.muted }]}>
              Students may pay from M-Pesa, Mixx by Yas, Airtel Money or HaloPesa. They must send the exact order amount and submit the transaction ID from their confirmation message. Verify every payment in HaloPesa history before approving.
            </Text>
            {!!paymentError && <Text style={styles.error}>{paymentError}</Text>}
            {!!paymentNotice && <Text style={[styles.notice, { color: colors.gold }]}>{paymentNotice}</Text>}
            <TouchableOpacity
              disabled={savingPaymentSettings || loadingPaymentSettings}
              onPress={savePaymentSettings}
              style={[styles.primaryButton, { backgroundColor: colors.burgundy, opacity: savingPaymentSettings || loadingPaymentSettings ? 0.55 : 1 }]}
            >
              {savingPaymentSettings ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.primaryButtonText}>Save payment settings</Text>}
            </TouchableOpacity>
            <TouchableOpacity onPress={loadPaymentSettings} style={styles.cancelButton}>
              <Text style={[styles.helper, { color: colors.gold }]}>{loadingPaymentSettings ? "Refreshing..." : "Reload saved settings"}</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
      {!!error && <Text style={styles.error}>{error}</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 40, gap: 13 },
  sectionTabs: { flexDirection: "row", borderWidth: 1, borderRadius: 12, padding: 4, gap: 5 },
  sectionTab: { flex: 1, minHeight: 42, borderRadius: 9, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 7, paddingHorizontal: 5 },
  sectionTabText: { fontFamily: FONTS.body, fontSize: 11, fontWeight: "bold", textAlign: "center" },
  pendingBadge: { minWidth: 18, height: 18, borderRadius: 9, backgroundColor: "#B3484B", alignItems: "center", justifyContent: "center", paddingHorizontal: 4 },
  pendingBadgeText: { color: "#FFFFFF", fontSize: 9, fontWeight: "bold" },
  paymentSection: { gap: 12 },
  settingsNote: { fontFamily: FONTS.body, fontSize: 11, lineHeight: 17 },
  paymentIntro: { borderWidth: 1, borderRadius: 14, padding: 15, gap: 8 },
  verificationWarning: { color: "#9B3535", backgroundColor: "#F8E5E5", borderRadius: 9, padding: 10, fontFamily: FONTS.body, fontSize: 11, lineHeight: 17 },
  filterRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 7 },
  filterChip: { borderWidth: 1, borderRadius: 18, paddingHorizontal: 12, paddingVertical: 8 },
  refreshPayments: { marginLeft: "auto", padding: 8 },
  emptyPayments: { borderWidth: 1, borderRadius: 12, padding: 18, gap: 7 },
  submissionCard: { borderWidth: 1, borderRadius: 13, padding: 14, gap: 9 },
  submissionTop: { flexDirection: "row", alignItems: "center", gap: 8 },
  statusPill: { borderRadius: 15, paddingHorizontal: 9, paddingVertical: 6 },
  paymentFacts: { backgroundColor: "rgba(127,127,127,0.07)", borderRadius: 9, padding: 10, gap: 6 },
  paymentFact: { fontFamily: FONTS.body, fontSize: 11, lineHeight: 17 },
  paymentFactStrong: { fontWeight: "bold" },
  reviewActions: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 5 },
  approveButton: { flex: 1, minWidth: 130, minHeight: 43, backgroundColor: "#27633D", borderRadius: 9, alignItems: "center", justifyContent: "center", paddingHorizontal: 8 },
  rejectButton: { minWidth: 105, minHeight: 43, borderWidth: 1, borderColor: "#B3484B", borderRadius: 9, alignItems: "center", justifyContent: "center", paddingHorizontal: 12 },
  rejectButtonText: { color: "#B3484B", fontFamily: FONTS.body, fontSize: 11, fontWeight: "bold" },
  expiredWarning: { color: "#9B3535", fontFamily: FONTS.body, fontSize: 11, width: "100%" },
  center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 25, gap: 12 },
  heading: { fontFamily: FONTS.heading, fontSize: 20, fontWeight: "bold", textAlign: "center" },
  muted: { fontFamily: FONTS.body, fontSize: 12, lineHeight: 18, textAlign: "center" },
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
