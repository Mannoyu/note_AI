import type { OcrResponseBody } from "@/app/lib/types";
import { resolveBaiduOcrConfig } from "@/app/lib/server-config";
import {
  handleJsonRoute,
  readJsonObject,
  readOptionalTrimmedString,
  readRequiredTrimmedString,
} from "@/app/lib/server-route";
import { recognizeWithBaiduOcr } from "@/app/lib/server-ocr";

export const POST = handleJsonRoute<OcrResponseBody>(
  async (request) => {
    const body = await readJsonObject(request);
    const imageBase64 = readRequiredTrimmedString(body, "imageBase64", "Please provide image data.");
    const config = resolveBaiduOcrConfig({
      provider: readOptionalTrimmedString(body, "ocrProvider"),
      apiKeyOverride: readOptionalTrimmedString(body, "ocrApiKey"),
      secretKeyOverride: readOptionalTrimmedString(body, "ocrSecretKey"),
    });
    const text = await recognizeWithBaiduOcr({
      imageBase64,
      apiKey: config.apiKey,
      secretKey: config.secretKey,
    });

    return { text };
  },
  { unexpectedErrorMessage: "OCR failed" }
);
