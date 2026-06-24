import { describe, expect, it } from "vitest";
import {
  buildHistoryActiveFilterSummary,
  buildHistorySearchParams,
  filterAndSortHistoryNotes,
  getVisibleNoAiNoteIds,
  noteHasAnyAi,
  parseHistoryAiFilter,
  parseHistorySort,
} from "@/app/components/history/historyFilters";
import { Note } from "@/app/lib/types";

const BASE_NOW = Date.UTC(2026, 5, 24, 12, 0, 0);

const NOTES: Note[] = [
  {
    id: "1",
    title: "Zeta Draft",
    content: "Pure draft note without AI output",
    images: [],
    summary: "",
    supplement: "",
    quiz: [],
    createdAt: BASE_NOW - 10_000,
    updatedAt: BASE_NOW - 2 * 24 * 60 * 60 * 1000,
  },
  {
    id: "2",
    title: "Alpha Summary",
    content: "Math revision note",
    images: [],
    summary: "A summary exists",
    supplement: "",
    quiz: [],
    createdAt: BASE_NOW - 20_000,
    updatedAt: BASE_NOW - 1 * 24 * 60 * 60 * 1000,
  },
  {
    id: "3",
    title: "Beta Quiz",
    content: "Physics quiz note",
    images: [],
    summary: "",
    supplement: "Extra context",
    quiz: [
      {
        id: "q1",
        type: "qa",
        question: "Q?",
        answer: "A",
      },
    ],
    createdAt: BASE_NOW - 30_000,
    updatedAt: BASE_NOW - 40 * 24 * 60 * 60 * 1000,
  },
];

describe("history-filters", () => {
  it("maps legacy AI filter values and rejects invalid ones", () => {
    expect(parseHistoryAiFilter("with-ai")).toBe("any-ai");
    expect(parseHistoryAiFilter("without-ai")).toBe("no-ai");
    expect(parseHistoryAiFilter("quiz")).toBe("quiz");
    expect(parseHistoryAiFilter("unknown")).toBe("all");
  });

  it("parses sort values with a default fallback", () => {
    expect(parseHistorySort("updated-asc")).toBe("updated-asc");
    expect(parseHistorySort("bad-value")).toBe("updated-desc");
  });

  it("detects whether a note has any AI output", () => {
    expect(noteHasAnyAi(NOTES[0]!)).toBe(false);
    expect(noteHasAnyAi(NOTES[1]!)).toBe(true);
    expect(noteHasAnyAi(NOTES[2]!)).toBe(true);
  });

  it("filters by specific AI type and time window", () => {
    const filtered = filterAndSortHistoryNotes(
      NOTES,
      {
        search: "",
        aiFilter: "summary",
        timeFilter: "7d",
        sort: "updated-desc",
      },
      BASE_NOW
    );

    expect(filtered.map((note) => note.id)).toEqual(["2"]);
  });

  it("sorts by title when requested", () => {
    const filtered = filterAndSortHistoryNotes(
      NOTES,
      {
        search: "",
        aiFilter: "all",
        timeFilter: "all",
        sort: "title-asc",
      },
      BASE_NOW
    );

    expect(filtered.map((note) => note.title)).toEqual(["Alpha Summary", "Beta Quiz", "Zeta Draft"]);
  });

  it("builds active filter summary including non-default sort", () => {
    expect(
      buildHistoryActiveFilterSummary({
        search: "math",
        aiFilter: "quiz",
        timeFilter: "30d",
        sort: "title-asc",
      })
    ).toEqual(["Search: math", "AI: Quiz", "Time: Last 30 days", "Sort: Title A-Z"]);
  });

  it("builds URL params without default values", () => {
    expect(
      buildHistorySearchParams({
        search: "  physics  ",
        aiFilter: "no-ai",
        timeFilter: "all",
        sort: "updated-desc",
      }).toString()
    ).toBe("q=physics&ai=no-ai");
  });

  it("finds visible notes without any AI output", () => {
    expect(getVisibleNoAiNoteIds(NOTES)).toEqual(["1"]);
  });
});
