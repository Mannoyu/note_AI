"use client";

import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

function codeBlock({
  inline,
  className,
  children,
  ...props
}: {
  inline?: boolean;
  className?: string;
  children?: React.ReactNode;
}) {
  const match = /language-(\w+)/.exec(className || "");
  const code = String(children).replace(/\n$/, "");

  if (!inline && match) {
    return (
      <div className="my-3 border-2 border-border">
        <div className="font-mono text-[10px] uppercase tracking-wider px-3 py-1 bg-elevated text-neon border-b border-border">
          {match[1]}
        </div>
        <SyntaxHighlighter
          style={oneDark}
          language={match[1]}
          PreTag="div"
          customStyle={{
            margin: 0,
            padding: "1rem",
            background: "var(--bg-root)",
            fontSize: "0.8125rem",
            lineHeight: "1.6",
          }}
        >
          {code}
        </SyntaxHighlighter>
      </div>
    );
  }

  if (inline) {
    return (
      <code className="font-mono text-sm bg-elevated text-neon px-1.5 py-0.5 border border-border" {...props}>
        {children}
      </code>
    );
  }

  return (
    <pre className="font-mono text-sm bg-elevated p-3 border-2 border-border overflow-x-auto whitespace-pre-wrap">
      <code {...props}>{children}</code>
    </pre>
  );
}

export default function MarkdownPreview({ content }: { content: string }) {
  if (!content.trim()) {
    return (
      <div className="flex-1 min-h-[240px] p-3.5 bg-input border-2 border-border text-text-muted font-mono text-sm flex items-center justify-center">
        NOTHING TO PREVIEW
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-[240px] p-4 bg-input border-2 border-border overflow-y-auto prose-invert max-w-none">
      <style>{`
        .prose-invert h1 { font-family: var(--font-display); font-weight: 700; font-size: 1.25rem; letter-spacing: 0.05em; text-transform: uppercase; color: var(--neon); margin-bottom: 0.75rem; }
        .prose-invert h2 { font-family: var(--font-display); font-weight: 700; font-size: 1.05rem; letter-spacing: 0.03em; text-transform: uppercase; color: var(--neon); margin-top: 1.25rem; margin-bottom: 0.5rem; }
        .prose-invert h3 { font-family: var(--font-display); font-weight: 600; font-size: 0.95rem; color: var(--neon-soft); margin-top: 1rem; margin-bottom: 0.5rem; }
        .prose-invert p { color: var(--text-dim); font-size: 0.875rem; line-height: 1.7; margin-bottom: 0.75rem; }
        .prose-invert ul, .prose-invert ol { padding-left: 1.25rem; margin-bottom: 0.75rem; }
        .prose-invert li { color: var(--text-dim); font-size: 0.875rem; line-height: 1.6; }
        .prose-invert li::marker { color: var(--neon); }
        .prose-invert strong { color: var(--text-primary); font-weight: 600; }
        .prose-invert em { color: var(--cyan-accent); }
        .prose-invert a { color: var(--neon); text-decoration: underline; text-underline-offset: 2px; }
        .prose-invert blockquote { border-left: 3px solid var(--neon); padding-left: 1rem; margin: 0.75rem 0; color: var(--text-muted); font-style: italic; }
        .prose-invert hr { border: none; border-top: 1px solid var(--border); margin: 1rem 0; }
        .prose-invert table { width: 100%; border-collapse: collapse; margin: 0.75rem 0; font-size: 0.8125rem; }
        .prose-invert th { border: 1px solid var(--border); padding: 0.5rem; background: var(--bg-elevated); color: var(--neon); font-family: var(--font-display); text-transform: uppercase; font-size: 0.75rem; }
        .prose-invert td { border: 1px solid var(--border); padding: 0.5rem; color: var(--text-dim); }
      `}</style>
      <ReactMarkdown
        components={{
          code: codeBlock as never,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
