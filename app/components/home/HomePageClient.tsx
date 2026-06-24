"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Navbar from "../Navbar";
import SettingsModal from "../SettingsModal";
import NotePanel from "../editor/NotePanel";
import ResultPanel from "../result/ResultPanel";
import ConfirmDialog from "../shared/ConfirmDialog";
import useSettingsDialog from "../shared/useSettingsDialog";
import useNoteWorkspace from "../shared/useNoteWorkspace";

interface HomePageClientProps {
  initialNoteId?: string;
}

export default function HomePageClient({ initialNoteId }: HomePageClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const { settings, settingsOpen, openSettings, closeSettings, saveSettings } = useSettingsDialog();
  const {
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
    onRetry,
    handleContentChange,
    handleAddImage,
    handleRemoveImage,
    handleSummarize,
    handleQuiz,
    handleSave,
    handleStartFresh,
  } = useNoteWorkspace(settings, { initialNoteId });

  useEffect(() => {
    const params = new URLSearchParams();

    if (activeNoteId) {
      params.set("noteId", activeNoteId);
    }

    const nextUrl = params.size > 0 ? `${pathname}?${params.toString()}` : pathname;
    router.replace(nextUrl, { scroll: false });
  }, [activeNoteId, pathname, router]);

  const resetMessage = useMemo(() => {
    if (hasUnsavedChanges) {
      return "Start a new blank note? Unsaved changes in the current workspace will be lost.";
    }

    return "Start a new blank note? This will clear the current workspace snapshot from the editor.";
  }, [hasUnsavedChanges]);

  function openResetDialog() {
    if (!canStartFresh) {
      return;
    }

    setResetDialogOpen(true);
  }

  function confirmStartFresh() {
    handleStartFresh();
    setResetDialogOpen(false);
  }

  return (
    <>
      <Navbar onOpenSettings={openSettings} />
      {settingsOpen && <SettingsModal settings={settings} onClose={closeSettings} onSave={saveSettings} />}

      <div className="mx-auto flex h-[calc(100vh-52px)] max-w-[1480px] flex-col md:flex-row">
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto border-b-2 border-border p-6 md:border-r-2 md:border-b-0">
          <NotePanel
            content={content}
            onContentChange={handleContentChange}
            images={images}
            onAddImage={handleAddImage}
            onRemoveImage={handleRemoveImage}
            mode={mode}
            onSummarize={handleSummarize}
            onQuiz={handleQuiz}
            onSave={handleSave}
            onStartFresh={openResetDialog}
            canStartFresh={canStartFresh}
            ocrBusy={ocrBusy}
            workspaceLabel={workspaceMeta.label}
            workspaceTitle={workspaceMeta.title}
            workspaceDetail={workspaceMeta.detail}
            statusMessage={editorStatus.message}
            statusTone={editorStatus.tone}
          />
        </div>

        <div className="flex-1 overflow-y-auto bg-root p-6">
          <ResultPanel
            mode={mode}
            summary={summary}
            supplement={supplement}
            quiz={quiz}
            error={error}
            isStale={hasStaleResults}
            onRetry={onRetry}
          />
        </div>
      </div>

      <ConfirmDialog
        open={resetDialogOpen}
        title="START NEW NOTE"
        message={resetMessage}
        onConfirm={confirmStartFresh}
        onCancel={() => setResetDialogOpen(false)}
      />
    </>
  );
}
