"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { getNote, saveNote } from "@/app/lib/db";
import { AIMode, ImageItem, Note, QuizItem, Settings } from "@/app/lib/types";

type LastAction = "summarize" | "quiz" | null;
type EditorStatusTone = "muted" | "success" | "warning";

interface EditorStatus {
  message: string;
  tone: EditorStatusTone;
}

interface WorkspaceMeta {
  label: string;
  title: string;
  detail: string;
}

interface UseNoteWorkspaceOptions {
  initialNoteId?: string;
}

interface DocumentSnapshot {
  content: string;
  images: ImageItem[];
  summary: string;
  supplement: string;
  quiz: QuizItem[];
}

const EMPTY_SNAPSHOT: DocumentSnapshot = {
  content: "",
  images: [],
  summary: "",
  supplement: "",
  quiz: [],
};

export default function useNoteWorkspace(settings: Settings, options: UseNoteWorkspaceOptions = {}) {
  const { initialNoteId } = options;
  const [content, setContent] = useState(EMPTY_SNAPSHOT.content);
  const [images, setImages] = useState<ImageItem[]>(EMPTY_SNAPSHOT.images);
  const [mode, setMode] = useState<AIMode>("idle");
  const [summary, setSummary] = useState(EMPTY_SNAPSHOT.summary);
  const [supplement, setSupplement] = useState(EMPTY_SNAPSHOT.supplement);
  const [quiz, setQuiz] = useState<QuizItem[]>(EMPTY_SNAPSHOT.quiz);
  const [error, setError] = useState("");
  const [ocrBusy, setOcrBusy] = useState<Set<string>>(new Set());
  const [lastAction, setLastAction] = useState<LastAction>(null);
  const [analysisFingerprint, setAnalysisFingerprint] = useState<string | null>(null);
  const [savedFingerprint, setSavedFingerprint] = useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(initialNoteId ?? null);
  const [createdAt, setCreatedAt] = useState<number | null>(null);
  const loadedNoteIdRef = useRef<string | null>(null);

  const contentFingerprint = useMemo(
    () => createContentFingerprint(content, images),
    [content, images]
  );

  const documentFingerprint = useMemo(
    () => createDocumentFingerprint({ content, images, summary, supplement, quiz }),
    [content, images, summary, supplement, quiz]
  );

  const hasStaleResults = Boolean(analysisFingerprint && analysisFingerprint !== contentFingerprint);
  const hasAnyContent = Boolean(content.trim() || images.length || summary || supplement || quiz.length);
  const hasUnsavedChanges = hasAnyContent && savedFingerprint !== documentFingerprint;
  const canStartFresh = hasAnyContent || Boolean(activeNoteId);
  const workspaceMeta = useMemo<WorkspaceMeta>(() => {
    const derivedTitle = extractNoteTitle(content);

    if (activeNoteId) {
      return {
        label: "Editing saved note",
        title: derivedTitle || "Untitled",
        detail: lastSavedAt ? `Last saved ${formatDateTime(lastSavedAt)}` : "Saved note workspace",
      };
    }

    if (hasAnyContent) {
      return {
        label: "Draft note",
        title: derivedTitle || "Untitled draft",
        detail: "This workspace has not been saved yet.",
      };
    }

    return {
      label: "New note",
      title: "Blank workspace",
      detail: "Start typing or add an image to begin.",
    };
  }, [activeNoteId, content, hasAnyContent, lastSavedAt]);

  function resetWorkspaceState() {
    setContent(EMPTY_SNAPSHOT.content);
    setImages(EMPTY_SNAPSHOT.images);
    setSummary(EMPTY_SNAPSHOT.summary);
    setSupplement(EMPTY_SNAPSHOT.supplement);
    setQuiz(EMPTY_SNAPSHOT.quiz);
    setMode("idle");
    setError("");
    setOcrBusy(new Set());
    setLastAction(null);
    setAnalysisFingerprint(null);
    setSavedFingerprint(null);
    setLastSavedAt(null);
    setActiveNoteId(null);
    setCreatedAt(null);
  }

  function applyWorkspaceSnapshot(note: Note) {
    const nextSnapshot: DocumentSnapshot = {
      content: note.content,
      images: note.images,
      summary: note.summary,
      supplement: note.supplement,
      quiz: note.quiz,
    };

    setContent(nextSnapshot.content);
    setImages(nextSnapshot.images);
    setSummary(nextSnapshot.summary);
    setSupplement(nextSnapshot.supplement);
    setQuiz(nextSnapshot.quiz);
    setMode("idle");
    setError("");
    setOcrBusy(new Set());
    setLastAction(null);
    setAnalysisFingerprint(
      note.summary || note.supplement || note.quiz.length > 0
        ? createContentFingerprint(note.content, note.images)
        : null
    );
    setSavedFingerprint(createDocumentFingerprint(nextSnapshot));
    setLastSavedAt(note.updatedAt);
    setActiveNoteId(note.id);
    setCreatedAt(note.createdAt);
  }

  const editorStatus = useMemo<EditorStatus>(() => {
    if (mode === "saving") {
      return { message: "Saving note snapshot...", tone: "muted" };
    }

    if (ocrBusy.size > 0) {
      return {
        message: `OCR running on ${ocrBusy.size} image${ocrBusy.size > 1 ? "s" : ""}...`,
        tone: "muted",
      };
    }

    if (hasUnsavedChanges) {
      return {
        message: lastSavedAt ? `Unsaved changes since ${formatTime(lastSavedAt)}` : "Unsaved note changes",
        tone: "warning",
      };
    }

    if (lastSavedAt) {
      return {
        message: `Saved locally at ${formatTime(lastSavedAt)}`,
        tone: "success",
      };
    }

    return {
      message: "Ready for a new note",
      tone: "muted",
    };
  }, [hasUnsavedChanges, lastSavedAt, mode, ocrBusy.size]);

  useEffect(() => {
    if (!initialNoteId) {
      loadedNoteIdRef.current = null;
      return;
    }

    if (initialNoteId === loadedNoteIdRef.current) {
      return;
    }

    let cancelled = false;

    setError("");

    void getNote(initialNoteId)
      .then((note) => {
        if (cancelled) {
          return;
        }

        if (!note) {
          resetWorkspaceState();
          loadedNoteIdRef.current = initialNoteId;
          setError("That note could not be loaded.");
          return;
        }

        applyWorkspaceSnapshot(note);
        loadedNoteIdRef.current = note.id;
      })
      .catch(() => {
        if (!cancelled) {
          resetWorkspaceState();
          loadedNoteIdRef.current = initialNoteId;
          setError("Failed to load the selected note.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [initialNoteId]);

  async function handleAddImage(img: ImageItem) {
    setImages((prev) => [...prev, img]);
    setOcrBusy((prev) => new Set(prev).add(img.id));
    setError("");

    try {
      const res = await fetch("/api/ocr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: img.dataUrl,
          ocrProvider: settings.ocrProvider === "tencent" ? "baidu" : settings.ocrProvider,
          ocrApiKey: settings.ocrApiKey,
          ocrSecretKey: settings.ocrSecretKey,
        }),
      });
      const data = await res.json();

      setImages((prev) =>
        prev.map((item) =>
          item.id === img.id
            ? { ...item, ocrText: data.text || (res.ok ? "" : `OCR failed: ${data.error}`) }
            : item
        )
      );
    } catch {
      setImages((prev) =>
        prev.map((item) => (item.id === img.id ? { ...item, ocrText: "OCR request failed" } : item))
      );
    } finally {
      setOcrBusy((prev) => {
        const next = new Set(prev);
        next.delete(img.id);
        return next;
      });
    }
  }

  async function handleSummarize() {
    if (ocrBusy.size > 0) {
      setError("Wait for OCR to finish before generating an AI summary.");
      return;
    }

    if (!content.trim() && images.length === 0) {
      setError("Please enter note content or upload an image first.");
      return;
    }

    setError("");
    setMode("summarizing");
    setLastAction("summarize");

    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content,
          images,
          deepseekApiKey: settings.deepseekApiKey,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Request failed");
      }

      setSummary(data.summary);
      setSupplement(data.supplement);
      setAnalysisFingerprint(contentFingerprint);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "AI summary failed");
    } finally {
      setMode("idle");
    }
  }

  async function handleQuiz() {
    if (ocrBusy.size > 0) {
      setError("Wait for OCR to finish before generating a quiz.");
      return;
    }

    if (!content.trim() && images.length === 0) {
      setError("Please enter note content or upload an image first.");
      return;
    }

    setError("");
    setMode("quiz");
    setLastAction("quiz");

    try {
      const res = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content,
          summary,
          deepseekApiKey: settings.deepseekApiKey,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Request failed");
      }

      setQuiz(data.quiz);
      setAnalysisFingerprint(contentFingerprint);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "AI quiz generation failed");
    } finally {
      setMode("idle");
    }
  }

  async function handleSave() {
    if (ocrBusy.size > 0) {
      setError("Wait for OCR to finish before saving this note.");
      return;
    }

    if (!content.trim() && images.length === 0) {
      setError("There is nothing to save.");
      return;
    }

    setError("");
    setMode("saving");

    try {
      const title = content.trim().split("\n")[0].replace(/^#+\s*/, "").slice(0, 80) || "Untitled";
      const now = Date.now();
      const noteId = activeNoteId ?? crypto.randomUUID();
      const noteCreatedAt = createdAt ?? now;
      const snapshotFingerprint = documentFingerprint;

      await saveNote({
        id: noteId,
        title,
        content,
        images,
        summary,
        supplement,
        quiz,
        createdAt: noteCreatedAt,
        updatedAt: now,
      });
      setActiveNoteId(noteId);
      setCreatedAt(noteCreatedAt);
      loadedNoteIdRef.current = noteId;
      setSavedFingerprint(snapshotFingerprint);
      setLastSavedAt(now);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setMode("idle");
    }
  }

  function handleContentChange(nextContent: string) {
    setContent(nextContent);
    setError("");
  }

  function handleRemoveImage(id: string) {
    setImages((prev) => prev.filter((item) => item.id !== id));
    setError("");
  }

  function handleStartFresh() {
    resetWorkspaceState();
  }

  return {
    activeNoteId,
    content,
    images,
    mode,
    summary,
    supplement,
    quiz,
    error,
    ocrBusy,
    editorStatus,
    workspaceMeta,
    hasStaleResults,
    hasUnsavedChanges,
    canStartFresh,
    onRetry: lastAction === "summarize" ? handleSummarize : lastAction === "quiz" ? handleQuiz : undefined,
    handleContentChange,
    handleAddImage,
    handleRemoveImage,
    handleSummarize,
    handleQuiz,
    handleSave,
    handleStartFresh,
  };
}

function createContentFingerprint(content: string, images: ImageItem[]) {
  return JSON.stringify({
    content,
    images: images.map((image) => ({
      id: image.id,
      name: image.name,
      ocrText: image.ocrText,
    })),
  });
}

function createDocumentFingerprint(snapshot: DocumentSnapshot) {
  return JSON.stringify({
    content: snapshot.content,
    images: snapshot.images.map((image) => ({
      id: image.id,
      name: image.name,
      ocrText: image.ocrText,
    })),
    summary: snapshot.summary,
    supplement: snapshot.supplement,
    quiz: snapshot.quiz,
  });
}

function formatTime(timestamp: number) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(timestamp);
}

function formatDateTime(timestamp: number) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(timestamp);
}

function extractNoteTitle(content: string) {
  const firstLine = content
    .split("\n")
    .map((line) => line.trim())
    .find(Boolean);

  if (!firstLine) {
    return "";
  }

  return firstLine.replace(/^#+\s*/, "").slice(0, 80);
}
