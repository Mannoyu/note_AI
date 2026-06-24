import "server-only";

import type { QuizItem, QuizResponseBody, SummarizeResponseBody } from "@/app/lib/types";
import { fetchWithTimeout, isRecord, RouteError } from "@/app/lib/server-route";

const DEEPSEEK_CHAT_COMPLETIONS_URL = "https://api.deepseek.com/v1/chat/completions";

interface DeepSeekOptions<T> {
  apiKey: string;
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
  parse: (payload: unknown) => T;
}

interface DeepSeekResponsePayload {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
}

export async function callDeepSeekJson<T>(options: DeepSeekOptions<T>): Promise<T> {
  let response: Response;

  try {
    response = await fetchWithTimeout(DEEPSEEK_CHAT_COMPLETIONS_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${options.apiKey}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: options.systemPrompt },
          { role: "user", content: options.userPrompt },
        ],
        temperature: options.temperature ?? 0.7,
        max_tokens: options.maxTokens ?? 2048,
      }),
      cache: "no-store",
      timeoutMs: options.timeoutMs ?? 60_000,
      timeoutMessage: "DeepSeek request timed out. Please try again.",
    });
  } catch (error) {
    if (error instanceof RouteError) {
      throw error;
    }

    throw new RouteError(502, "DeepSeek request failed. Please try again.", { cause: error });
  }

  if (!response.ok) {
    throw new RouteError(502, `DeepSeek API (${response.status}): ${await readErrorMessage(response)}`);
  }

  let payload: DeepSeekResponsePayload;

  try {
    payload = (await response.json()) as DeepSeekResponsePayload;
  } catch (error) {
    throw new RouteError(502, "DeepSeek returned unreadable JSON.", { cause: error });
  }

  const rawContent = payload.choices?.[0]?.message?.content;

  if (typeof rawContent !== "string" || rawContent.trim().length === 0) {
    throw new RouteError(502, "DeepSeek returned an empty response.");
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(stripJsonCodeFence(rawContent));
  } catch (error) {
    throw new RouteError(
      502,
      `AI returned invalid JSON. Raw response: ${rawContent.slice(0, 200)}${rawContent.length > 200 ? "..." : ""}`,
      { cause: error }
    );
  }

  return options.parse(parsed);
}

export function parseSummarizeResponse(payload: unknown): SummarizeResponseBody {
  if (!isRecord(payload)) {
    throw new RouteError(502, "Summary payload shape is invalid.");
  }

  const summary = readLooseString(payload.summary);
  const supplement = readLooseString(payload.supplement);

  if (!summary && !supplement) {
    throw new RouteError(502, "Summary payload is empty.");
  }

  return { summary, supplement };
}

export function parseQuizResponse(payload: unknown): QuizResponseBody {
  if (!isRecord(payload) || !Array.isArray(payload.quiz)) {
    throw new RouteError(502, "Quiz payload shape is invalid.");
  }

  return {
    quiz: payload.quiz.map((item, index) => parseQuizItem(item, index)),
  };
}

function parseQuizItem(payload: unknown, index: number): QuizItem {
  if (!isRecord(payload)) {
    throw new RouteError(502, `Quiz item #${index + 1} is invalid.`);
  }

  const type = payload.type;
  const question = readLooseString(payload.question);
  const answer = readLooseString(payload.answer);

  if (type !== "choice" && type !== "qa") {
    throw new RouteError(502, `Quiz item #${index + 1} has an invalid type.`);
  }

  if (!question || !answer) {
    throw new RouteError(502, `Quiz item #${index + 1} is missing question or answer.`);
  }

  const item: QuizItem = {
    id: readLooseString(payload.id) || `q${index + 1}`,
    type,
    question,
    answer,
  };

  if (type === "choice") {
    if (!Array.isArray(payload.options)) {
      throw new RouteError(502, `Choice item #${index + 1} is missing options.`);
    }

    const options = payload.options
      .map((option) => (typeof option === "string" ? option.trim() : ""))
      .filter(Boolean);

    if (options.length < 2) {
      throw new RouteError(502, `Choice item #${index + 1} does not have enough options.`);
    }

    item.options = options;
  }

  return item;
}

function readLooseString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function stripJsonCodeFence(raw: string): string {
  return raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
}

async function readErrorMessage(response: Response): Promise<string> {
  const rawText = await response.text();

  try {
    const parsed = JSON.parse(rawText) as unknown;

    if (isRecord(parsed)) {
      const directMessage = readLooseString(parsed.message);
      if (directMessage) {
        return directMessage;
      }

      if (isRecord(parsed.error)) {
        const nestedMessage = readLooseString(parsed.error.message);
        if (nestedMessage) {
          return nestedMessage;
        }
      }
    }
  } catch {}

  return rawText || "Unknown upstream error";
}
