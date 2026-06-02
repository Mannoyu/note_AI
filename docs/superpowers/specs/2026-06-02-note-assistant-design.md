# 笔记助手 — 设计文档

> 日期: 2026-06-02 | 状态: 设计完成

## 1. 项目概述

个人笔记助手应用。用户输入今日笔记，AI 自动总结、补充知识、生成课后题目。支持图片上传 OCR 识别。

## 2. 技术栈

| 层 | 选型 |
|---|---|
| 框架 | Next.js (App Router) |
| 语言 | TypeScript |
| UI 库 | React |
| 样式 | Tailwind CSS |
| AI 服务 | DeepSeek API (OpenAI 兼容格式) |
| OCR | 独立 OCR API（百度 OCR / 腾讯 OCR，通过后端代理调用） |
| 存储 | IndexedDB（笔记）+ localStorage（设置） |
| 部署 | Vercel |

## 3. 架构

```
浏览器 (React)                      Next.js 服务端              外部服务
┌──────────────────┐       ┌──────────────────────┐       ┌──────────────┐
│ EditorPage       │──POST─▶│ /api/summarize       │──────▶│ DeepSeek API  │
│ HistoryPage      │──POST─▶│ /api/quiz            │──────▶│ DeepSeek API  │
│ ImageUploader    │──POST─▶│ /api/ocr             │──────▶│ OCR 服务      │
│ IndexedDB        │        │                      │       │              │
│ localStorage     │        │ (API Key 安全代理)    │       │              │
└──────────────────┘       └──────────────────────┘       └──────────────┘
```

**数据流**: 笔记文本 + 图片 → 图片经 OCR 提取文字 → 合并文本 → DeepSeek 总结/补充/出题 → 结果渲染 → 用户确认保存至 IndexedDB

## 4. 页面结构

### 4.1 主编辑器页 (`/`)
核心工作台，左右双栏布局（桌面端），移动端上下堆叠。

**左栏 — 输入区**:
- 日期显示
- Markdown 编辑区（纯文本或简易 Markdown 高亮）
- 图片拖拽上传 + 粘贴支持 + 缩略图预览
- 操作按钮：AI 总结、生成题目、保存

**右栏 — AI 结果区**:
- 总结卡片（AI 摘要）
- 补充卡片（AI 知识扩展/建议补充的内容）
- 题目卡片（选择题/问答题，含答案）

### 4.2 历史记录页 (`/history`)
- 搜索栏（关键词过滤）
- 按日期分组的笔记卡片列表
- 点击展开查看完整笔记 + AI 结果
- 支持删除笔记

### 4.3 设置（弹窗）
- DeepSeek API Key 配置
- OCR 服务选择 + Key
- 主题切换（浅色/深色）

## 5. API 设计

### POST /api/summarize
```
请求: { content: string, images?: { name: string, ocrText: string }[] }
响应: { summary: string, supplement: string }

逻辑: 拼接 content + OCR 文字 → DeepSeek Chat Completion
      system prompt: "你是一位笔记助手，请总结并补充以下内容..."
```

### POST /api/quiz
```
请求: { content: string, summary: string }
响应: { quiz: { id: string, type: "choice"|"qa", question: string, options?: string[], answer: string }[] }

逻辑: 基于内容 + 总结 → DeepSeek 生成 3-5 道题目
```

### POST /api/ocr
```
请求: FormData { image: File }
响应: { text: string, confidence?: number }

逻辑: 接收图片 → 转发 OCR 服务 → 返回识别文字
```

### 安全措施
- API Key 服务端环境变量存储，前端不可见
- 支持用户在前端设置中覆盖 API Key（Header 传递）
- 请求频率限制：每 IP 每秒最多 3 次

## 6. 数据模型

### IndexedDB — `notes` 表
```typescript
interface Note {
  id: string;              // crypto.randomUUID()
  title: string;           // 内容前 30 字
  content: string;         // 用户原始笔记（Markdown）
  images: {
    id: string;
    name: string;          // 原始文件名
    ocrText: string;       // OCR 识别结果
    dataUrl: string;       // 压缩后的 base64 缩略图
  }[];
  summary: string;         // AI 总结
  supplement: string;      // AI 补充内容
  quiz: {
    id: string;
    type: "choice" | "qa";
    question: string;
    options?: string[];
    answer: string;
  }[];
  createdAt: number;       // Date.now()
  updatedAt: number;
}
```

### localStorage — `settings`
```typescript
interface Settings {
  deepseekApiKey: string;
  ocrProvider: "baidu" | "tencent";
  ocrApiKey: string;
  theme: "light" | "dark";
}
```

## 7. 组件树

```
AppLayout
├── Navbar (Logo + 导航 + 设置按钮)
├── SettingsModal
│
├── EditorPage (/)
│   ├── NotePanel (左栏)
│   │   ├── MarkdownEditor
│   │   ├── ImageUploader
│   │   ├── ImagePreview[]
│   │   └── ActionButtons
│   └── ResultPanel (右栏)
│       ├── SummaryCard
│       ├── SupplementCard
│       └── QuizCard
│           └── QuizItem[]
│
└── HistoryPage (/history)
    ├── SearchBar
    ├── NoteList (按日期分组)
    │   └── NoteCard[]
    └── NoteDetail

共享组件: LoadingSpinner, ErrorMessage, EmptyState, ConfirmDialog
```

总计约 15 个组件，2 个页面，6 个共享组件。

## 8. 非功能需求

- **响应式**: 桌面双栏 / 移动端堆叠
- **性能**: 图片上传前压缩（max 1200px 宽）
- **离线**: PWA 可选，静态资源缓存
- **深色模式**: Tailwind dark mode class 策略
- **SEO**: 无需（个人工具）
- **测试**: Vitest + React Testing Library
