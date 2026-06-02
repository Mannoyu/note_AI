// app/components/history/SearchBar.tsx

import { IconSearch } from "../icons";

export default function SearchBar({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="relative">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="SEARCH NOTES..."
        className="w-full p-3 pl-10 bg-input border-2 border-border font-mono text-sm text-text-primary outline-none focus:border-neon transition-colors placeholder:text-text-muted uppercase tracking-wider"
      />
      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">
        <IconSearch size={16} />
      </div>
    </div>
  );
}
