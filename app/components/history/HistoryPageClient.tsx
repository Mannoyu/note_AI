"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Navbar from "@/app/components/Navbar";
import SettingsModal from "@/app/components/SettingsModal";
import NoteList from "@/app/components/history/NoteList";
import SearchBar from "@/app/components/history/SearchBar";
import NoteDetailDrawer from "@/app/components/history/NoteDetailDrawer";
import ConfirmDialog from "@/app/components/shared/ConfirmDialog";
import useSettingsDialog from "@/app/components/shared/useSettingsDialog";
import { deleteNote, getAllNotes } from "@/app/lib/db";
import { Note } from "@/app/lib/types";
import {
  buildHistoryActiveFilterSummary,
  buildHistorySearchParams,
  filterAndSortHistoryNotes,
  getVisibleNoAiNoteIds,
  HistoryAiFilter,
  HistorySort,
  HistoryTimeFilter,
} from "./historyFilters";

interface HistoryPageClientProps {
  initialSearch: string;
  initialAiFilter: HistoryAiFilter;
  initialTimeFilter: HistoryTimeFilter;
  initialSort: HistorySort;
}

export default function HistoryPageClient({
  initialSearch,
  initialAiFilter,
  initialTimeFilter,
  initialSort,
}: HistoryPageClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [filterNow] = useState(() => Date.now());
  const [search, setSearch] = useState(initialSearch);
  const [aiFilter, setAiFilter] = useState<HistoryAiFilter>(initialAiFilter);
  const [timeFilter, setTimeFilter] = useState<HistoryTimeFilter>(initialTimeFilter);
  const [sort, setSort] = useState<HistorySort>(initialSort);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedNoteIds, setSelectedNoteIds] = useState<Set<string>>(new Set());
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Note | null>(null);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]);
  const { settings, settingsOpen, openSettings, closeSettings, saveSettings } = useSettingsDialog();

  const filterState = useMemo(
    () => ({
      search,
      aiFilter,
      timeFilter,
      sort,
    }),
    [aiFilter, search, sort, timeFilter]
  );

  useEffect(() => {
    getAllNotes().then((list) => setNotes(list));
  }, []);

  useEffect(() => {
    const params = buildHistorySearchParams(filterState);
    const nextUrl = params.size > 0 ? `${pathname}?${params.toString()}` : pathname;

    if (typeof window !== "undefined") {
      const currentUrl = `${window.location.pathname}${window.location.search}`;

      if (currentUrl === nextUrl) {
        return;
      }
    }

    router.replace(nextUrl, { scroll: false });
  }, [filterState, pathname, router]);

  const filtered = useMemo(() => filterAndSortHistoryNotes(notes, filterState, filterNow), [filterNow, filterState, notes]);
  const hasActiveFilters =
    Boolean(search.trim()) || aiFilter !== "all" || timeFilter !== "all" || sort !== "updated-desc";
  const activeFilterSummary = useMemo(() => buildHistoryActiveFilterSummary(filterState), [filterState]);
  const selectableNoteIds = useMemo(() => filtered.map((note) => note.id), [filtered]);
  const visibleSelectedIds = useMemo(() => {
    const visibleIdSet = new Set(selectableNoteIds);
    return new Set(Array.from(selectedNoteIds).filter((id) => visibleIdSet.has(id)));
  }, [selectableNoteIds, selectedNoteIds]);
  const selectedCount = visibleSelectedIds.size;

  async function handleDelete(note: Note) {
    await deleteNote(note.id);
    setNotes((prev) => prev.filter((item) => item.id !== note.id));
    setDeleteTarget(null);
    setSelectedNote(null);
  }

  async function handleBulkDelete() {
    const idsToDelete = Array.from(visibleSelectedIds);
    const idsToDeleteSet = new Set(idsToDelete);

    await Promise.all(idsToDelete.map((id) => deleteNote(id)));
    setNotes((prev) => prev.filter((item) => !idsToDeleteSet.has(item.id)));
    setSelectedNoteIds(new Set());
    setBulkDeleteOpen(false);
    setSelectionMode(false);
    setSelectedNote(null);
  }

  function handleEditFromHistory(note: Note) {
    const params = new URLSearchParams({ noteId: note.id });
    router.push(`/?${params.toString()}`);
  }

  function handleResetFilters() {
    setSearch("");
    setAiFilter("all");
    setTimeFilter("all");
    setSort("updated-desc");
  }

  function handleToggleSelectionMode() {
    setSelectionMode((prev) => {
      const next = !prev;

      if (next) {
        setSelectedNote(null);
      } else {
        setSelectedNoteIds(new Set());
      }

      return next;
    });
  }

  function handleSelectVisible() {
    setSelectedNoteIds(new Set(selectableNoteIds));
  }

  function handleSelectNoAiVisible() {
    setSelectedNoteIds(new Set(getVisibleNoAiNoteIds(filtered)));
  }

  function handleClearSelection() {
    setSelectedNoteIds(new Set());
  }

  function handleNoteAction(note: Note) {
    if (!selectionMode) {
      setSelectedNote(note);
      return;
    }

    setSelectedNoteIds((prev) => {
      const next = new Set(prev);

      if (next.has(note.id)) {
        next.delete(note.id);
      } else {
        next.add(note.id);
      }

      return next;
    });
  }

  return (
    <>
      <Navbar onOpenSettings={openSettings} />
      {settingsOpen && <SettingsModal settings={settings} onClose={closeSettings} onSave={saveSettings} />}

      <div className="mx-auto max-w-[800px] p-6">
        <h1 className="mb-6 font-display text-lg font-bold uppercase tracking-wider text-text-primary">HISTORY</h1>

        <div className="mb-6">
          <SearchBar
            value={search}
            onChange={setSearch}
            aiFilter={aiFilter}
            onAiFilterChange={setAiFilter}
            timeFilter={timeFilter}
            onTimeFilterChange={setTimeFilter}
            sort={sort}
            onSortChange={setSort}
            totalCount={notes.length}
            filteredCount={filtered.length}
            activeFilterSummary={activeFilterSummary}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={handleResetFilters}
            selectionMode={selectionMode}
            selectedCount={selectedCount}
            selectableCount={filtered.length}
            onToggleSelectionMode={handleToggleSelectionMode}
            onSelectVisible={handleSelectVisible}
            onSelectNoAiVisible={handleSelectNoAiVisible}
            onClearSelection={handleClearSelection}
            onDeleteSelected={() => setBulkDeleteOpen(true)}
          />
        </div>

        <NoteList
          notes={filtered}
          onSelect={handleNoteAction}
          emptyTitle={notes.length === 0 ? "NO NOTES YET" : hasActiveFilters ? "NO MATCHING NOTES" : "NO NOTES YET"}
          emptyDescription={
            notes.length === 0
              ? "Saved notes will appear here. Go back to the editor to create one."
              : hasActiveFilters
                ? "Try clearing search text or relaxing the AI, time, or sort filters."
                : "Saved notes will appear here. Go back to the editor to create one."
          }
          selectionMode={selectionMode}
          selectedIds={visibleSelectedIds}
        />

        {selectedNote && !selectionMode && (
          <NoteDetailDrawer
            note={selectedNote}
            onClose={() => setSelectedNote(null)}
            onEdit={() => handleEditFromHistory(selectedNote)}
            onDelete={() => setDeleteTarget(selectedNote)}
          />
        )}

        <ConfirmDialog
          open={!!deleteTarget}
          title="DELETE NOTE"
          message="This action cannot be undone. Delete this note permanently?"
          onConfirm={() => handleDelete(deleteTarget!)}
          onCancel={() => setDeleteTarget(null)}
        />
        <ConfirmDialog
          open={bulkDeleteOpen}
          title="DELETE SELECTED NOTES"
          message={`Delete ${selectedCount} selected note${selectedCount === 1 ? "" : "s"} permanently? This action cannot be undone.`}
          onConfirm={handleBulkDelete}
          onCancel={() => setBulkDeleteOpen(false)}
        />
      </div>
    </>
  );
}
