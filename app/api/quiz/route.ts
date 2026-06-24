import type { QuizResponseBody } from "@/app/lib/types";
import { resolveDeepSeekApiKey } from "@/app/lib/server-config";
import { callDeepSeekJson, parseQuizResponse } from "@/app/lib/server-deepseek";
import {
  handleJsonRoute,
  readJsonObject,
  readOptionalTrimmedString,
  readRequiredTrimmedString,
} from "@/app/lib/server-route";

const QUIZ_SYSTEM_PROMPT =
  "You are a professional Chinese quiz assistant. Respond with valid JSON only and never include markdown code fences.";

export const POST = handleJsonRoute<QuizResponseBody>(
  async (request) => {
    const body = await readJsonObject(request);
    const content = readRequiredTrimmedString(body, "content", "Note content cannot be empty.");
    const summary = readOptionalTrimmedString(body, "summary");
    const apiKey = resolveDeepSeekApiKey(readOptionalTrimmedString(body, "deepseekApiKey"));

    return callDeepSeekJson({
      apiKey,
      systemPrompt: QUIZ_SYSTEM_PROMPT,
      userPrompt: buildQuizPrompt(content, summary),
      temperature: 0.8,
      parse: parseQuizResponse,
    });
  },
  { unexpectedErrorMessage: "AI quiz generation failed" }
);

function buildQuizPrompt(content: string, summary?: string): string {
  return `Generate 2 to 3 study questions from the following note content.

Requirements:
- Include at least one multiple choice question with 4 options.
- Include at least one short-answer question.
- Return JSON only using this format:
{
  "quiz": [
    { "id": "q1", "type": "choice", "question": "Question?", "options": ["A", "B", "C", "D"], "answer": "Correct answer and short explanation" },
    { "id": "q2", "type": "qa", "question": "Question?", "answer": "Reference answer" }
  ]
}

Note content:
${content}

${summary ? `Reference summary:\n${summary}` : ""}`;
}
