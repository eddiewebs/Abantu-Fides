import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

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
  Alert,
  Image,
} from "react-native";

import { WebView } from "react-native-webview";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as DocumentPicker from "expo-document-picker";
import { Upload } from "tus-js-client";
import { supabase } from "../lib/supabase";
import { useTheme } from "../theme/ThemeContext";
import { FONTS } from "../theme/colors";
import DictionaryScreen from "./DictionaryScreen";
import AdminBookManagementScreen from "./AdminBookManagementScreen";

const TABS = ["Discover", "Dictionary", "My Library", "Premium"];
const BUCKET = "fides-library";
const MAX_FILE_SIZE = 50 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ["pdf", "epub", "mobi", "azw", "azw3", "kfx", "fb2", "djvu", "cbz", "cbr", "docx", "doc", "odt", "txt", "rtf", "md"];

function getExtension(name = "") {
  return name.split(".").pop()?.toLowerCase() || "";
}

function displayFileName(storageName = "") {
  const marker = storageName.indexOf("__");
  return marker >= 0 ? storageName.slice(marker + 2) : storageName;
}

function formatSize(bytes = 0) {
  if (!bytes) return "File size unavailable";
  if (bytes < 1024 * 1024) return Math.max(1, Math.round(bytes / 1024)) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

function formatDate(value) {
  if (!value) return "Recently added";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently added";
  return date.toLocaleDateString();
}


function getMimeType(extension, suppliedType) {
  if (suppliedType && suppliedType !== "application/octet-stream") return suppliedType;
  const types = {
    pdf: "application/pdf",
    epub: "application/epub+zip",
    mobi: "application/x-mobipocket-ebook",
    azw: "application/vnd.amazon.ebook",
    azw3: "application/vnd.amazon.ebook",
    kfx: "application/vnd.amazon.mobi8-ebook",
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
  return types[extension] || "application/octet-stream";
}

function uploadWithTus(file, storagePath, contentType, accessToken, onProgress) {
  return new Promise((resolve, reject) => {
    const upload = new Upload(file, {
      endpoint: "https://kcqrsptahskzsmhnlfjn.storage.supabase.co/storage/v1/upload/resumable",
      retryDelays: [0, 3000, 5000, 10000, 20000],
      headers: {
        authorization: "Bearer " + accessToken,
        apikey: supabase.supabaseKey,
        "x-upsert": "false",
      },
      metadata: {
        bucketName: BUCKET,
        objectName: storagePath,
        contentType,
        cacheControl: "3600",
      },
      chunkSize: 6 * 1024 * 1024,
      uploadDataDuringCreation: true,
      removeFingerprintOnSuccess: true,
      onError: reject,
      onProgress: (bytesUploaded, bytesTotal) => {
        onProgress(bytesUploaded, bytesTotal);
      },
      onSuccess: () => resolve(),
    });

    upload.findPreviousUploads()
      .then((previousUploads) => {
        if (previousUploads.length) upload.resumeFromPreviousUpload(previousUploads[0]);
        upload.start();
      })
      .catch(reject);
  });
}

function friendlyError(error) {
  const message = error?.message || "Something went wrong. Please try again.";
  if (/bucket not found/i.test(message)) {
    return "The private library storage has not been set up yet. Follow the Supabase setup instructions.";
  }
  if (/row-level security|permission denied|not allowed/i.test(message)) {
    return "Storage access is not configured for this account yet. Check the private bucket policies.";
  }
  return message;
}

function isAllowedGutenbergPageUrl(value = "") {
  try {
    const parsed = new URL(value);
    const hostname = parsed.hostname.toLowerCase();
    return parsed.protocol === "https:" &&
      (hostname === "www.gutenberg.org" || hostname === "gutenberg.org") &&
      !parsed.username && !parsed.password &&
      (!parsed.port || parsed.port === "443");
  } catch {
    return false;
  }
}

function getGutenbergReadableUrl(downloadUrl) {
  try {
    const parsed = new URL(downloadUrl);
    if (!isAllowedGutenbergPageUrl(parsed.origin)) return null;
    const match = parsed.pathname.match(/\/(?:ebooks|files|cache\/epub)\/(\d+)(?:\/|$|\.)/i);
    if (!match) return null;
    return "https://www.gutenberg.org/ebooks/" + match[1] + ".html.images";
  } catch {
    return null;
  }
}

function isGutenbergDownloadUrl(value = "") {
  try {
    const parsed = new URL(value);
    return isAllowedGutenbergPageUrl(parsed.origin) &&
      /\.(?:epub|mobi|azw3?|kfx|pdf|zip|txt|rtf|docx?)(?:$|[?#])/i.test(parsed.pathname + parsed.search + parsed.hash);
  } catch {
    return false;
  }
}

const MAX_PDF_BOOKMARKS = 200;
const MAX_PDF_BOOKMARK_PAGE = 100000;
const MAX_PDF_BOOKMARK_LABEL_LENGTH = 80;

function sanitizePdfBookmarks(value) {
  if (!Array.isArray(value) || value.length > MAX_PDF_BOOKMARKS) return null;

  const seenPages = new Set();
  const safeBookmarks = [];

  for (const item of value) {
    if (!item || typeof item !== "object" || Array.isArray(item)) return null;
    if (!Number.isSafeInteger(item.page) || item.page < 1 || item.page > MAX_PDF_BOOKMARK_PAGE) return null;
    if (item.label !== undefined && typeof item.label !== "string") return null;
    if (typeof item.label === "string" && item.label.length > MAX_PDF_BOOKMARK_LABEL_LENGTH) return null;
    if (seenPages.has(item.page)) continue;

    seenPages.add(item.page);
    safeBookmarks.push({
      page: item.page,
      label: typeof item.label === "string" && item.label.trim()
        ? item.label.trim()
        : "Page " + item.page,
    });
  }

  return safeBookmarks.sort((a, b) => a.page - b.page);
}

function cleanTextDocument(value, extension) {
  if (extension === "rtf") {
    return value
      .replace(/\\\\'[0-9a-f]{2}/gi, " ")
      .replace(/\\\\par[d]?/gi, "\n\n")
      .replace(/\\\\'[a-z]+-?\\d* ?/gi, "")
      .replace(/[{}]/g, "")
      .replace(/\\\\[a-z]+-?\\d* ?/gi, "")
      .trim();
  }
  return value;
}

const SUPABASE_BASE_URL = "https://kcqrsptahskzsmhnlfjn.supabase.co/";

function createPdfReaderHtml(pdfUrl, savedBookmarks = []) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=3, user-scalable=yes">
<meta charset="utf-8">
<title>FIDES PDF Reader</title>
<style>
*{box-sizing:border-box}html,body{margin:0;padding:0;background:#f4f1eb;color:#292522;font-family:Arial,sans-serif;min-height:100%}
#toolbar{position:sticky;top:0;z-index:5;background:#541c2b;color:#fff;padding:9px 8px;box-shadow:0 2px 6px #0002}
.controlRow{display:flex;align-items:center;justify-content:center;gap:7px;flex-wrap:wrap;margin:3px 0}
button{border:0;border-radius:7px;background:#b18a4a;color:#fff;font-weight:700;padding:9px 11px;font-size:13px;min-width:38px}
button:disabled{opacity:.4}
input{border:1px solid #d6c7ad;border-radius:7px;background:#fff;color:#292522;padding:9px 8px;font-size:14px;min-width:0}
#pageInput{width:66px;text-align:center}#searchInput{flex:1;min-width:115px;max-width:270px}
#pageInfo,#searchInfo{font-size:12px;text-align:center;color:#fff;min-width:75px}
#status{padding:14px;text-align:center;color:#6c625a;font-size:13px}
#pageArea{padding:12px 8px 24px;display:flex;justify-content:center;align-items:flex-start;overflow:auto}
#pageWrap{position:relative;display:inline-block;line-height:0;max-width:100%}
canvas{display:block;background:white;box-shadow:0 2px 12px #0002;max-width:100%;height:auto}
#highlightLayer{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.searchHighlight{position:absolute;background:rgba(255,210,55,.58);border-bottom:2px solid #d18a00;border-radius:2px;mix-blend-mode:multiply}
#error{display:none;color:#9e3038;padding:18px;text-align:center;font-size:13px;line-height:1.5}
#hint{font-size:10px;color:#f1e7dc;text-align:center;margin-top:5px}
</style>
</head>
<body>
<div id="toolbar">
 <div class="controlRow">
  <button id="prev" disabled>‹</button>
  <span id="pageInfo">Loading…</span>
  <button id="next" disabled>›</button>
  <input id="pageInput" type="number" min="1" placeholder="Page" aria-label="Page number">
  <button id="goPage">Go</button>
 </div>
 <div class="controlRow">
  <input id="searchInput" type="search" placeholder="Find a word or phrase…" aria-label="Search document">
  <button id="searchButton">Find</button>
 </div>
 <div class="controlRow">
  <button id="prevMatch" disabled>Previous result</button>
  <span id="searchInfo">Search the document</span>
  <button id="nextMatch" disabled>Next result</button>
 </div>
 <div class="controlRow">
  <button id="bookmarkCurrent">☆ Save this page</button>
  <span id="bookmarkInfo">No bookmarks yet</span>
 </div>
 <div class="controlRow">
  <select id="bookmarkList" aria-label="Saved bookmarks" style="flex:1;max-width:260px"><option value="">Saved pages…</option></select>
  <button id="openBookmark">Open</button>
  <button id="removeBookmark">Remove</button>
 </div>
 <div class="controlRow">
  <button id="zoomOut">−</button><span style="font-size:11px">Zoom</span><button id="zoomIn">+</button>
 </div>
 <div id="hint">Search highlights matching text on each result page. Scanned PDFs need OCR.</div>
</div>
<div id="status">Opening your private document…</div>
<div id="error"></div>
<div id="pageArea"><div id="pageWrap"><canvas id="pdfCanvas"></canvas><div id="highlightLayer"></div></div></div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
<script>
(function(){
 const pdfUrl = ${JSON.stringify(pdfUrl)};
 const initialBookmarks = ${JSON.stringify(savedBookmarks)};
 const statusEl=document.getElementById("status");
 const errorEl=document.getElementById("error");
 const canvas=document.getElementById("pdfCanvas");
 const context=canvas.getContext("2d");
 const highlightLayer=document.getElementById("highlightLayer");
 const pageInfo=document.getElementById("pageInfo");
 const pageInput=document.getElementById("pageInput");
 const searchInput=document.getElementById("searchInput");
 const searchInfo=document.getElementById("searchInfo");
 const prev=document.getElementById("prev");
 const next=document.getElementById("next");
 const prevMatch=document.getElementById("prevMatch");
 const nextMatch=document.getElementById("nextMatch");
 let pdf=null,pageNumber=1,zoom=1,renderTask=null,matchingPages=[],matchIndex=-1,activeSearchQuery="",bookmarks=Array.isArray(initialBookmarks)?initialBookmarks:[];
 function showError(message){statusEl.style.display="none";errorEl.style.display="block";errorEl.textContent=message;}
 function sendBookmarks(){
   const bridge=window.ReactNativeWebView;
   if(bridge&&bridge.postMessage)bridge.postMessage(JSON.stringify({type:"FIDES_BOOKMARKS",bookmarks}));
 }
 function refreshBookmarks(){
   const select=document.getElementById("bookmarkList");
   const selected=select.value;
   select.innerHTML='<option value="">Saved pages…</option>';
   bookmarks.forEach(item=>{
     const option=document.createElement("option");
     option.value=String(item.page);
     option.textContent="Page "+item.page+(item.label?" · "+item.label:"");
     select.appendChild(option);
   });
   if(bookmarks.some(item=>String(item.page)===selected))select.value=selected;
   document.getElementById("bookmarkInfo").textContent=bookmarks.length+" saved page(s)";
   document.getElementById("removeBookmark").disabled=!select.value;
 }
 function saveCurrentBookmark(){
   const existing=bookmarks.findIndex(item=>item.page===pageNumber);
   if(existing>=0){bookmarks.splice(existing,1);}
   else{bookmarks.push({page:pageNumber,label:"Page "+pageNumber});bookmarks.sort((a,b)=>a.page-b.page);}
   refreshBookmarks();
   sendBookmarks();
   document.getElementById("bookmarkCurrent").textContent=bookmarks.some(item=>item.page===pageNumber)?"★ Saved":"☆ Save this page";
 }
 async function renderPage(){
   if(!pdf)return;
   if(renderTask){try{renderTask.cancel();}catch(e){}}
   const page=await pdf.getPage(pageNumber);
   const base=page.getViewport({scale:1});
   const fit=Math.min(Math.max((document.getElementById("pageArea").clientWidth-18)/base.width,0.35),1.6);
   const viewport=page.getViewport({scale:fit*zoom});
   const ratio=window.devicePixelRatio||1;
   canvas.width=Math.floor(viewport.width*ratio);
   canvas.height=Math.floor(viewport.height*ratio);
   canvas.style.width=viewport.width+"px";
   canvas.style.height=viewport.height+"px";
   highlightLayer.style.width=viewport.width+"px";
   highlightLayer.style.height=viewport.height+"px";
   highlightLayer.innerHTML="";
   pageInfo.textContent=pageNumber+" / "+pdf.numPages;
   document.getElementById("bookmarkCurrent").textContent=bookmarks.some(item=>item.page===pageNumber)?"★ Saved":"☆ Save this page";
   pageInput.max=String(pdf.numPages);
   pageInput.value=String(pageNumber);
   prev.disabled=pageNumber<=1;next.disabled=pageNumber>=pdf.numPages;
   renderTask=page.render({canvasContext:context,viewport:viewport,transform:ratio!==1?[ratio,0,0,ratio,0,0]:null});
   await renderTask.promise;
   if(activeSearchQuery) await drawSearchHighlights(page,viewport,activeSearchQuery);
   document.getElementById("pageArea").scrollTop=0;
 }
 async function drawSearchHighlights(page,viewport,query){
   highlightLayer.innerHTML="";
   const terms=query.trim().split(/\s+/).filter(Boolean);
   if(!terms.length)return;
   const content=await page.getTextContent();
   content.items.forEach(item=>{
     const text=(item.str||"").toLocaleLowerCase();
     if(!text)return;
     const hasMatch=text.includes(query)||terms.some(term=>term.length>1&&text.includes(term));
     if(!hasMatch)return;
     const transform=pdfjsLib.Util.transform(viewport.transform,item.transform);
     const height=Math.max(7,Math.hypot(transform[2],transform[3]));
     const width=Math.max(3,(item.width||0)*viewport.scale);
     const mark=document.createElement("div");
     mark.className="searchHighlight";
     mark.style.left=transform[4]+"px";
     mark.style.top=(transform[5]-height)+"px";
     mark.style.width=width+"px";
     mark.style.height=Math.max(7,height*0.92)+"px";
     highlightLayer.appendChild(mark);
   });
 }
 async function goToPage(value){
   if(!pdf)return;
   const requested=Number(value);
   if(!Number.isInteger(requested)||requested<1||requested>pdf.numPages){
     pageInput.value=String(pageNumber);
     searchInfo.textContent="Enter page 1–"+pdf.numPages;
     return;
   }
   pageNumber=requested;
   try{await renderPage();}catch(e){if(e&&e.name!=="RenderingCancelledException")showError("Unable to render this page. Please try again.");}
 }
 async function searchDocument(){
   const query=searchInput.value.trim().toLocaleLowerCase();
   if(!pdf||!query){searchInfo.textContent="Enter a word or phrase";return;}
   searchInfo.textContent="Searching…";
   activeSearchQuery=query;
   matchingPages=[];matchIndex=-1;
   prevMatch.disabled=true;nextMatch.disabled=true;
   try{
     for(let page=1;page<=pdf.numPages;page++){
       const pdfPage=await pdf.getPage(page);
       const textContent=await pdfPage.getTextContent();
       const pageText=textContent.items.map(item=>item.str||"").join(" ").toLocaleLowerCase();
       if(pageText.includes(query))matchingPages.push(page);
     }
     if(!matchingPages.length){
       activeSearchQuery="";
       highlightLayer.innerHTML="";
       searchInfo.textContent="No matches found";
       return;
     }
     matchIndex=0;
     searchInfo.textContent=matchingPages.length+" matching page(s)";
     prevMatch.disabled=false;nextMatch.disabled=false;
     await goToPage(matchingPages[matchIndex]);
   }catch(error){
     searchInfo.textContent="Search failed. Try again.";
   }
 }
 async function moveMatch(direction){
   if(!matchingPages.length)return;
   matchIndex=(matchIndex+direction+matchingPages.length)%matchingPages.length;
   searchInfo.textContent=(matchIndex+1)+" of "+matchingPages.length+" matching page(s)";
   await goToPage(matchingPages[matchIndex]);
 }
 document.getElementById("bookmarkCurrent").addEventListener("click",saveCurrentBookmark);
 document.getElementById("openBookmark").addEventListener("click",()=>{const value=document.getElementById("bookmarkList").value;if(value)goToPage(value);});
 document.getElementById("bookmarkList").addEventListener("change",()=>{document.getElementById("removeBookmark").disabled=!document.getElementById("bookmarkList").value;});
 document.getElementById("removeBookmark").addEventListener("click",()=>{
   const page=Number(document.getElementById("bookmarkList").value);
   if(!page)return;
   bookmarks=bookmarks.filter(item=>item.page!==page);
   refreshBookmarks();sendBookmarks();
 });
 refreshBookmarks();
 prev.addEventListener("click",()=>goToPage(pageNumber-1));
 next.addEventListener("click",()=>goToPage(pageNumber+1));
 document.getElementById("goPage").addEventListener("click",()=>goToPage(pageInput.value));
 pageInput.addEventListener("keydown",event=>{if(event.key==="Enter")goToPage(pageInput.value);});
 document.getElementById("searchButton").addEventListener("click",searchDocument);
 searchInput.addEventListener("keydown",event=>{if(event.key==="Enter")searchDocument();});
 prevMatch.addEventListener("click",()=>moveMatch(-1));
 nextMatch.addEventListener("click",()=>moveMatch(1));
 document.getElementById("zoomIn").addEventListener("click",async()=>{zoom=Math.min(zoom+0.2,2.6);try{await renderPage();}catch(e){if(e&&e.name!=="RenderingCancelledException")showError("Unable to zoom this page.");}});
 document.getElementById("zoomOut").addEventListener("click",async()=>{zoom=Math.max(0.6,zoom-0.2);try{await renderPage();}catch(e){if(e&&e.name!=="RenderingCancelledException")showError("Unable to zoom this page.");}});
 if(!window.pdfjsLib){showError("The PDF reader could not load. Check your internet connection and try again.");return;}
 pdfjsLib.GlobalWorkerOptions.workerSrc="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
 pdfjsLib.getDocument({url:pdfUrl}).promise.then(async(document)=>{pdf=document;statusEl.style.display="none";await renderPage();})
 .catch((error)=>{showError("This PDF could not be displayed. Check your connection and try opening it again. "+(error&&error.message?error.message:""));});
 window.addEventListener("resize",()=>{if(pdf)renderPage().catch(()=>{});});
})();
</script>
</body>
</html>`;
}

export default function LibraryScreen() {
  const { colors } = useTheme();
  const webViewRef = useRef(null);
  const [activeTab, setActiveTab] = useState("Discover");
  const [isStoreAdmin, setIsStoreAdmin] = useState(false);
  const [storeBooks, setStoreBooks] = useState([]);
  const [storeBooksLoading, setStoreBooksLoading] = useState(false);
  const [storeBooksError, setStoreBooksError] = useState("");
  const [storeBookSearch, setStoreBookSearch] = useState("");
  const [orderingBookId, setOrderingBookId] = useState(null);
  const [checkoutOrder, setCheckoutOrder] = useState(null);
  const [checkoutSettings, setCheckoutSettings] = useState(null);
  const [checkoutSettingsLoading, setCheckoutSettingsLoading] = useState(false);
  const [senderNetwork, setSenderNetwork] = useState("mpesa");
  const [transactionId, setTransactionId] = useState("");
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const [paymentSubmission, setPaymentSubmission] = useState(null);
  const [checkoutError, setCheckoutError] = useState("");

  const createBookOrder = useCallback(async (book) => {
    if (orderingBookId) return;
    setOrderingBookId(book.id);
    try {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      if (!sessionData?.session?.access_token) throw new Error("Please sign in again before placing an order.");
      const idempotencyKey = "fides-" + book.id + "-" + Date.now() + "-" + Math.random().toString(36).slice(2, 12);
      const { data, error } = await supabase.functions.invoke("create-store-order", {
        body: { items: [{ book_id: book.id }] },
        headers: { "Idempotency-Key": idempotencyKey },
      });
      if (error) {
        let detail = error.message || "Unable to create your order.";
        if (error.context && typeof error.context.json === "function") {
          try { const payload = await error.context.json(); detail = payload?.error || detail; } catch (_) {}
        }
        throw new Error(detail);
      }
      if (!data?.order_reference) throw new Error("The order service returned an incomplete response. Please refresh and try again.");
      setCheckoutError("");
      setPaymentSubmission(null);
      setTransactionId("");
      setSenderNetwork("mpesa");
      setCheckoutOrder({
        order_id: data.order_id,
        order_reference: data.order_reference,
        total_tzs: Number(data.total_tzs || book.price_tzs || 0),
        currency: data.currency || "TZS",
        status: data.status || "pending_payment",
        book_title: book.title,
      });
      setCheckoutSettingsLoading(true);
      try {
        const { data: settings, error: settingsError } = await supabase
          .from("store_payment_settings")
          .select("receiving_number,instructions,is_active")
          .eq("id", "active")
          .eq("is_active", true)
          .maybeSingle();
        if (settingsError) throw settingsError;
        setCheckoutSettings(settings || null);
        if (!settings?.receiving_number) {
          setCheckoutError("The order is created, but the administrator has not configured the receiving number. Do not send money yet.");
        }
      } catch (settingsError) {
        setCheckoutError("Your order was created, but payment instructions could not be loaded. Please contact the administrator before sending money.");
        setCheckoutSettings(null);
      } finally {
        setCheckoutSettingsLoading(false);
      }
    } catch (error) {
      Alert.alert("Unable to create order", error?.message || "Please try again.");
    } finally {
      setOrderingBookId(null);
    }
  }, [orderingBookId]);

  const submitPaymentClaim = useCallback(async () => {
    if (!checkoutOrder || submittingPayment || paymentSubmission) return;
    const cleanTransactionId = transactionId.trim();
    if (cleanTransactionId.length < 5 || cleanTransactionId.length > 100) {
      setCheckoutError("Enter the transaction ID shown in your mobile-money confirmation message.");
      return;
    }
    if (!checkoutSettings?.receiving_number) {
      setCheckoutError("Payment instructions are not configured yet. Please do not send money until the receiving number appears here.");
      return;
    }
    setSubmittingPayment(true);
    setCheckoutError("");
    try {
      const { data, error } = await supabase.functions.invoke("submit-store-payment", {
        body: {
          order_reference: checkoutOrder.order_reference,
          transaction_id: cleanTransactionId,
          sender_network: senderNetwork,
        },
      });
      if (error) {
        let detail = error.message || "Unable to submit payment details.";
        if (error.context && typeof error.context.json === "function") {
          try { const payload = await error.context.json(); detail = payload?.error || detail; } catch (_) {}
        }
        throw new Error(detail);
      }
      if (!data?.submission_id) throw new Error("The payment service returned an incomplete response.");
      setPaymentSubmission(data);
      setTransactionId("");
    } catch (error) {
      const message = error?.message || "Unable to submit payment details.";
      if (message.includes("transaction_id_already_submitted")) {
        setCheckoutError("This transaction ID has already been submitted. Check the ID or contact the administrator.");
      } else if (message.includes("order_not_payable")) {
        setCheckoutError("This order is no longer payable. Please contact the administrator.");
      } else {
        setCheckoutError(message);
      }
    } finally {
      setSubmittingPayment(false);
    }
  }, [checkoutOrder, submittingPayment, paymentSubmission, transactionId, checkoutSettings, senderNetwork]);

  const closeCheckout = useCallback(() => {
    setCheckoutOrder(null);
    setCheckoutSettings(null);
    setPaymentSubmission(null);
    setCheckoutError("");
    setTransactionId("");
  }, []);

  const loadStoreBooks = useCallback(async () => {
    setStoreBooksLoading(true);
    setStoreBooksError("");
    try {
      const { data, error } = await supabase
        .from("store_books")
        .select("id,title,author,description,language,price_tzs,cover_path,store_categories(name)")
        .eq("status", "published")
        .order("created_at", { ascending: false });

      if (error) throw error;

      const rows = await Promise.all(
        (data || []).map(async (book) => {
          if (!book.cover_path) return { ...book, coverUrl: null };
          const { data: coverData, error: coverError } = await supabase.storage
            .from("store-covers")
            .createSignedUrl(book.cover_path, 3600);
          return {
            ...book,
            coverUrl: coverError ? null : coverData?.signedUrl || null,
          };
        })
      );

      setStoreBooks(rows);
    } catch (error) {
      setStoreBooksError(
        error?.message || "Unable to load the Premium Bookstore."
      );
    } finally {
      setStoreBooksLoading(false);
    }
  }, []);

  useEffect(() => {
    let alive = true;
    async function checkStoreAdmin() {
      const { data } = await supabase.auth.getUser();
      if (alive) setIsStoreAdmin(data?.user?.email?.trim().toLowerCase() === "edwinkezanabwo@gmail.com");
    }
    checkStoreAdmin();
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (alive) setIsStoreAdmin(session?.user?.email?.trim().toLowerCase() === "edwinkezanabwo@gmail.com");
    });
    return () => {
      alive = false;
      authListener?.subscription?.unsubscribe();
    };
  }, []);
  const [searchQuery, setSearchQuery] = useState("");
  const [readerUrl, setReaderUrl] = useState("");
  const [readerText, setReaderText] = useState("");
  const [readerBookmarks, setReaderBookmarks] = useState([]);
  const [readerDocumentKey, setReaderDocumentKey] = useState("");
  const [readerKind, setReaderKind] = useState("web");
  const [pageTitle, setPageTitle] = useState("Project Gutenberg");
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [canGoBack, setCanGoBack] = useState(false);

  const [documents, setDocuments] = useState([]);
  const [libraryLoading, setLibraryLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadingFile, setUploadingFile] = useState("");
  const [libraryError, setLibraryError] = useState("");
  const [libraryNotice, setLibraryNotice] = useState("");
  const [librarySearch, setLibrarySearch] = useState("");
  const [libraryFilter, setLibraryFilter] = useState("All");

  function openGutenberg(url) {
    if (!isAllowedGutenbergPageUrl(url)) {
      setLoadError("For your safety, FIDES only opens trusted Project Gutenberg pages inside this reader.");
      return;
    }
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
    openGutenberg("https://www.gutenberg.org/ebooks/search/?query=" + encodeURIComponent(query));
  }

  function openGutenbergDownload(downloadUrl) {
    const readableUrl = getGutenbergReadableUrl(downloadUrl);
    setLoading(false);
    if (!readableUrl) {
      setLoadError("This download does not have a recognised online reading edition. Return to the catalogue and choose an HTML or Read Online option.");
      return;
    }
    setLoadError("");
    setPageTitle("Reading Project Gutenberg book");
    setCanGoBack(false);
    setLoading(true);
    setReaderUrl(readableUrl);
  }

  function closeReader() {
    setReaderUrl("");
    setReaderText("");
    setReaderBookmarks([]);
    setReaderDocumentKey("");
    setReaderKind("web");
    setCanGoBack(false);
    setLoadError("");
  }

  const loadDocuments = useCallback(async () => {
    setLibraryLoading(true);
    setLibraryError("");
    try {
      const { data: userResult, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      const currentUser = userResult?.user;
      if (!currentUser) {
        setDocuments([]);
        setLibraryError("Please sign in to view your personal library.");
        return;
      }

      const allItems = [];
      const pageSize = 100;
      let offset = 0;
      let hasMore = true;

      while (hasMore) {
        const { data, error } = await supabase.storage
          .from(BUCKET)
          .list(currentUser.id, {
            limit: pageSize,
            offset,
            sortBy: { column: "created_at", order: "desc" },
          });
        if (error) throw error;

        const page = data || [];
        allItems.push(...page.filter((item) => item && item.name && item.id !== null));
        hasMore = page.length === pageSize;
        offset += page.length;
      }

      const items = allItems.map((item) => ({
        ...item,
        path: currentUser.id + "/" + item.name,
        displayName: displayFileName(item.name),
        extension: getExtension(displayFileName(item.name)),
        size: item.metadata?.size || item.metadata?.contentLength || 0,
        mimeType: item.metadata?.mimetype || item.metadata?.contentType || "",
        createdAt: item.created_at || item.updated_at || null,
      }));

      setDocuments(items);
    } catch (error) {
      setLibraryError(friendlyError(error));
    } finally {
      setLibraryLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === "My Library") loadDocuments();
  }, [activeTab, loadDocuments]);

  useEffect(() => {
    if (activeTab === "Premium" && !isStoreAdmin) loadStoreBooks();
  }, [activeTab, isStoreAdmin, loadStoreBooks]);

  useEffect(() => {
    if (!readerUrl || Platform.OS !== "android") return undefined;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (canGoBack && webViewRef.current) webViewRef.current.goBack();
      else closeReader();
      return true;
    });
    return () => subscription.remove();
  }, [readerUrl, canGoBack]);

  async function uploadSelectedDocuments() {
    setLibraryError("");
    setLibraryNotice("");
    let uploadedCount = 0;

    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "*/*",
        multiple: true,
        copyToCacheDirectory: true,
      });
      if (result.canceled || !result.assets?.length) return;

      setUploading(true);
      setUploadProgress(0);
      setUploadingFile("");

      const { data: sessionResult, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      const session = sessionResult?.session;
      if (!session?.access_token) throw new Error("Your session has expired. Please sign in again.");

      for (let index = 0; index < result.assets.length; index += 1) {
        const asset = result.assets[index];
        const extension = getExtension(asset.name);
        if (!ALLOWED_EXTENSIONS.includes(extension)) {
          throw new Error(asset.name + " is not a supported book or document format.");
        }

        const contentType = getMimeType(extension, asset.mimeType);
        const file = Platform.OS === "web"
          ? asset.file
          : {
              uri: asset.uri,
              name: asset.name,
              type: contentType,
              size: asset.size,
            };
        if (!file) throw new Error("The selected file could not be accessed. Please choose it again.");

        const fileSize = Number(asset.size || file.size || 0);
        if (!fileSize) throw new Error("The size of " + asset.name + " could not be read.");
        if (fileSize > MAX_FILE_SIZE) {
          throw new Error(asset.name + " is larger than the 50 MB limit. Please choose a smaller copy.");
        }

        const safeName = asset.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-150);
        const uniqueName =
          Date.now().toString() + "_" +
          Math.random().toString(36).slice(2, 10) + "__" + safeName;
        const storagePath = session.user.id + "/" + uniqueName;

        setUploadingFile(asset.name);
        setUploadProgress(0);

        await uploadWithTus(file, storagePath, contentType, session.access_token, (sent, total) => {
          setUploadProgress(total > 0 ? Math.min(100, Math.round((sent / total) * 100)) : 0);
        });

        uploadedCount += 1;
      }

      await loadDocuments();
      setLibraryNotice(
        uploadedCount === 1
          ? "Your book has been uploaded to your private FIDES library."
          : uploadedCount + " books and documents have been uploaded to your private FIDES library."
      );
    } catch (error) {
      if (uploadedCount > 0) {
        await loadDocuments();
        setLibraryNotice(uploadedCount + " file(s) uploaded successfully before the next file failed.");
      }
      setLibraryError(friendlyError(error));
    } finally {
      setUploading(false);
      setUploadProgress(0);
      setUploadingFile("");
    }
  }

  async function openPersonalDocument(item) {
    try {
      setLibraryError("");
      setLoadError("");
      setReaderText("");
      setLoading(true);

      const { data: userResult, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      if (!userResult?.user?.id) {
        throw new Error("Please sign in to open your library.");
      }

      const { data, error } = await supabase.storage
        .from(BUCKET)
        .createSignedUrl(item.path, 3600);
      if (error) throw error;
      if (!data?.signedUrl) {
        throw new Error("A secure reading link could not be created.");
      }

      setPageTitle(item.displayName);
      setCanGoBack(false);
      const bookmarkKey = "@fides/library/bookmarks/" + userResult.user.id + "/" + encodeURIComponent(item.path);
      const storedBookmarks = await AsyncStorage.getItem(bookmarkKey);
      setReaderDocumentKey(bookmarkKey);
      let parsedBookmarks = [];
      if (storedBookmarks) {
        try {
          parsedBookmarks = JSON.parse(storedBookmarks);
        } catch {
          parsedBookmarks = [];
        }
      }
      setReaderBookmarks(sanitizePdfBookmarks(parsedBookmarks) || []);

      if (["txt", "md", "rtf"].includes(item.extension)) {
        const response = await fetch(data.signedUrl);
        if (!response.ok) {
          throw new Error("The document could not be downloaded from your private library.");
        }
        const rawText = await response.text();
        setReaderText(cleanTextDocument(rawText, item.extension));
        setReaderKind("text");
        setReaderUrl("cloud-text://" + encodeURIComponent(item.name));
        setLoading(false);
        return;
      }

      setReaderKind(item.extension === "pdf" ? "pdf" : "file");
      setReaderUrl(data.signedUrl);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      setLibraryError("Unable to open this file. " + friendlyError(error));
    }
  }

  function confirmDelete(item) {
    const remove = async () => {
      try {
        setLibraryError("");
        const { error } = await supabase.storage.from(BUCKET).remove([item.path]);
        if (error) throw error;
        setDocuments((current) => current.filter((document) => document.path !== item.path));
        setLibraryNotice("The file has been removed from your library.");
      } catch (error) {
        setLibraryError(friendlyError(error));
      }
    };

    if (Platform.OS === "web") {
      if (typeof window !== "undefined" && window.confirm("Remove " + item.displayName + " from your library?")) {
        remove();
      }
    } else {
      Alert.alert("Remove document?", item.displayName + " will be deleted from your personal library.", [
        { text: "Cancel", style: "cancel" },
        { text: "Remove", style: "destructive", onPress: remove },
      ]);
    }
  }

  const visibleDocuments = useMemo(() => {
    const query = librarySearch.trim().toLowerCase();
    return documents.filter((item) => {
      const isBook = ["pdf", "epub"].includes(item.extension);
      const matchesFilter =
        libraryFilter === "All" ||
        (libraryFilter === "Books" && isBook) ||
        (libraryFilter === "Documents" && !isBook);
      const matchesSearch = !query || item.displayName.toLowerCase().includes(query);
      return matchesFilter && matchesSearch;
    });
  }, [documents, libraryFilter, librarySearch]);

  if (readerUrl && readerKind === "text") {
    return (
      <View style={[styles.readerScreen, { backgroundColor: colors.background }]}>
        <View style={[styles.readerHeader, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={closeReader} style={[styles.readerBackButton, { backgroundColor: colors.surfaceAlt }]}><Text style={[styles.readerBackText, { color: colors.burgundy }]}>‹</Text></TouchableOpacity>
          <View style={styles.readerHeading}>
            <Text style={[styles.readerTitle, { color: colors.text }]} numberOfLines={1}>{pageTitle}</Text>
            <Text style={[styles.readerSubtitle, { color: colors.muted }]}>Streaming from your private FIDES library</Text>
          </View>
          <TouchableOpacity onPress={closeReader} style={styles.doneButton}><Text style={[styles.doneButtonText, { color: colors.gold }]}>Library</Text></TouchableOpacity>
        </View>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 18 }}>
          <Text selectable style={{ color: colors.text, fontSize: 15, lineHeight: 25 }}>{readerText}</Text>
        </ScrollView>
        <View style={[styles.readerFooter, { backgroundColor: colors.surface }]}><Text style={[styles.readerFooterText, { color: colors.muted }]}>Private FIDES library · Secure cloud reading.</Text></View>
      </View>
    );
  }

  if (readerUrl) {
    return (
      <View style={[styles.readerScreen, { backgroundColor: colors.background }]}>
        <View style={[styles.readerHeader, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={() => (canGoBack && webViewRef.current ? webViewRef.current.goBack() : closeReader())} style={[styles.readerBackButton, { backgroundColor: colors.surfaceAlt }]} activeOpacity={0.8}>
            <Text style={[styles.readerBackText, { color: colors.burgundy }]}>‹</Text>
          </TouchableOpacity>
          <View style={styles.readerHeading}>
            <Text style={[styles.readerTitle, { color: colors.text }]} numberOfLines={1}>{pageTitle}</Text>
            <Text style={[styles.readerSubtitle, { color: colors.muted }]}>Reading inside ABANTU FIDES</Text>
          </View>
          <TouchableOpacity onPress={closeReader} style={styles.doneButton} activeOpacity={0.8}>
            <Text style={[styles.doneButtonText, { color: colors.gold }]}>Library</Text>
          </TouchableOpacity>
        </View>
        {loading && <View style={[styles.loadingBar, { backgroundColor: colors.surfaceAlt }]}><ActivityIndicator size="small" color={colors.gold} /><Text style={[styles.loadingText, { color: colors.muted }]}>{pageTitle === "Project Gutenberg" ? "Loading catalogue..." : "Opening book inside FIDES..."}</Text></View>}
        {!!loadError && <View style={[styles.errorNotice, { backgroundColor: colors.surface }]}><Text style={[styles.bodyText, { color: colors.muted }]}>{loadError}</Text><TouchableOpacity onPress={() => webViewRef.current?.reload()}><Text style={[styles.retryText, { color: colors.gold }]}>Try again</Text></TouchableOpacity></View>}
        <WebView
          ref={webViewRef}
          source={readerKind === "pdf"
            ? { html: createPdfReaderHtml(readerUrl, readerBookmarks), baseUrl: SUPABASE_BASE_URL }
            : { uri: readerUrl }}
          style={styles.webView}
          originWhitelist={readerKind === "web"
            ? ["https://www.gutenberg.org", "https://gutenberg.org"]
            : readerKind === "pdf"
              ? ["*"]
              : ["https://kcqrsptahskzsmhnlfjn.supabase.co", "about:blank"]}
          javaScriptEnabled
          domStorageEnabled
          sharedCookiesEnabled
          setSupportMultipleWindows={false}
          onMessage={async (event) => {
            try {
              const message = JSON.parse(event.nativeEvent.data);
              if (readerKind === "pdf" && message?.type === "FIDES_BOOKMARKS" && readerDocumentKey) {
                const safeBookmarks = sanitizePdfBookmarks(message.bookmarks);
                if (safeBookmarks) {
                  await AsyncStorage.setItem(readerDocumentKey, JSON.stringify(safeBookmarks));
                }
              }
            } catch (error) {
              console.warn("Unable to save PDF bookmarks:", error?.message || error);
            }
          }}
          onLoadStart={() => { setLoading(true); setLoadError(""); }}
          onLoadEnd={() => setLoading(false)}
          onError={() => { setLoading(false); setLoadError("The catalogue could not load. Check your internet connection and try again."); }}
          onHttpError={(event) => { if (event.nativeEvent.statusCode >= 400) { setLoading(false); setLoadError("This page is unavailable right now. Try another book or search again."); } }}
          onNavigationStateChange={(navigation) => { setCanGoBack(navigation.canGoBack); if (navigation.title && navigation.title !== "about:blank") setPageTitle(navigation.title); }}
          onOpenWindow={(event) => {
            const targetUrl = event.nativeEvent.targetUrl;
            if (!isAllowedGutenbergPageUrl(targetUrl)) {
              setLoadError("FIDES blocked a link outside the trusted Project Gutenberg website.");
              return;
            }
            if (isGutenbergDownloadUrl(targetUrl)) openGutenbergDownload(targetUrl);
            else openGutenberg(targetUrl);
          }}
          onFileDownload={(event) => {
            const downloadUrl = event.nativeEvent.downloadUrl;
            if (downloadUrl) openGutenbergDownload(downloadUrl);
            else {
              setLoading(false);
              setLoadError("FIDES stopped an external download. Choose the book's Read Online or HTML edition instead.");
            }
          }}
          onShouldStartLoadWithRequest={(request) => {
            if (!request?.url) return false;
            if (request.isTopFrame === false) return false;

            if (readerKind !== "web") {
              if (request.url === "about:blank") return true;
              try {
                const parsed = new URL(request.url);
                return parsed.protocol === "https:" &&
                  parsed.hostname.toLowerCase() === "kcqrsptahskzsmhnlfjn.supabase.co" &&
                  (!parsed.port || parsed.port === "443");
              } catch {
                return false;
              }
            }

            if (!isAllowedGutenbergPageUrl(request.url)) {
              setLoadError("FIDES blocked navigation to a website outside the trusted Project Gutenberg domain.");
              return false;
            }
            if (isGutenbergDownloadUrl(request.url)) {
              openGutenbergDownload(request.url);
              return false;
            }
            return true;
          }}
          allowsBackForwardNavigationGestures
          startInLoadingState
        />
        <View style={[styles.readerFooter, { backgroundColor: colors.surface }]}><Text style={[styles.readerFooterText, { color: colors.muted }]}>{pageTitle === "Project Gutenberg" ? "Source: Project Gutenberg · Book rights and notices remain with the source." : "Private FIDES library · Secure cloud reading."}</Text></View>
      </View>
    );
  }

  function renderPersonalLibrary() {
    const bookCount = documents.filter((item) => ["pdf", "epub"].includes(item.extension)).length;
    const documentCount = documents.length - bookCount;

    return (
      <View style={styles.librarySection}>
        <View style={[styles.libraryHero, { backgroundColor: colors.burgundy }]}>
          <View style={styles.heroTopLine}>
            <View style={styles.heroIcon}><Text style={styles.heroIconText}>✦</Text></View>
            <Text style={styles.heroEyebrow}>YOUR PRIVATE COLLECTION</Text>
          </View>
          <Text style={styles.heroTitle}>A bookshelf for your journey.</Text>
          <Text style={styles.heroDescription}>Keep your theological books, study notes and academic documents together in one place.</Text>
          <View style={styles.statsRow}>
            <View style={styles.statBlock}><Text style={styles.statNumber}>{documents.length}</Text><Text style={styles.statLabel}>TOTAL FILES</Text></View>
            <View style={styles.statDivider} />
            <View style={styles.statBlock}><Text style={styles.statNumber}>{bookCount}</Text><Text style={styles.statLabel}>BOOKS</Text></View>
            <View style={styles.statDivider} />
            <View style={styles.statBlock}><Text style={styles.statNumber}>{documentCount}</Text><Text style={styles.statLabel}>DOCUMENTS</Text></View>
          </View>
        </View>

        <TouchableOpacity onPress={uploadSelectedDocuments} disabled={uploading} activeOpacity={0.88} style={[styles.uploadCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={[styles.uploadIcon, { backgroundColor: colors.surfaceAlt }]}><Text style={[styles.uploadIconText, { color: colors.gold }]}>＋</Text></View>
          <View style={styles.uploadCopy}>
            <Text style={[styles.uploadTitle, { color: colors.text }]}>{uploading ? "Adding to your library..." : "Add books & documents"}</Text>
            <Text style={[styles.uploadDescription, { color: colors.muted }]}>{uploading ? (uploadingFile + " · " + uploadProgress + "% uploaded") : "Select multiple downloaded books or documents · Up to 50 MB each"}</Text>
          </View>
          {uploading ? <ActivityIndicator color={colors.gold} /> : <Text style={[styles.uploadArrow, { color: colors.gold }]}>›</Text>}
        </TouchableOpacity>

        {!!libraryNotice && <View style={[styles.feedbackBox, { backgroundColor: colors.surfaceAlt }]}><Text style={[styles.feedbackText, { color: colors.burgundy }]}>{libraryNotice}</Text></View>}
        {!!libraryError && <View style={styles.errorBox}><Text style={styles.errorBoxText}>{libraryError}</Text><TouchableOpacity onPress={loadDocuments}><Text style={styles.errorAction}>Try again</Text></TouchableOpacity></View>}

        <View style={styles.collectionHeading}>
          <View><Text style={[styles.collectionTitle, { color: colors.text }]}>Your collection</Text><Text style={[styles.collectionSubtitle, { color: colors.muted }]}>Your files, securely stored in your private cloud library.</Text></View>
          <TouchableOpacity onPress={loadDocuments} disabled={libraryLoading} style={[styles.refreshButton, { backgroundColor: colors.surfaceAlt }]}><Text style={[styles.refreshText, { color: colors.gold }]}>↻</Text></TouchableOpacity>
        </View>

        <TextInput
          value={librarySearch}
          onChangeText={setLibrarySearch}
          placeholder="Search your books and documents..."
          placeholderTextColor={colors.muted}
          selectionColor={colors.gold}
          style={[styles.librarySearch, { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border }]}
        />

        <View style={styles.filterRow}>
          {["All", "Books", "Documents"].map((filter) => {
            const selected = libraryFilter === filter;
            return <TouchableOpacity key={filter} onPress={() => setLibraryFilter(filter)} style={[styles.filterChip, { backgroundColor: selected ? colors.burgundy : colors.surface, borderColor: selected ? colors.burgundy : colors.border }]}><Text style={[styles.filterText, { color: selected ? "#FFFFFF" : colors.muted }]}>{filter}</Text></TouchableOpacity>;
          })}
        </View>

        {libraryLoading ? (
          <View style={styles.libraryLoading}><ActivityIndicator color={colors.gold} /><Text style={[styles.bodyText, { color: colors.muted }]}>Loading your collection...</Text></View>
        ) : visibleDocuments.length === 0 ? (
          <View style={[styles.emptyLibrary, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.emptyLibraryIcon, { backgroundColor: colors.surfaceAlt }]}><Text style={[styles.emptyLibraryGlyph, { color: colors.gold }]}>▤</Text></View>
            <Text style={[styles.emptyLibraryTitle, { color: colors.text }]}>{documents.length ? "No matching files" : "Your bookshelf is waiting"}</Text>
            <Text style={[styles.bodyText, { color: colors.muted, textAlign: "center" }]}>{documents.length ? "Try another search or choose a different filter." : "Add your first PDF, ebook or study document. It will be stored in your private FIDES cloud library."}</Text>
            {!documents.length && <TouchableOpacity onPress={uploadSelectedDocuments} style={[styles.emptyUploadButton, { backgroundColor: colors.burgundy }]}><Text style={styles.primaryButtonText}>Upload your first file</Text></TouchableOpacity>}
          </View>
        ) : (
          <View style={styles.documentList}>
            {visibleDocuments.map((item) => {
              const isBook = ["pdf", "epub"].includes(item.extension);
              return (
                <View key={item.id || item.path} style={[styles.documentCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <TouchableOpacity onPress={() => openPersonalDocument(item)} activeOpacity={0.82} style={styles.documentMain}>
                    <View style={[styles.fileCover, { backgroundColor: isBook ? colors.burgundy : colors.surfaceAlt }]}>
                      <Text style={[styles.fileCoverType, { color: isBook ? "#FFFFFF" : colors.gold }]}>{item.extension.toUpperCase()}</Text>
                      <Text style={[styles.fileCoverGlyph, { color: isBook ? "#E9D8B2" : colors.gold }]}>{isBook ? "▤" : "▧"}</Text>
                    </View>
                    <View style={styles.documentInfo}>
                      <Text style={[styles.documentTitle, { color: colors.text }]} numberOfLines={2}>{item.displayName}</Text>
                      <Text style={[styles.documentMeta, { color: colors.muted }]}>{isBook ? "BOOK" : "DOCUMENT"} · {formatSize(item.size)}</Text>
                      <Text style={[styles.documentDate, { color: colors.muted }]}>{formatDate(item.createdAt)}</Text>
                    </View>
                    <Text style={[styles.openArrow, { color: colors.gold }]}>›</Text>
                  </TouchableOpacity>
                  <View style={[styles.documentActions, { borderTopColor: colors.border }]}>
                    <TouchableOpacity onPress={() => openPersonalDocument(item)}><Text style={[styles.documentActionText, { color: colors.gold }]}>Open file</Text></TouchableOpacity>
                    <TouchableOpacity onPress={() => confirmDelete(item)}><Text style={styles.deleteActionText}>Remove</Text></TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        )}
        <Text style={[styles.privateNote, { color: colors.muted }]}>🔒 Your uploaded files are stored privately and are accessible only to your account.</Text>
      </View>
    );
  }

  function renderTabContent() {
    if (activeTab === "Dictionary") return <DictionaryScreen />;
    if (activeTab === "My Library") return renderPersonalLibrary();

    if (activeTab === "Premium") {
      if (isStoreAdmin) return <AdminBookManagementScreen />;

      if (checkoutOrder) {
        const networks = [
          { key: "mpesa", label: "M-Pesa" },
          { key: "mixx_by_yas", label: "Mixx by Yas" },
          { key: "airtel_money", label: "Airtel Money" },
          { key: "halopesa", label: "HaloPesa" },
        ];
        return (
          <View style={styles.storeSection}>
            <View style={[styles.storeHero, { backgroundColor: colors.burgundy }]}>
              <Text style={styles.storeEyebrow}>ABANTU FIDES · SECURE CHECKOUT</Text>
              <Text style={styles.storeHeroTitle}>Complete your book order</Text>
              <Text style={styles.storeHeroText}>{checkoutOrder.book_title || "Premium book"}</Text>
            </View>
            <View style={[styles.checkoutCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.sectionHeading, { color: colors.burgundy }]}>Order summary</Text>
              <Text style={[styles.checkoutLabel, { color: colors.muted }]}>Order reference</Text>
              <Text selectable style={[styles.checkoutValue, { color: colors.text }]}>{checkoutOrder.order_reference}</Text>
              <Text style={[styles.checkoutLabel, { color: colors.muted }]}>Amount to pay</Text>
              <Text style={[styles.checkoutAmount, { color: colors.burgundy }]}>TSh {Number(checkoutOrder.total_tzs || 0).toLocaleString()}</Text>
            </View>

            {checkoutSettingsLoading ? (
              <View style={styles.libraryLoading}><ActivityIndicator color={colors.gold} /><Text style={[styles.collectionSubtitle, { color: colors.muted }]}>Loading payment instructions...</Text></View>
            ) : checkoutSettings?.receiving_number ? (
              <View style={[styles.checkoutCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.sectionHeading, { color: colors.burgundy }]}>Pay through HaloPesa</Text>
                <Text style={[styles.checkoutLabel, { color: colors.muted }]}>Receiving number</Text>
                <Text selectable style={[styles.checkoutNumber, { color: colors.text }]}>{checkoutSettings.receiving_number}</Text>
                <Text style={[styles.bodyText, { color: colors.muted }]}>{checkoutSettings.instructions}</Text>
                <Text style={[styles.checkoutNotice, { color: colors.text }]}>Pay exactly TSh {Number(checkoutOrder.total_tzs || 0).toLocaleString()} to the number above. You can send from any of the supported mobile-money networks below. Do not submit until you have received a successful payment confirmation.</Text>
              </View>
            ) : (
              <View style={[styles.checkoutCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.sectionHeading, { color: colors.burgundy }]}>Payment number not available</Text>
                <Text style={[styles.bodyText, { color: colors.muted }]}>The administrator has not configured the HaloPesa receiving number yet. Your order has been created, but do not send money. Please return later or contact the academy administrator.</Text>
              </View>
            )}

            {paymentSubmission ? (
              <View style={[styles.checkoutCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.checkoutSuccessTitle, { color: "#27633D" }]}>Payment details submitted</Text>
                <Text style={[styles.bodyText, { color: colors.text }]}>Your order is now awaiting administrator verification. Your book will become available only after the payment is verified in HaloPesa.</Text>
                <Text style={[styles.checkoutLabel, { color: colors.muted }]}>Submission status</Text>
                <Text style={[styles.checkoutValue, { color: colors.text }]}>AWAITING ADMIN VERIFICATION</Text>
                <Text selectable style={[styles.checkoutLabel, { color: colors.muted }]}>Submission reference: {paymentSubmission.submission_id}</Text>
              </View>
            ) : (
              <View style={[styles.checkoutCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.sectionHeading, { color: colors.burgundy }]}>Submit payment confirmation</Text>
                <Text style={[styles.checkoutLabel, { color: colors.text }]}>Which network did you pay from?</Text>
                <View style={styles.checkoutNetworkRow}>
                  {networks.map((network) => {
                    const selected = senderNetwork === network.key;
                    return (
                      <TouchableOpacity key={network.key} onPress={() => setSenderNetwork(network.key)} style={[styles.checkoutNetworkChip, { backgroundColor: selected ? colors.burgundy : colors.surfaceAlt, borderColor: selected ? colors.burgundy : colors.border }]}>
                        <Text style={{ color: selected ? "#FFFFFF" : colors.text, fontFamily: FONTS.body, fontSize: 10, fontWeight: "bold" }}>{network.label}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
                <Text style={[styles.checkoutLabel, { color: colors.text }]}>Transaction ID from your payment message</Text>
                <TextInput
                  value={transactionId}
                  onChangeText={setTransactionId}
                  placeholder="Enter transaction ID"
                  placeholderTextColor={colors.muted}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  style={[styles.librarySearch, { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border }]}
                  editable={!submittingPayment}
                />
                <Text style={[styles.checkoutHint, { color: colors.muted }]}>Submitting this ID does not unlock the book. The administrator must independently verify the transaction and amount in HaloPesa.</Text>
                {!!checkoutError && <Text style={styles.inlineError}>{checkoutError}</Text>}
                <TouchableOpacity
                  disabled={submittingPayment || checkoutSettingsLoading || !checkoutSettings?.receiving_number || transactionId.trim().length < 5}
                  onPress={submitPaymentClaim}
                  style={[styles.storeOrderButton, { backgroundColor: colors.burgundy, minHeight: 48, opacity: submittingPayment || checkoutSettingsLoading || !checkoutSettings?.receiving_number || transactionId.trim().length < 5 ? 0.5 : 1 }]}
                >
                  {submittingPayment ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.storeOrderButtonText}>Submit payment details</Text>}
                </TouchableOpacity>
              </View>
            )}
            <TouchableOpacity onPress={closeCheckout} style={styles.checkoutBackButton}>
              <Text style={[styles.textButtonLabel, { color: colors.gold }]}>‹ Back to Premium Bookstore</Text>
            </TouchableOpacity>
          </View>
        );
      }

      const visibleBooks = storeBooks.filter((book) => {
        const query = storeBookSearch.trim().toLowerCase();
        if (!query) return true;
        return [
          book.title,
          book.author,
          book.description,
          book.language,
          book.store_categories?.name,
        ].some((value) => String(value || "").toLowerCase().includes(query));
      });

      return (
        <View style={styles.storeSection}>
          <View style={[styles.storeHero, { backgroundColor: colors.burgundy }]}>
            <Text style={styles.storeEyebrow}>ABANTU FIDES · PREMIUM COLLECTION</Text>
            <Text style={styles.storeHeroTitle}>Theological & Biblical Studies</Text>
            <Text style={styles.storeHeroText}>
              Explore academic resources selected for deeper study, research and formation.
            </Text>
            <Text style={styles.storeHeroCount}>
              {storeBooks.length} published {storeBooks.length === 1 ? "title" : "titles"}
            </Text>
          </View>

          <View style={styles.storeHeadingRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.sectionHeading, { color: colors.burgundy }]}>Available books</Text>
              <Text style={[styles.collectionSubtitle, { color: colors.muted }]}>
                Only published titles are displayed.
              </Text>
            </View>
            <TouchableOpacity
              onPress={loadStoreBooks}
              style={[styles.refreshButton, { backgroundColor: colors.surfaceAlt }]}
              accessibilityLabel="Refresh bookstore"
            >
              <Text style={[styles.refreshText, { color: colors.gold }]}>↻</Text>
            </TouchableOpacity>
          </View>

          <TextInput
            value={storeBookSearch}
            onChangeText={setStoreBookSearch}
            placeholder="Search title, author or subject..."
            placeholderTextColor={colors.muted}
            style={[
              styles.librarySearch,
              {
                color: colors.text,
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          />

          {!!storeBooksError && (
            <View style={styles.errorBox}>
              <Text style={styles.errorBoxText}>{storeBooksError}</Text>
              <TouchableOpacity onPress={loadStoreBooks}>
                <Text style={styles.errorAction}>Try again</Text>
              </TouchableOpacity>
            </View>
          )}

          {storeBooksLoading ? (
            <View style={styles.libraryLoading}>
              <ActivityIndicator color={colors.gold} />
              <Text style={[styles.collectionSubtitle, { color: colors.muted }]}>
                Loading published books...
              </Text>
            </View>
          ) : visibleBooks.length === 0 ? (
            <View style={[styles.emptyLibrary, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={[styles.emptyLibraryIcon, { backgroundColor: colors.surfaceAlt }]}>
                <Text style={[styles.emptyLibraryGlyph, { color: colors.gold }]}>▤</Text>
              </View>
              <Text style={[styles.emptyLibraryTitle, { color: colors.text }]}>
                {storeBooks.length === 0 ? "No published books yet" : "No matching books"}
              </Text>
              <Text style={[styles.bodyText, { color: colors.muted, textAlign: "center" }]}>
                {storeBooks.length === 0
                  ? "New titles will appear here after the administrator publishes them."
                  : "Try another title, author or subject."}
              </Text>
              <TouchableOpacity
                onPress={loadStoreBooks}
                style={[styles.emptyUploadButton, { backgroundColor: colors.burgundy }]}
              >
                <Text style={styles.primaryButtonText}>Refresh catalogue</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.storeBookList}>
              {visibleBooks.map((book) => (
                <View
                  key={book.id}
                  style={[
                    styles.storeBookCard,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  {book.coverUrl ? (
                    <Image
                      source={{ uri: book.coverUrl }}
                      style={styles.storeBookCover}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={[styles.storeBookCover, styles.storeBookCoverFallback, { backgroundColor: colors.surfaceAlt }]}>
                      <Text style={[styles.storeBookCoverGlyph, { color: colors.gold }]}>✦</Text>
                      <Text style={[styles.storeBookCoverLabel, { color: colors.muted }]}>FIDES</Text>
                    </View>
                  )}
                  <View style={styles.storeBookDetails}>
                    <Text style={[styles.storeBookTitle, { color: colors.text }]}>{book.title}</Text>
                    <Text style={[styles.storeBookAuthor, { color: colors.muted }]}>by {book.author}</Text>
                    {!!book.store_categories?.name && (
                      <Text style={[styles.storeBookCategory, { color: colors.gold }]}>
                        {book.store_categories.name}
                      </Text>
                    )}
                    {!!book.language && (
                      <Text style={[styles.storeBookMeta, { color: colors.muted }]}>
                        Language: {book.language}
                      </Text>
                    )}
                    {!!book.description && (
                      <Text style={[styles.storeBookDescription, { color: colors.muted }]} numberOfLines={4}>
                        {book.description}
                      </Text>
                    )}
                    <Text style={[styles.storeBookPrice, { color: colors.burgundy }]}>
                      {Number(book.price_tzs || 0) === 0
                        ? "Free"
                        : "TSh " + Number(book.price_tzs).toLocaleString()}
                    </Text>
                    <Text style={[styles.storeBookAvailability, { color: colors.muted }]}>
                      Published · ABANTU FIDES
                    </Text>
                    <TouchableOpacity
                      activeOpacity={0.85}
                      disabled={!!orderingBookId}
                      onPress={() => createBookOrder(book)}
                      style={[styles.storeOrderButton, { backgroundColor: colors.burgundy, opacity: orderingBookId && orderingBookId !== book.id ? 0.55 : 1 }]}
                      accessibilityRole="button"
                      accessibilityLabel={"Order " + book.title}
                    >
                      {orderingBookId === book.id ? <ActivityIndicator color="#FFFFFF" size="small" /> : <Text style={styles.storeOrderButtonText}>Order this book</Text>}
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      );
    }

    return (
      <>
        <View style={[styles.searchCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionEyebrow, { color: colors.gold }]}>EXTERNAL BOOK COLLECTION</Text>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Discover books</Text>
          <Text style={[styles.bodyText, { color: colors.muted }]}>Search the Project Gutenberg catalogue and open book pages in the FIDES in-app reader. You will not be sent to another browser.</Text>
          <TextInput value={searchQuery} onChangeText={(value) => { setSearchQuery(value); setLoadError(""); }} onSubmitEditing={searchGutenberg} returnKeyType="search" placeholder="Search title, author or subject..." placeholderTextColor={colors.muted} selectionColor={colors.gold} style={[styles.searchInput, { color: colors.text, backgroundColor: colors.background, borderColor: colors.border }]} />
          <TouchableOpacity activeOpacity={0.85} onPress={searchGutenberg} style={[styles.primaryButton, { backgroundColor: colors.burgundy }]}><Text style={styles.primaryButtonText}>Search Project Gutenberg</Text></TouchableOpacity>
          <TouchableOpacity activeOpacity={0.8} onPress={() => openGutenberg("https://www.gutenberg.org/")} style={styles.textButton}><Text style={[styles.textButtonLabel, { color: colors.gold }]}>Browse catalogue inside FIDES</Text></TouchableOpacity>
          {!!loadError && !readerUrl && <Text style={styles.inlineError}>{loadError}</Text>}
        </View>
        <View style={[styles.sourceNotice, { backgroundColor: colors.surface, borderColor: colors.border, borderLeftColor: colors.gold }]}>
          <Text style={[styles.noticeTitle, { color: colors.text }]}>About this collection</Text>
          <Text style={[styles.bodyText, { color: colors.muted }]}>Project Gutenberg is an independent source. FIDES displays its catalogue and readable book pages inside the app; source attribution, copyright notices and country-specific rights still apply.</Text>
          <Text style={[styles.sourceName, { color: colors.gold }]}>Source: Project Gutenberg</Text>
        </View>
        <View style={styles.nextSection}>
          <Text style={[styles.sectionHeading, { color: colors.burgundy }]}>Inside FIDES</Text>
          {[
            ["▤", "Personal book collection", "Add and organise your own study documents."],
            ["✦", "Premium academic books", "Access authorised books after purchase."],
            ["✧", "FIDES document intelligence", "Study summaries, questions and page-referenced answers."],
          ].map(([icon, title, description]) => (
            <View key={title} style={[styles.featureRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.featureIcon, { color: colors.gold }]}>{icon}</Text>
              <View style={styles.featureCopy}><Text style={[styles.featureTitle, { color: colors.text }]}>{title}</Text><Text style={[styles.featureDescription, { color: colors.muted }]}>{description}</Text></View>
            </View>
          ))}
        </View>
      </>
    );
  }

  return (
    <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <View style={styles.intro}>
        <Text style={[styles.eyebrow, { color: colors.gold }]}>FAITH. KNOWLEDGE. WISDOM.</Text>
        <Text style={[styles.heading, { color: colors.burgundy }]}>FIDES Digital Library</Text>
        <Text style={[styles.description, { color: colors.muted }]}>A home for theological resources, biblical-language books and your academic documents.</Text>
      </View>
      <View style={[styles.tabBar, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
        {TABS.map((tab) => {
          const selected = activeTab === tab;
          return <TouchableOpacity key={tab} activeOpacity={0.85} onPress={() => setActiveTab(tab)} style={[styles.tab, selected && { backgroundColor: colors.burgundy }]}><Text style={[styles.tabText, { color: selected ? "#FFFFFF" : colors.muted }]}>{tab}</Text></TouchableOpacity>;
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
  storeSection: { gap: 14 },
  storeHero: { padding: 20, borderRadius: 16 },
  storeEyebrow: { color: "#E8D4A7", fontFamily: FONTS.body, fontSize: 9, fontWeight: "bold", letterSpacing: 1.5 },
  storeHeroTitle: { color: "#FFFFFF", fontFamily: FONTS.heading, fontSize: 22, fontWeight: "bold", marginTop: 12, lineHeight: 28 },
  storeHeroText: { color: "#F1E7DC", fontFamily: FONTS.body, fontSize: 12, lineHeight: 19, marginTop: 7 },
  storeHeroCount: { color: "#E8D4A7", fontFamily: FONTS.body, fontSize: 10, fontWeight: "bold", marginTop: 14 },
  storeHeadingRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  storeBookList: { gap: 12 },
  storeBookCard: { flexDirection: "row", borderWidth: 1, borderRadius: 13, padding: 11, gap: 12, overflow: "hidden" },
  storeBookCover: { width: 94, height: 132, borderRadius: 7, backgroundColor: "#E9E1D5" },
  storeBookCoverFallback: { alignItems: "center", justifyContent: "center", padding: 5 },
  storeBookCoverGlyph: { fontSize: 27 },
  storeBookCoverLabel: { fontFamily: FONTS.body, fontSize: 8, fontWeight: "bold", letterSpacing: 1, marginTop: 5 },
  storeBookDetails: { flex: 1, gap: 4 },
  storeBookTitle: { fontFamily: FONTS.body, fontSize: 13, fontWeight: "bold", lineHeight: 18 },
  storeBookAuthor: { fontFamily: FONTS.body, fontSize: 10 },
  storeBookCategory: { fontFamily: FONTS.body, fontSize: 9, fontWeight: "bold", marginTop: 2 },
  storeBookMeta: { fontFamily: FONTS.body, fontSize: 9 },
  storeBookDescription: { fontFamily: FONTS.body, fontSize: 10, lineHeight: 15, marginTop: 3 },
  storeBookPrice: { fontFamily: FONTS.body, fontSize: 13, fontWeight: "bold", marginTop: 5 },
  storeBookAvailability: { fontFamily: FONTS.body, fontSize: 8, marginTop: 1 },
  storeOrderButton: { minHeight: 39, borderRadius: 9, alignItems: "center", justifyContent: "center", paddingHorizontal: 12, marginTop: 9 },
  storeOrderButtonText: { color: "#FFFFFF", fontFamily: FONTS.body, fontSize: 11, fontWeight: "bold" },
  checkoutCard: { borderWidth: 1, borderRadius: 14, padding: 16, gap: 9 },
  checkoutLabel: { fontFamily: FONTS.body, fontSize: 10, fontWeight: "bold", letterSpacing: 0.4, marginTop: 3 },
  checkoutValue: { fontFamily: FONTS.body, fontSize: 13, fontWeight: "bold" },
  checkoutAmount: { fontFamily: FONTS.heading, fontSize: 25, fontWeight: "bold" },
  checkoutNumber: { fontFamily: FONTS.heading, fontSize: 22, fontWeight: "bold", letterSpacing: 0.6 },
  checkoutNotice: { fontFamily: FONTS.body, fontSize: 11, lineHeight: 17, marginTop: 5 },
  checkoutNetworkRow: { flexDirection: "row", flexWrap: "wrap", gap: 7, marginVertical: 5 },
  checkoutNetworkChip: { borderWidth: 1, borderRadius: 18, paddingHorizontal: 10, paddingVertical: 9 },
  checkoutHint: { fontFamily: FONTS.body, fontSize: 10, lineHeight: 16, marginTop: 4 },
  checkoutSuccessTitle: { fontFamily: FONTS.heading, fontSize: 17, fontWeight: "bold" },
  checkoutBackButton: { alignItems: "center", paddingVertical: 12 },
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
  librarySection: { gap: 15 },
  libraryHero: { padding: 20, borderRadius: 19, overflow: "hidden" },
  heroTopLine: { flexDirection: "row", alignItems: "center", gap: 10 },
  heroIcon: { width: 30, height: 30, borderRadius: 10, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center" },
  heroIconText: { color: "#E8D4A7", fontSize: 17 },
  heroEyebrow: { color: "#E8D4A7", fontSize: 9, fontWeight: "bold", letterSpacing: 1.6 },
  heroTitle: { color: "#FFFFFF", fontFamily: FONTS.heading, fontSize: 23, fontWeight: "bold", lineHeight: 29, marginTop: 17, maxWidth: 280 },
  heroDescription: { color: "#F1E7DC", fontFamily: FONTS.body, fontSize: 12, lineHeight: 19, marginTop: 7 },
  statsRow: { flexDirection: "row", alignItems: "center", marginTop: 22, paddingTop: 15, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.2)" },
  statBlock: { flex: 1 },
  statNumber: { color: "#FFFFFF", fontSize: 22, fontWeight: "bold" },
  statLabel: { color: "#E8D4A7", fontSize: 8, fontWeight: "bold", letterSpacing: 1, marginTop: 3 },
  statDivider: { width: 1, height: 30, backgroundColor: "rgba(255,255,255,0.2)", marginHorizontal: 12 },
  uploadCard: { borderWidth: 1, borderRadius: 15, padding: 14, flexDirection: "row", alignItems: "center" },
  uploadIcon: { width: 44, height: 44, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  uploadIconText: { fontSize: 29, lineHeight: 32 },
  uploadCopy: { flex: 1, marginLeft: 12 },
  uploadTitle: { fontFamily: FONTS.body, fontSize: 13, fontWeight: "bold" },
  uploadDescription: { fontFamily: FONTS.body, fontSize: 10, lineHeight: 15, marginTop: 4 },
  uploadArrow: { fontSize: 27, paddingHorizontal: 5 },
  feedbackBox: { padding: 12, borderRadius: 10 },
  feedbackText: { fontFamily: FONTS.body, fontSize: 12, lineHeight: 18 },
  errorBox: { backgroundColor: "#FCE9E8", borderRadius: 10, padding: 12 },
  errorBoxText: { color: "#A52F35", fontFamily: FONTS.body, fontSize: 12, lineHeight: 18 },
  errorAction: { color: "#8B2830", fontFamily: FONTS.body, fontWeight: "bold", marginTop: 8 },
  collectionHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 4 },
  collectionTitle: { fontFamily: FONTS.heading, fontSize: 19, fontWeight: "bold" },
  collectionSubtitle: { fontFamily: FONTS.body, fontSize: 11, marginTop: 4 },
  refreshButton: { width: 35, height: 35, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  refreshText: { fontSize: 24, lineHeight: 28 },
  librarySearch: { minHeight: 46, borderWidth: 1, borderRadius: 11, paddingHorizontal: 13, fontFamily: FONTS.body, fontSize: 12 },
  filterRow: { flexDirection: "row", gap: 8 },
  filterChip: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 15, paddingVertical: 8 },
  filterText: { fontFamily: FONTS.body, fontSize: 11, fontWeight: "bold" },
  libraryLoading: { alignItems: "center", padding: 30 },
  emptyLibrary: { borderWidth: 1, borderRadius: 15, alignItems: "center", padding: 23 },
  emptyLibraryIcon: { width: 58, height: 58, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  emptyLibraryGlyph: { fontSize: 29 },
  emptyLibraryTitle: { fontFamily: FONTS.heading, fontSize: 17, fontWeight: "bold", marginTop: 13 },
  emptyUploadButton: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: 10, marginTop: 17 },
  documentList: { gap: 11 },
  documentCard: { borderWidth: 1, borderRadius: 14, overflow: "hidden" },
  documentMain: { flexDirection: "row", alignItems: "center", padding: 12 },
  fileCover: { width: 55, height: 69, borderRadius: 8, alignItems: "center", justifyContent: "center", padding: 4 },
  fileCoverType: { fontSize: 8, fontWeight: "bold", letterSpacing: 0.6 },
  fileCoverGlyph: { fontSize: 25, marginTop: 3 },
  documentInfo: { flex: 1, marginLeft: 12, marginRight: 7 },
  documentTitle: { fontFamily: FONTS.body, fontSize: 12, fontWeight: "bold", lineHeight: 17 },
  documentMeta: { fontFamily: FONTS.body, fontSize: 9, letterSpacing: 0.7, marginTop: 6 },
  documentDate: { fontFamily: FONTS.body, fontSize: 9, marginTop: 4 },
  openArrow: { fontSize: 26, paddingHorizontal: 5 },
  documentActions: { flexDirection: "row", justifyContent: "space-between", borderTopWidth: 1, paddingHorizontal: 14, paddingVertical: 10 },
  documentActionText: { fontFamily: FONTS.body, fontSize: 10, fontWeight: "bold" },
  deleteActionText: { color: "#B3484B", fontFamily: FONTS.body, fontSize: 10, fontWeight: "bold" },
  privateNote: { fontFamily: FONTS.body, fontSize: 10, lineHeight: 16, textAlign: "center", marginTop: 2 },
});
