import type { SummarizeImageInput, SummarizeResponseBody } from "@/app/lib/types";
import { resolveDeepSeekApiKey } from "@/app/lib/server-config";
import { callDeepSeekJson, parseSummarizeResponse } from "@/app/lib/server-deepseek";
import {
  handleJsonRoute,
  isRecord,
  readJsonObject,
  readOptionalArray,
  readOptionalTrimmedString,
  RouteError,
} from "@/app/lib/server-route";

const SUMMARIZE_SYSTEM_PROMPT =
  "You are a professional Chinese knowledge-management assistant. Reply in Chinese and output valid JSON only.";

export const POST = handleJsonRoute<SummarizeResponseBody>(
  async (request) => {
    const body = await readJsonObject(request);
    const content = readOptionalTrimmedString(body, "content");
    const images = parseImages(body);

    if (!content && images.length === 0) {
      throw new RouteError(400, "Please provide note content or images.");
    }

    const apiKey = resolveDeepSeekApiKey(readOptionalTrimmedString(body, "deepseekApiKey"));

    return callDeepSeekJson({
      apiKey,
      systemPrompt: SUMMARIZE_SYSTEM_PROMPT,
      userPrompt: buildSummarizePrompt(content, images),
      parse: parseSummarizeResponse,
    });
  },
  { unexpectedErrorMessage: "AI summary failed" }
);

function parseImages(body: Record<string, unknown>): SummarizeImageInput[] {
  const rawImages = readOptionalArray(body, "images") ?? [];

  return rawImages.map((image, index) => {
    if (!isRecord(image)) {
      throw new RouteError(400, `Image payload #${index + 1} is invalid.`);
    }

    const name = readOptionalTrimmedString(image, "name");

    if (!name) {
      throw new RouteError(400, `Image payload #${index + 1} is missing a file name.`);
    }

    return {
      name,
      ocrText: readOptionalTrimmedString(image, "ocrText") ?? "",
    };
  });
}

function buildSummarizePrompt(content: string | undefined, images: SummarizeImageInput[]): string {
  const imageText =
    images.length > 0
      ? `\nUploaded image context:\n${images
          .map((image) =>
            `[${image.name}]${image.ocrText ? ` OCR text: ${image.ocrText}` : " No OCR text available."}`
          )
          .join("\n")}`
      : "";
  const userContent = content ?? "The user uploaded images. Infer the note context from file names and OCR text.";

  return `Analyze the following note and complete both tasks:
1. Summarize the key points in 5 to 8 concise bullets.
2. Add relevant supplementary knowledge, common mistakes, or suggested next-study directions.

Return JSON only with this format:
{
  "summary": "Summary text...",
  "supplement": "Supplement text..."
}

Note content:
${userContent}${imageText}`;
}
