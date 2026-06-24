import { IconClock, IconSearch, IconSummary, IconTrash } from "../icons";
import { HistoryAiFilter, HistorySort, HistoryTimeFilter } from "./historyFilters";

export default function SearchBar({
  value,
  onChange,
  aiFilter,
  onAiFilterChange,
  timeFilter,
  onTimeFilterChange,
  sort,
  onSortChange,
  totalCount,
  filteredCount,
  activeFilterSummary,
  hasActiveFilters,
  onResetFilters,
  selectionMode,
  selectedCount,
  selectableCount,
  onToggleSelectionMode,
  onSelectVisible,
  onSelectNoAiVisible,
  onClearSelection,
  onDeleteSelected,
}: {
  value: string;
  onChange: (v: string) => void;
  aiFilter: HistoryAiFilter;
  onAiFilterChange: (value: HistoryAiFilter) => void;
  timeFilter: HistoryTimeFilter;
  onTimeFilterChange: (value: HistoryTimeFilter) => void;
  sort: HistorySort;
  onSortChange: (value: HistorySort) => void;
  totalCount: number;
  filteredCount: number;
  activeFilterSummary: string[];
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  selectionMode: boolean;
  selectedCount: number;
  selectableCount: number;
  onToggleSelectionMode: () => void;
  onSelectVisible: () => void;
  onSelectNoAiVisible: () => void;
  onClearSelection: () => void;
  onDeleteSelected: () => void;
}) {
  const aiOptions: Array<{ value: HistoryAiFilter; label: string }> = [
    { value: "all", label: "All notes" },
    { value: "any-ai", label: "Any AI" },
    { value: "summary", label: "Summary" },
    { value: "supplement", label: "Supplement" },
    { value: "quiz", label: "Quiz" },
    { value: "no-ai", label: "No AI" },
  ];
  const timeOptions: Array<{ value: HistoryTimeFilter; label: string }> = [
    { value: "all", label: "All time" },
    { value: "7d", label: "7 days" },
    { value: "30d", label: "30 days" },
  ];
  const sortOptions: Array<{ value: HistorySort; label: string }> = [
    { value: "updated-desc", label: "Recent" },
    { value: "updated-asc", label: "Oldest" },
    { value: "title-asc", label: "Title A-Z" },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="SEARCH NOTES..."
          className="w-full border-2 border-border bg-input p-3 pl-10 font-mono text-sm uppercase tracking-wider text-text-primary outline-none transition-colors placeholder:text-text-muted focus:border-neon"
        />
        <div className="absolute top-1/2 left-3 -translate-y-1/2 text-text-muted">
          <IconSearch size={16} />
        </div>
      </div>

      <div className="flex flex-col gap-3 border-2 border-border bg-input p-4 md:flex-row md:items-end md:justify-between">
        <div className="grid gap-3 md:grid-cols-3">
          <div>
            <div className="label-nb mb-2 flex items-center gap-1.5">
              <IconSummary size={13} />
              AI RESULTS
            </div>
            <div className="flex flex-wrap gap-2">
              {aiOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onAiFilterChange(option.value)}
                  className={`px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                    aiFilter === option.value
                      ? "border-2 border-neon bg-neon text-black"
                      : "border-2 border-border text-text-muted hover:border-text-primary hover:text-text-primary"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="label-nb mb-2 flex items-center gap-1.5">
              <IconClock size={13} />
              LAST EDITED
            </div>
            <div className="flex flex-wrap gap-2">
              {timeOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onTimeFilterChange(option.value)}
                  className={`px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                    timeFilter === option.value
                      ? "border-2 border-neon bg-neon text-black"
                      : "border-2 border-border text-text-muted hover:border-text-primary hover:text-text-primary"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="label-nb mb-2">SORT</div>
            <div className="flex flex-wrap gap-2">
              {sortOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onSortChange(option.value)}
                  className={`px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                    sort === option.value
                      ? "border-2 border-neon bg-neon text-black"
                      : "border-2 border-border text-text-muted hover:border-text-primary hover:text-text-primary"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="font-mono text-xs uppercase tracking-wider text-text-muted">
          Showing {filteredCount} of {totalCount} note{totalCount === 1 ? "" : "s"}
        </div>
      </div>

      <div className="flex flex-col gap-3 border-2 border-border bg-input px-4 py-3 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <div className="label-nb mb-1">ACTIVE FILTERS</div>
          {hasActiveFilters ? (
            <div className="flex flex-wrap gap-2">
              {activeFilterSummary.map((item) => (
                <span
                  key={item}
                  className="border border-border px-2 py-1 font-mono text-[11px] uppercase tracking-wider text-text-primary"
                >
                  {item}
                </span>
              ))}
            </div>
          ) : (
            <div className="font-mono text-xs uppercase tracking-wider text-text-muted">None</div>
          )}
        </div>

        <button
          type="button"
          onClick={onResetFilters}
          disabled={!hasActiveFilters}
          className="btn-nb self-start disabled:cursor-not-allowed disabled:opacity-50 md:self-auto"
        >
          Clear Filters
        </button>
      </div>

      <div className="flex flex-col gap-3 border-2 border-border bg-input px-4 py-3 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <div className="label-nb mb-1 flex items-center gap-1.5">
            <IconTrash size={13} />
            BATCH ACTIONS
          </div>
          <div className="font-mono text-xs uppercase tracking-wider text-text-muted">
            {selectionMode
              ? `Selected ${selectedCount} of ${selectableCount} visible note${selectableCount === 1 ? "" : "s"}`
              : `Select multiple notes to remove them in one action.`}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {!selectionMode ? (
            <button
              type="button"
              onClick={onToggleSelectionMode}
              disabled={selectableCount === 0}
              className="btn-nb disabled:cursor-not-allowed disabled:opacity-50"
            >
              Select Notes
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onSelectVisible}
                disabled={selectableCount === 0}
                className="btn-nb disabled:cursor-not-allowed disabled:opacity-50"
              >
                Select Visible
              </button>
              <button
                type="button"
                onClick={onSelectNoAiVisible}
                disabled={selectableCount === 0}
                className="btn-nb disabled:cursor-not-allowed disabled:opacity-50"
              >
                Select No-AI
              </button>
              <button
                type="button"
                onClick={onClearSelection}
                disabled={selectedCount === 0}
                className="btn-nb disabled:cursor-not-allowed disabled:opacity-50"
              >
                Clear Selection
              </button>
              <button
                type="button"
                onClick={onDeleteSelected}
                disabled={selectedCount === 0}
                className="btn-nb disabled:cursor-not-allowed disabled:opacity-50"
                style={{ borderColor: "#ff1744", color: "#ff1744" }}
              >
                Delete Selected
              </button>
              <button type="button" onClick={onToggleSelectionMode} className="btn-nb">
                Done
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
