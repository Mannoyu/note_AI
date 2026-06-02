// app/lib/types.ts

export interface ImageItem {
  id: string;
  name: string;
  ocrText: string;
  dataUrl: string;
}

export interface QuizItem {
  id: string;
  type: "choice" | "qa";
  question: string;
  options?: string[];
  answer: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  images: ImageItem[];
  summary: string;
  supplement: string;
  quiz: QuizItem[];
  createdAt: number;
  updatedAt: number;
}

export interface Settings {
  deepseekApiKey: string;
  ocrProvider: "baidu" | "tencent";
  ocrApiKey: string;
  ocrSecretKey: string;
  theme: "dark" | "light";
}

export type AIMode = "idle" | "summarizing" | "quiz" | "saving";
