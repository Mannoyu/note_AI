// app/components/editor/MarkdownEditor.tsx

import { IconEdit } from "../icons";

export default function MarkdownEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-col flex-1">
      <div className="label-nb flex items-center gap-1.5 mb-1.5">
        <IconEdit /> INPUT
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 min-h-[240px] p-3.5 bg-input border-2 border-border resize-none font-mono text-sm leading-relaxed text-text-primary outline-none focus:border-neon transition-colors placeholder:text-text-muted"
        placeholder={"> 开始记录今天的笔记...\n\n## 支持 Markdown 语法\n- 列表项\n- **加粗**\n\n`代码片段`"}
      />
    </div>
  );
}
