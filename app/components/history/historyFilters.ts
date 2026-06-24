import { Note } from "@/app/lib/types";

export type HistoryAiFilter = "all" | "any-ai" | "no-ai" | "summary" | "supplement" | "quiz";
export type HistoryTimeFilter = "all" | "7d" | "30d";
export type HistorySort = "updated-desc" | "updated-asc" | "title-asc";

export interface HistoryFilterState {
  search: string;
  aiFilter: HistoryAiFilter;
  timeFilter: HistoryTimeFilter;
  sort: HistorySort;
}

const AI_FILTER_VALUES: HistoryAiFilter[] = ["all", "any-ai", "no-ai", "summary", "supplement", "quiz"];
const TIME_FILTER_VALUES: HistoryTimeFilter[] = ["all", "7d", "30d"];
const SORT_VALUES: HistorySort[] = ["updated-desc", "updated-asc", "title-asc"];

export function parseHistoryAiFilter(value: string | string[] | undefined): HistoryAiFilter {
  const normalized = Array.isArray(value) ? value[0] : value;

  if (normalized === "with-ai") {
    return "any-ai";
  }

  if (normalized === "without-ai") {
    return "no-ai";
  }

  return normalized && AI_FILTER_VALUES.includes(normalized as HistoryAiFilter)
    ? (normalized as HistoryAiFilter)
    : "all";
}

export function parseHistoryTimeFilter(value: string | string[] | undefined): HistoryTimeFilter {
  const normalized = Array.isArray(value) ? value[0] : value;
  return normalized && TIME_FILTER_VALUES.includes(normalized as HistoryTimeFilter)
    ? (normalized as HistoryTimeFilter)
    : "all";
}

export function parseHistorySort(value: string | string[] | undefined): HistorySort {
  const normalized = Array.isArray(value) ? value[0] : value;
  return normalized && SORT_VALUES.includes(normalized as HistorySort)
    ? (normalized as HistorySort)
    : "updated-desc";
}

export function parseHistorySearch(value: string | string[] | undefined) {
  const normalized = Array.isArray(value) ? value[0] : value;
  return normalized?.trim() ?? "";
}

export function getHistoryAiFilterLabel(value: HistoryAiFilter) {
  switch (value) {
    case "any-ai":
      return "Any AI";
    case "no-ai":
      return "No AI";
    case "summary":
      return "Summary";
    case "supplement":
      return "Supplement";
    case "quiz":
      return "Quiz";
    default:
      return "All notes";
  }
}

export function getHistoryTimeFilterLabel(value: HistoryTimeFilter) {
  switch (value) {
    case "7d":
      return "Last 7 days";
    case "30d":
      return "Last 30 days";
    default:
      return "All time";
  }
}

export function getHistorySortLabel(value: HistorySort) {
  switch (value) {
    case "updated-asc":
      return "Oldest edited";
    case "title-asc":
      return "Title A-Z";
    default:
      return "Recently edited";
  }
}

export function noteHasAnyAi(note: Note) {
  return Boolean(note.summary || note.supplement || note.quiz.length > 0);
}

export function noteMatchesAiFilter(note: Note, filter: HistoryAiFilter) {
  switch (filter) {
    case "any-ai":
      return noteHasAnyAi(note);
    case "no-ai":
      return !noteHasAnyAi(note);
    case "summary":
      return Boolean(note.summary);
    case "supplement":
      return Boolean(note.supplement);
    case "quiz":
      return note.quiz.length > 0;
    default:
      return true;
  }
}

export function filterAndSortHistoryNotes(notes: Note[], filters: HistoryFilterState, now: number) {
  const normalizedSearch = filters.search.trim().toLowerCase();
  const timeWindowMs =
    filters.timeFilter === "7d"
      ? 7 * 24 * 60 * 60 * 1000
      : filters.timeFilter === "30d"
        ? 30 * 24 * 60 * 60 * 1000
        : null;

  const filtered = notes.filter((note) => {
    const matchesSearch =
      !normalizedSearch ||
      note.title.toLowerCase().includes(normalizedSearch) ||
      note.content.toLowerCase().includes(normalizedSearch);

    const matchesAiFilter = noteMatchesAiFilter(note, filters.aiFilter);
    const matchesTimeFilter = timeWindowMs === null || now - note.updatedAt <= timeWindowMs;

    return matchesSearch && matchesAiFilter && matchesTimeFilter;
  });

  return filtered.sort((left, right) => {
    switch (filters.sort) {
      case "updated-asc":
        return left.updatedAt - right.updatedAt;
      case "title-asc":
        return left.title.localeCompare(right.title, "en-US");
      default:
        return right.updatedAt - left.updatedAt;
    }
  });
}

export function buildHistorySearchParams(filters: HistoryFilterState) {
  const params = new URLSearchParams();
  const normalizedSearch = filters.search.trim();

  if (normalizedSearch) {
    params.set("q", normalizedSearch);
  }

  if (filters.aiFilter !== "all") {
    params.set("ai", filters.aiFilter);
  }

  if (filters.timeFilter !== "all") {
    params.set("time", filters.timeFilter);
  }

  if (filters.sort !== "updated-desc") {
    params.set("sort", filters.sort);
  }

  return params;
}

export function buildHistoryActiveFilterSummary(filters: HistoryFilterState) {
  const summary: string[] = [];

  if (filters.search.trim()) {
    summary.push(`Search: ${filters.search.trim()}`);
  }

  if (filters.aiFilter !== "all") {
    summary.push(`AI: ${getHistoryAiFilterLabel(filters.aiFilter)}`);
  }

  if (filters.timeFilter !== "all") {
    summary.push(`Time: ${getHistoryTimeFilterLabel(filters.timeFilter)}`);
  }

  if (filters.sort !== "updated-desc") {
    summary.push(`Sort: ${getHistorySortLabel(filters.sort)}`);
  }

  return summary;
}

export function getVisibleNoAiNoteIds(notes: Note[]) {
  return notes.filter((note) => !noteHasAnyAi(note)).map((note) => note.id);
}
