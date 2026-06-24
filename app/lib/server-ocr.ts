import "server-only";

import { fetchWithTimeout, isRecord, RouteError } from "@/app/lib/server-route";

const BAIDU_TOKEN_URL = "https://aip.baidubce.com/oauth/2.0/token";
const BAIDU_OCR_URL = "https://aip.baidubce.com/rest/2.0/ocr/v1/general_basic";
const TOKEN_REFRESH_BUFFER_MS = 60_000;

interface CachedToken {
  token: string;
  expiresAt: number;
}

const tokenCache = new Map<string, CachedToken>();

export async function recognizeWithBaiduOcr(options: {
  imageBase64: string;
  apiKey: string;
  secretKey: string;
}): Promise<string> {
  const image = options.imageBase64.replace(/^data:image\/\w+;base64,/, "");

  if (!image) {
    throw new RouteError(400, "Please provide image data.");
  }

  return requestOcrText({
    imageBase64: image,
    apiKey: options.apiKey,
    secretKey: options.secretKey,
    retryOnExpiredToken: true,
  });
}

async function requestOcrText(options: {
  imageBase64: string;
  apiKey: string;
  secretKey: string;
  retryOnExpiredToken: boolean;
}): Promise<string> {
  const token = await getBaiduToken(options.apiKey, options.secretKey);
  const formBody = new URLSearchParams();

  formBody.append("image", options.imageBase64);
  formBody.append("language_type", "CHN_ENG");
  formBody.append("detect_direction", "true");

  let response: Response;

  try {
    response = await fetchWithTimeout(`${BAIDU_OCR_URL}?access_token=${token}`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formBody.toString(),
      cache: "no-store",
      timeoutMs: 30_000,
      timeoutMessage: "Baidu OCR request timed out. Please try again.",
    });
  } catch (error) {
    if (error instanceof RouteError) {
      throw error;
    }

    throw new RouteError(502, "Baidu OCR request failed. Please try again.", { cause: error });
  }

  if (!response.ok) {
    throw new RouteError(502, `Baidu OCR API (${response.status}): ${await response.text()}`);
  }

  let payload: unknown;

  try {
    payload = await response.json();
  } catch (error) {
    throw new RouteError(502, "Baidu OCR returned unreadable JSON.", { cause: error });
  }

  if (!isRecord(payload)) {
    throw new RouteError(502, "Baidu OCR payload shape is invalid.");
  }

  const errorCode = typeof payload.error_code === "number" ? payload.error_code : undefined;
  const errorMessage =
    typeof payload.error_msg === "string" && payload.error_msg.trim() ? payload.error_msg : undefined;

  if (errorCode) {
    if (options.retryOnExpiredToken && (errorCode === 110 || errorCode === 111)) {
      clearCachedToken(options.apiKey, options.secretKey);
      return requestOcrText({ ...options, retryOnExpiredToken: false });
    }

    throw new RouteError(502, `OCR recognition failed: ${errorMessage || errorCode}`);
  }

  const wordsResult = payload.words_result;

  if (!Array.isArray(wordsResult)) {
    throw new RouteError(502, "Baidu OCR payload is missing words_result.");
  }

  return wordsResult
    .map((item) => (isRecord(item) && typeof item.words === "string" ? item.words.trim() : ""))
    .filter(Boolean)
    .join("\n");
}

async function getBaiduToken(apiKey: string, secretKey: string): Promise<string> {
  const cacheKey = buildCacheKey(apiKey, secretKey);
  const cached = tokenCache.get(cacheKey);

  if (cached && Date.now() < cached.expiresAt - TOKEN_REFRESH_BUFFER_MS) {
    return cached.token;
  }

  const tokenUrl = new URL(BAIDU_TOKEN_URL);
  tokenUrl.searchParams.set("grant_type", "client_credentials");
  tokenUrl.searchParams.set("client_id", apiKey);
  tokenUrl.searchParams.set("client_secret", secretKey);

  let response: Response;

  try {
    response = await fetchWithTimeout(tokenUrl, {
      method: "POST",
      cache: "no-store",
      timeoutMs: 15_000,
      timeoutMessage: "Baidu OCR auth timed out. Please try again.",
    });
  } catch (error) {
    if (error instanceof RouteError) {
      throw error;
    }

    throw new RouteError(502, "Baidu OCR auth failed. Please try again.", { cause: error });
  }

  if (!response.ok) {
    throw new RouteError(502, `Baidu OCR auth failed (${response.status}): ${await response.text()}`);
  }

  let payload: unknown;

  try {
    payload = await response.json();
  } catch (error) {
    throw new RouteError(502, "Baidu OCR auth returned unreadable JSON.", { cause: error });
  }

  if (!isRecord(payload)) {
    throw new RouteError(502, "Baidu OCR auth payload shape is invalid.");
  }

  if (readLooseString(payload.error)) {
    throw new RouteError(
      502,
      `Baidu token request failed: ${readLooseString(payload.error_description) || readLooseString(payload.error)}`
    );
  }

  const token = readLooseString(payload.access_token);

  if (!token) {
    throw new RouteError(502, "Baidu OCR auth payload is missing access_token.");
  }

  const expiresIn =
    typeof payload.expires_in === "number" && payload.expires_in > 0 ? payload.expires_in : 2_592_000;

  tokenCache.set(cacheKey, {
    token,
    expiresAt: Date.now() + expiresIn * 1000,
  });

  return token;
}

function clearCachedToken(apiKey: string, secretKey: string) {
  tokenCache.delete(buildCacheKey(apiKey, secretKey));
}

function buildCacheKey(apiKey: string, secretKey: string): string {
  return `${apiKey}:${secretKey}`;
}

function readLooseString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}
