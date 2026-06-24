"use client";

import { lazy, Suspense, useState } from "react";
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
    <div className="flex flex-1 flex-col">
      <div className="mb-1.5 flex items-center justify-between">
        <div className="label-nb flex items-center gap-1.5">
          <IconEdit /> INPUT
        </div>
        <div className="flex border border-border">
          {(["edit", "preview"] as const).map((item) => (
            <button
              key={item}
              onClick={() => setTab(item)}
              className={`cursor-pointer px-3 py-0.5 font-mono text-[10px] uppercase tracking-wider transition-colors ${
                tab === item
                  ? "bg-neon text-black"
                  : "bg-transparent text-text-muted hover:text-text-primary"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {tab === "edit" ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="min-h-[240px] flex-1 resize-none border-2 border-border bg-input p-3.5 font-mono text-sm leading-relaxed text-text-primary outline-none transition-colors placeholder:text-text-muted focus:border-neon"
          placeholder={"> 开始记录今天的笔记...\n\n## 支持 Markdown 语法\n- 列表项目\n- **加粗**\n\n`代码片段`"}
        />
      ) : (
        <Suspense fallback={<LoadingSpinner text="LOADING PREVIEW..." />}>
          <MarkdownPreview content={value} />
        </Suspense>
      )}
    </div>
  );
}
