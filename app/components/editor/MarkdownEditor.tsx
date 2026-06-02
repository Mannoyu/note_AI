"use client";

import { useState, lazy, Suspense } from "react";
import { IconEdit } from "../icons";
import LoadingSpinner from "../shared/LoadingSpinner";

const MarkdownPreview = lazy(() => import("./MarkdownPreview"));

type Tab = "edit" | "preview";

export default function MarkdownEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const [tab, setTab] = useState<Tab>("edit");

  return (
    <div className="flex flex-col flex-1">
      <div className="flex items-center justify-between mb-1.5">
        <div className="label-nb flex items-center gap-1.5">
          <IconEdit /> INPUT
        </div>
        <div className="flex border border-border">
          {(["edit", "preview"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-3 py-0.5 font-mono text-[10px] uppercase tracking-wider cursor-pointer transition-colors ${
                tab === t
                  ? "bg-neon text-black"
                  : "bg-transparent text-text-muted hover:text-text-primary"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {tab === "edit" ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 min-h-[240px] p-3.5 bg-input border-2 border-border resize-none font-mono text-sm leading-relaxed text-text-primary outline-none focus:border-neon transition-colors placeholder:text-text-muted"
          placeholder={"> 开始记录今天的笔记...\n\n## 支持 Markdown 语法\n- 列表项\n- **加粗**\n\n`代码片段`"}
        />
      ) : (
        <Suspense fallback={<LoadingSpinner text="LOADING PREVIEW..." />}>
          <MarkdownPreview content={value} />
        </Suspense>
      )}
    </div>
  );
}
