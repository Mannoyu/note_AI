# NotesAI 开发上手指南

这份文档给后来接手这个项目的开发者用。目标不是介绍产品，而是让你快速建立这几个判断：

- 这个项目现在能跑什么
- 代码应该从哪里看起
- 页面状态、数据存储、服务端路由分别放在哪
- 新功能应该落在哪一层，不要把边界重新打乱

如果你只想快速开始，先看「5 分钟启动」和「代码地图」。

## 1. 项目定位

NotesAI 是一个 `local-first` 的笔记工具：

- 左侧是 Markdown 编辑和图片上传
- 图片会走 OCR
- 笔记内容可以生成 AI 摘要、补充说明和 quiz
- 笔记历史保存在浏览器 `IndexedDB`
- 设置和主题保存在 `localStorage`

当前技术栈：

- Next.js 16 App Router
- React 19
- Tailwind CSS 4
- TypeScript
- IndexedDB / localStorage
- DeepSeek 用于总结和 quiz
- 百度 OCR 用于图片识别

## 2. 5 分钟启动

### 2.1 安装依赖

```bash
npm install
```

### 2.2 配置环境变量

可选创建 `.env.local`：

```bash
DEEPSEEK_API_KEY=your_deepseek_key
BAIDU_OCR_API_KEY=your_baidu_ocr_key
BAIDU_OCR_SECRET_KEY=your_baidu_ocr_secret
```

说明：

- 这些值也可以在应用设置弹窗里输入
- 服务端路由会优先用请求体里的覆盖值，再回退到环境变量
- OCR 目前只支持百度，`tencent` 只是旧设置兼容，不会真的走腾讯 OCR

### 2.3 本地运行

```bash
npm run dev
```

浏览器打开：

```text
http://localhost:3000
```

### 2.4 常用脚本

```bash
npm run dev
npm run lint
npm run test
npm run build
```

## 3. 开发前必须知道的约束

### 3.1 这是 Next.js 16，不要按旧认知乱改

仓库根目录 `AGENTS.md` 已经写明：

- 这个项目使用的是 Next.js 16
- 改动框架相关约定前，先看本地文档 `node_modules/next/dist/docs/`

当前代码已经按 Next 16 的方式做了两类页面拆分：

- 首页 `app/page.tsx`：服务端页读取 `searchParams`，客户端组件负责交互
- 历史页 `app/history/page.tsx`：同样由服务端页传初始 URL 状态给客户端页

这么做是为了避免直接在静态路径的 Client Component 里滥用 `useSearchParams()`，从而触发 Next 16 的 `Suspense` / prerender 约束。

### 3.2 项目是本地优先，不要随手把数据搬到服务端

当前设计里：

- 笔记内容、摘要、补充、quiz、图片 OCR 结果都保存在浏览器本地
- 服务端只做 AI / OCR 代理，不保存业务数据

如果你要加功能，先问自己：

- 这是本地工作区状态吗
- 这是历史笔记持久化吗
- 这是临时服务端调用吗

不要把这三类状态揉在一起。

## 4. 代码地图

### 4.1 顶层结构

```text
app/
  api/
    ocr/route.ts
    quiz/route.ts
    summarize/route.ts
  components/
    editor/
    history/
    home/
    result/
    shared/
  history/page.tsx
  lib/
  layout.tsx
  page.tsx
  globals.css

tests/
docs/
```

### 4.2 最重要的入口文件

- [app/page.tsx](/C:/Users/123/Desktop/Notebook/app/page.tsx)
  首页服务端入口，负责读取 `noteId`

- [app/components/home/HomePageClient.tsx](/C:/Users/123/Desktop/Notebook/app/components/home/HomePageClient.tsx)
  首页客户端容器，负责 URL 同步、清空确认框、左右布局组装

- [app/components/shared/useNoteWorkspace.ts](/C:/Users/123/Desktop/Notebook/app/components/shared/useNoteWorkspace.ts)
  首页编辑工作区的核心 hook。绝大多数首页状态都在这里

- [app/history/page.tsx](/C:/Users/123/Desktop/Notebook/app/history/page.tsx)
  历史页服务端入口，负责读取筛选和排序 URL 参数

- [app/components/history/HistoryPageClient.tsx](/C:/Users/123/Desktop/Notebook/app/components/history/HistoryPageClient.tsx)
  历史页客户端容器，负责筛选、排序、多选、批量删除、URL 同步

- [app/components/history/historyFilters.ts](/C:/Users/123/Desktop/Notebook/app/components/history/historyFilters.ts)
  历史页筛选、排序、AI 判定、URL 参数、摘要文案的纯函数集合

## 5. 页面和状态模型

### 5.1 首页模型

首页现在已经被整理成两层：

#### 第一层：服务端页

[app/page.tsx](/C:/Users/123/Desktop/Notebook/app/page.tsx)

职责：

- 读取 `searchParams.noteId`
- 把它作为 `initialNoteId` 传给客户端组件

#### 第二层：客户端页

[app/components/home/HomePageClient.tsx](/C:/Users/123/Desktop/Notebook/app/components/home/HomePageClient.tsx)

职责：

- 组合导航、设置弹窗、编辑区、结果区
- 根据 `activeNoteId` 反向同步 URL
- 控制“新建空白笔记”的确认框

#### 第三层：工作区 hook

[app/components/shared/useNoteWorkspace.ts](/C:/Users/123/Desktop/Notebook/app/components/shared/useNoteWorkspace.ts)

这是首页最核心的状态模型，负责：

- 编辑内容 `content`
- 图片列表 `images`
- OCR 中状态 `ocrBusy`
- AI 结果 `summary / supplement / quiz`
- 当前模式 `mode`
- 错误状态 `error`
- 保存基线和结果过期判断
- 已保存笔记回填
- 新建空白笔记
- 保存到 IndexedDB

这个 hook 还承担两个很重要的语义：

1. **从历史记录回填后，继续保存到原 note，而不是创建副本**
2. **内容变更后，能够判断 AI 结果是否过期**

如果你要改首页工作区逻辑，优先改这个 hook，而不是把状态再塞回 `page` 或某个面板组件。

### 5.2 历史页模型

历史页也分成两层：

#### 第一层：服务端页

[app/history/page.tsx](/C:/Users/123/Desktop/Notebook/app/history/page.tsx)

职责：

- 读取 URL 查询参数：`q`、`ai`、`time`、`sort`
- 解析后传给客户端组件

#### 第二层：客户端页

[app/components/history/HistoryPageClient.tsx](/C:/Users/123/Desktop/Notebook/app/components/history/HistoryPageClient.tsx)

职责：

- 加载全部本地笔记
- 应用筛选和排序
- 同步 URL
- 打开详情抽屉
- 多选 / 批量删除

#### 历史页纯函数层

[app/components/history/historyFilters.ts](/C:/Users/123/Desktop/Notebook/app/components/history/historyFilters.ts)

它已经被抽成纯函数，包含：

- URL 参数解析
- AI 类型判定
- 过滤和排序
- 当前筛选摘要
- URL 参数生成
- “当前可见无 AI 笔记”提取

如果你想扩展历史页筛选、排序、批量选择逻辑，优先改这里并补测试，不要继续把条件散落到 `HistoryPageClient.tsx`。

## 6. 数据存储边界

### 6.1 笔记数据

文件：

- [app/lib/db.ts](/C:/Users/123/Desktop/Notebook/app/lib/db.ts)

当前实现：

- `DB_NAME = "notebook"`
- object store 为 `notes`
- `keyPath = "id"`

提供的 API 很简单：

- `saveNote(note)`
- `getAllNotes()`
- `getNote(id)`
- `deleteNote(id)`

没有 migration 层，也没有复杂 schema 版本演进逻辑。  
如果未来改 `Note` 结构，需要认真考虑 `DB_VERSION` 升级和旧数据兼容。

### 6.2 设置和主题

文件：

- [app/lib/settings.ts](/C:/Users/123/Desktop/Notebook/app/lib/settings.ts)

职责：

- 读取本地设置
- 归一化设置
- 持久化到 `localStorage`
- 切换主题

关键点：

- 主题单独写到 `theme` key
- 完整设置写到 `notes-settings`
- `layout.tsx` 里有一个 `beforeInteractive` 的内联脚本，会在 hydration 前把主题打到 `html[data-theme]`

对应入口：

- [app/layout.tsx](/C:/Users/123/Desktop/Notebook/app/layout.tsx)

## 7. 服务端路由和 AI/OCR 调用

### 7.1 通用路由工具

文件：

- [app/lib/server-route.ts](/C:/Users/123/Desktop/Notebook/app/lib/server-route.ts)

这个文件统一处理：

- JSON body 读取
- 字段类型校验
- `RouteError`
- 超时 fetch
- 标准错误响应

路由层现在不应该再自己手搓大段 `try/catch + request.json + Response.json`。

### 7.2 配置解析

文件：

- [app/lib/server-config.ts](/C:/Users/123/Desktop/Notebook/app/lib/server-config.ts)

职责：

- 解析 DeepSeek API key
- 解析百度 OCR 配置
- 在请求覆盖值和环境变量之间做回退

### 7.3 三个 API 路由

- [app/api/summarize/route.ts](/C:/Users/123/Desktop/Notebook/app/api/summarize/route.ts)
  - 接收 `content + images`
  - 返回 `summary + supplement`

- [app/api/quiz/route.ts](/C:/Users/123/Desktop/Notebook/app/api/quiz/route.ts)
  - 接收 `content + summary`
  - 返回 quiz JSON

- [app/api/ocr/route.ts](/C:/Users/123/Desktop/Notebook/app/api/ocr/route.ts)
  - 接收图片 base64
  - 调用百度 OCR

这些 route 现在都已经改成薄路由：请求解析、配置解析、调用下沉到 `lib/`。

## 8. 最近整理后的功能现状

### 8.1 首页

已经支持：

- Markdown 编辑
- 图片上传 + OCR
- AI summary / supplement / quiz
- AI 结果过期提醒
- 本地保存状态提示
- 从历史页回填到首页继续编辑
- 新建空白笔记
- URL 中通过 `noteId` 指向当前编辑笔记

### 8.2 历史页

已经支持：

- 关键字搜索
- AI 结果筛选：
  - `all`
  - `any-ai`
  - `no-ai`
  - `summary`
  - `supplement`
  - `quiz`
- 时间筛选：
  - `all`
  - `7d`
  - `30d`
- 排序：
  - 最近编辑
  - 最早编辑
  - 标题 A-Z
- URL 同步
- 当前筛选摘要
- 清空筛选
- 单条详情抽屉
- 回填到首页编辑
- 多选
- 批量删除
- 快速选中当前可见的无 AI 草稿

## 9. 测试结构

当前测试文件：

- [tests/use-note-workspace.test.ts](/C:/Users/123/Desktop/Notebook/tests/use-note-workspace.test.ts)
  - 首页工作区 hook
  - 回填、保存、清空、OCR 阻塞、AI 结果过期

- [tests/history-filters.test.ts](/C:/Users/123/Desktop/Notebook/tests/history-filters.test.ts)
  - 历史页纯函数
  - AI 类型筛选、排序、URL 参数、摘要、无 AI 提取

- [tests/server-route.test.ts](/C:/Users/123/Desktop/Notebook/tests/server-route.test.ts)
  - 通用服务端路由工具

- [tests/server-config.test.ts](/C:/Users/123/Desktop/Notebook/tests/server-config.test.ts)
  - 配置回退

- [tests/server-deepseek.test.ts](/C:/Users/123/Desktop/Notebook/tests/server-deepseek.test.ts)
- [tests/server-ocr.test.ts](/C:/Users/123/Desktop/Notebook/tests/server-ocr.test.ts)

建议：

- 改 UI 排版时可以不补测试
- 改筛选、排序、状态流转、存储和 route 行为时，优先补纯函数或 hook 测试

## 10. 常见开发任务应该改哪里

### 10.1 加一个首页状态提示

优先看：

- [app/components/shared/useNoteWorkspace.ts](/C:/Users/123/Desktop/Notebook/app/components/shared/useNoteWorkspace.ts)
- [app/components/editor/NotePanel.tsx](/C:/Users/123/Desktop/Notebook/app/components/editor/NotePanel.tsx)

### 10.2 改历史页筛选规则

优先看：

- [app/components/history/historyFilters.ts](/C:/Users/123/Desktop/Notebook/app/components/history/historyFilters.ts)
- [tests/history-filters.test.ts](/C:/Users/123/Desktop/Notebook/tests/history-filters.test.ts)

### 10.3 改 AI 调用或 prompt

优先看：

- [app/api/summarize/route.ts](/C:/Users/123/Desktop/Notebook/app/api/summarize/route.ts)
- [app/api/quiz/route.ts](/C:/Users/123/Desktop/Notebook/app/api/quiz/route.ts)
- [app/lib/server-deepseek.ts](/C:/Users/123/Desktop/Notebook/app/lib/server-deepseek.ts)

### 10.4 改 OCR 提供商

优先看：

- [app/api/ocr/route.ts](/C:/Users/123/Desktop/Notebook/app/api/ocr/route.ts)
- [app/lib/server-config.ts](/C:/Users/123/Desktop/Notebook/app/lib/server-config.ts)
- [app/lib/server-ocr.ts](/C:/Users/123/Desktop/Notebook/app/lib/server-ocr.ts)

注意：当前实现只支持百度 OCR，前端设置项里的 `tencent` 只是兼容旧值。

### 10.5 改历史持久化结构

优先看：

- [app/lib/types.ts](/C:/Users/123/Desktop/Notebook/app/lib/types.ts)
- [app/lib/db.ts](/C:/Users/123/Desktop/Notebook/app/lib/db.ts)
- [app/components/shared/useNoteWorkspace.ts](/C:/Users/123/Desktop/Notebook/app/components/shared/useNoteWorkspace.ts)

## 11. 已知设计选择和坑

### 11.1 `history` 现在是动态页

因为历史页使用了服务端 `searchParams` 读取 URL 状态，所以 `next build` 里它会显示为动态渲染页面。这是有意的，不是回归。

### 11.2 构建时优先相信 `next.cmd build`

在某些 Codex 沙箱环境里，`npm run build` 可能触发 Turbopack wrapper 的内部问题；直接运行 `next.cmd build` 是正常的。  
正常本地开发环境下，一般还是先用 `npm run build`。

### 11.3 不要把大块业务判断重新塞回页面组件

目前已经做过一次清理：

- 首页状态收敛到 `useNoteWorkspace`
- 历史页状态判定收敛到 `historyFilters.ts`
- 服务端路由公共逻辑收敛到 `server-route.ts`

如果再把逻辑回填到页面 JSX 里，维护成本会很快重新升高。

## 12. 推荐阅读顺序

如果你是第一次接手，建议按这个顺序读：

1. [README.md](/C:/Users/123/Desktop/Notebook/README.md)
2. [app/page.tsx](/C:/Users/123/Desktop/Notebook/app/page.tsx)
3. [app/components/home/HomePageClient.tsx](/C:/Users/123/Desktop/Notebook/app/components/home/HomePageClient.tsx)
4. [app/components/shared/useNoteWorkspace.ts](/C:/Users/123/Desktop/Notebook/app/components/shared/useNoteWorkspace.ts)
5. [app/history/page.tsx](/C:/Users/123/Desktop/Notebook/app/history/page.tsx)
6. [app/components/history/HistoryPageClient.tsx](/C:/Users/123/Desktop/Notebook/app/components/history/HistoryPageClient.tsx)
7. [app/components/history/historyFilters.ts](/C:/Users/123/Desktop/Notebook/app/components/history/historyFilters.ts)
8. [app/lib/server-route.ts](/C:/Users/123/Desktop/Notebook/app/lib/server-route.ts)
9. [tests/use-note-workspace.test.ts](/C:/Users/123/Desktop/Notebook/tests/use-note-workspace.test.ts)
10. [tests/history-filters.test.ts](/C:/Users/123/Desktop/Notebook/tests/history-filters.test.ts)

到这一步，基本就能开始安全改代码了。
