// app/lib/mock-data.ts
import { Note, QuizItem } from "./types";

export const MOCK_QUIZ: QuizItem[] = [
  {
    id: "q1",
    type: "choice",
    question: "React Server Components 默认运行在？",
    options: ["浏览器客户端", "Node.js 服务端", "CDN 边缘节点", "Web Worker"],
    answer: "Node.js 服务端 — RSC 默认在服务端运行，通过 \"use client\" 可声明客户端组件",
  },
  {
    id: "q2",
    type: "qa",
    question: "RSC 与 SSR 的核心区别？",
    answer: "SSR 预渲染的是客户端组件（仍需水合），RSC 是独立服务端组件类型，零 JS 传输。SSR → 首屏速度，RSC → 体积优化。",
  },
];

export const MOCK_SUMMARY = `React Server Components (RSC) 是 React 18 引入的服务端组件范式。核心思想是组件默认在服务端运行，仅在需要客户端交互时通过 "use client" 指令声明。RSC 的关键优势在于零 JS 体积传输，可显著减少客户端 bundle 大小。与 SSR 不同，SSR 是将客户端组件在服务端预渲染，而 RSC 本身就是服务端组件，二者解决的是不同层面的问题。`;

export const MOCK_SUPPLEMENT = `建议补充以下内容完善知识体系：
• Streaming SSR 原理 — React 18 的 Suspense + 流式传输如何提升首屏性能
• RSC 的数据流限制 — Props 必须可序列化，不能传递函数或事件处理器
• Next.js App Router — 默认即为 RSC，layout/page 自动服务端渲染
• Server Actions — 配合 RSC 使用的服务端函数，无需手动 API 路由`;

export const MOCK_HISTORY_NOTES: Note[] = [
  {
    id: "1",
    title: "React Server Components 学习笔记",
    content: "# React Server Components\n\nRSC 是 React 18 引入的新范式...",
    images: [],
    summary: MOCK_SUMMARY,
    supplement: MOCK_SUPPLEMENT,
    quiz: MOCK_QUIZ,
    createdAt: Date.now() - 86400000,
    updatedAt: Date.now() - 86400000,
  },
  {
    id: "2",
    title: "TypeScript 高级类型技巧",
    content: "## 条件类型\n\ntype IsString<T> = T extends string ? true : false...",
    images: [],
    summary: "TypeScript 的条件类型、映射类型和模板字面量类型是高级类型编程的核心工具。",
    supplement: "建议补充：infer 关键字用法、分布式条件类型、递归类型定义。",
    quiz: [
      {
        id: "q3",
        type: "choice",
        question: "TypeScript 中 infer 关键字用于？",
        options: ["类型推断", "类型断言", "类型守卫", "类型别名"],
        answer: "类型推断 — infer 在条件类型中用于提取类型变量",
      },
      {
        id: "q4",
        type: "qa",
        question: "什么是分布式条件类型？",
        answer: "当条件类型作用于联合类型时，会分别对每个成员应用条件并联合结果。如 T extends U ? X : Y，若 T = A | B，则为 (A extends U ? X : Y) | (B extends U ? X : Y)。",
      },
    ],
    createdAt: Date.now() - 172800000,
    updatedAt: Date.now() - 172800000,
  },
];
