// app/lib/types.ts

export interface ImageItem {
  id: string;
  name: string;
  ocrText: string;
  dataUrl: string;
}

export type OcrProvider = "baidu" | "tencent";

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

export interface OcrRequestBody {
  imageBase64?: string;
  ocrProvider?: OcrProvider;
  ocrApiKey?: string;
  ocrSecretKey?: string;
}

export interface OcrResponseBody {
  text: string;
}

export interface SummarizeImageInput {
  name: string;
  ocrText: string;
}

export interface SummarizeRequestBody {
  content?: string;
  images?: SummarizeImageInput[];
  deepseekApiKey?: string;
}

export interface SummarizeResponseBody {
  summary: string;
  supplement: string;
}

export interface QuizRequestBody {
  content?: string;
  summary?: string;
  deepseekApiKey?: string;
}

export interface QuizResponseBody {
  quiz: QuizItem[];
}

export interface Settings {
  deepseekApiKey: string;
  ocrProvider: OcrProvider;
  ocrApiKey: string;
  ocrSecretKey: string;
  theme: "dark" | "light";
}

export type AIMode = "idle" | "summarizing" | "quiz" | "saving";
