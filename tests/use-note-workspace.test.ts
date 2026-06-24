// @vitest-environment jsdom

import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import useNoteWorkspace from "@/app/components/shared/useNoteWorkspace";
import { getNote, saveNote } from "@/app/lib/db";
import { Note, Settings } from "@/app/lib/types";

vi.mock("@/app/lib/db", () => ({
  getNote: vi.fn(),
  saveNote: vi.fn(),
}));

const TEST_SETTINGS: Settings = {
  deepseekApiKey: "deepseek-key",
  ocrProvider: "baidu",
  ocrApiKey: "ocr-key",
  ocrSecretKey: "ocr-secret",
  theme: "dark",
};

const SAVED_NOTE: Note = {
  id: "note-123",
  title: "Saved title",
  content: "# Saved title\nSaved body",
  images: [
    {
      id: "img-saved",
      name: "saved.png",
      ocrText: "Saved OCR text",
      dataUrl: "data:image/png;base64,saved",
    },
  ],
  summary: "Saved summary",
  supplement: "Saved supplement",
  quiz: [
    {
      id: "quiz-1",
      type: "qa",
      question: "What was saved?",
      answer: "The note",
    },
  ],
  createdAt: 1700000000000,
  updatedAt: 1700003600000,
};

describe("useNoteWorkspace", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
    vi.mocked(getNote).mockReset();
    vi.mocked(saveNote).mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("starts with an empty workspace state", () => {
    const { result } = renderHook(() => useNoteWorkspace(TEST_SETTINGS));

    expect(result.current.content).toBe("");
    expect(result.current.images).toEqual([]);
    expect(result.current.mode).toBe("idle");
    expect(result.current.editorStatus).toEqual({
      message: "Ready for a new note",
      tone: "muted",
    });
    expect(result.current.workspaceMeta).toEqual({
      label: "New note",
      title: "Blank workspace",
      detail: "Start typing or add an image to begin.",
    });
    expect(result.current.hasStaleResults).toBe(false);
    expect(result.current.onRetry).toBeUndefined();
  });

  it("updates OCR text after adding an image", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ text: "Recognized OCR text" }),
      })
    );

    const { result } = renderHook(() => useNoteWorkspace(TEST_SETTINGS));

    await act(async () => {
      await result.current.handleAddImage({
        id: "img-1",
        name: "slide.png",
        ocrText: "",
        dataUrl: "data:image/png;base64,abc123",
      });
    });

    expect(result.current.images).toHaveLength(1);
    expect(result.current.images[0]?.ocrText).toBe("Recognized OCR text");
    expect(result.current.ocrBusy.size).toBe(0);
  });

  it("marks AI results stale after content changes", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ summary: "Summary A", supplement: "Supplement A" }),
      })
    );

    const { result } = renderHook(() => useNoteWorkspace(TEST_SETTINGS));

    act(() => {
      result.current.handleContentChange("Original note");
    });

    await act(async () => {
      await result.current.handleSummarize();
    });

    expect(result.current.summary).toBe("Summary A");
    expect(result.current.hasStaleResults).toBe(false);
    expect(result.current.onRetry).toBeDefined();

    act(() => {
      result.current.handleContentChange("Original note with changes");
    });

    expect(result.current.hasStaleResults).toBe(true);
  });

  it("saves a note and updates local save status", async () => {
    vi.mocked(saveNote).mockResolvedValue(undefined);

    const { result } = renderHook(() => useNoteWorkspace(TEST_SETTINGS));

    act(() => {
      result.current.handleContentChange("# Title");
    });

    await act(async () => {
      await result.current.handleSave();
    });

    expect(saveNote).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(result.current.editorStatus.tone).toBe("success");
    });
    expect(result.current.editorStatus.message).toMatch(/^Saved locally at /);
  });

  it("blocks summarize while OCR is still running", async () => {
    let resolveFetch: ((value: unknown) => void) | undefined;

    vi.stubGlobal(
      "fetch",
      vi.fn(
        () =>
          new Promise((resolve) => {
            resolveFetch = resolve;
          })
      )
    );

    const { result } = renderHook(() => useNoteWorkspace(TEST_SETTINGS));

    act(() => {
      void result.current.handleAddImage({
        id: "img-2",
        name: "scan.jpg",
        ocrText: "",
        dataUrl: "data:image/jpeg;base64,pending",
      });
    });

    await waitFor(() => {
      expect(result.current.ocrBusy.size).toBe(1);
    });

    await act(async () => {
      await result.current.handleSummarize();
    });

    expect(result.current.error).toBe("Wait for OCR to finish before generating an AI summary.");

    resolveFetch?.({
      ok: true,
      json: async () => ({ text: "Recovered OCR text" }),
    });

    await waitFor(() => {
      expect(result.current.ocrBusy.size).toBe(0);
    });
  });

  it("hydrates the workspace from IndexedDB when a note id is provided", async () => {
    vi.mocked(getNote).mockResolvedValue(SAVED_NOTE);

    const { result } = renderHook(() => useNoteWorkspace(TEST_SETTINGS, { initialNoteId: SAVED_NOTE.id }));

    await waitFor(() => {
      expect(result.current.content).toBe(SAVED_NOTE.content);
    });

    expect(getNote).toHaveBeenCalledWith(SAVED_NOTE.id);
    expect(result.current.images).toEqual(SAVED_NOTE.images);
    expect(result.current.summary).toBe(SAVED_NOTE.summary);
    expect(result.current.supplement).toBe(SAVED_NOTE.supplement);
    expect(result.current.quiz).toEqual(SAVED_NOTE.quiz);
    expect(result.current.activeNoteId).toBe(SAVED_NOTE.id);
    expect(result.current.hasStaleResults).toBe(false);
    expect(result.current.error).toBe("");
    expect(result.current.onRetry).toBeUndefined();
    expect(result.current.editorStatus.tone).toBe("success");
    expect(result.current.workspaceMeta.label).toBe("Editing saved note");
    expect(result.current.workspaceMeta.title).toBe("Saved title");
  });

  it("saves changes back to the loaded note instead of creating a duplicate", async () => {
    vi.mocked(getNote).mockResolvedValue(SAVED_NOTE);
    vi.mocked(saveNote).mockResolvedValue(undefined);

    const { result } = renderHook(() => useNoteWorkspace(TEST_SETTINGS, { initialNoteId: SAVED_NOTE.id }));

    await waitFor(() => {
      expect(result.current.activeNoteId).toBe(SAVED_NOTE.id);
    });

    act(() => {
      result.current.handleContentChange(`${SAVED_NOTE.content}\nUpdated line`);
    });

    await act(async () => {
      await result.current.handleSave();
    });

    expect(saveNote).toHaveBeenCalledWith(
      expect.objectContaining({
        id: SAVED_NOTE.id,
        createdAt: SAVED_NOTE.createdAt,
        content: `${SAVED_NOTE.content}\nUpdated line`,
      })
    );
  });

  it("resets the workspace to a blank note", async () => {
    vi.mocked(getNote).mockResolvedValue(SAVED_NOTE);

    const { result } = renderHook(() => useNoteWorkspace(TEST_SETTINGS, { initialNoteId: SAVED_NOTE.id }));

    await waitFor(() => {
      expect(result.current.activeNoteId).toBe(SAVED_NOTE.id);
    });

    act(() => {
      result.current.handleStartFresh();
    });

    expect(result.current.activeNoteId).toBeNull();
    expect(result.current.content).toBe("");
    expect(result.current.images).toEqual([]);
    expect(result.current.summary).toBe("");
    expect(result.current.supplement).toBe("");
    expect(result.current.quiz).toEqual([]);
    expect(result.current.error).toBe("");
    expect(result.current.ocrBusy.size).toBe(0);
    expect(result.current.hasStaleResults).toBe(false);
    expect(result.current.onRetry).toBeUndefined();
    expect(result.current.editorStatus).toEqual({
      message: "Ready for a new note",
      tone: "muted",
    });
    expect(result.current.workspaceMeta).toEqual({
      label: "New note",
      title: "Blank workspace",
      detail: "Start typing or add an image to begin.",
    });
  });
});
