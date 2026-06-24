import "server-only";

import { RouteError } from "@/app/lib/server-route";

const ENV_FALLBACKS = {
  deepseekApiKey: ["DEEPSEEK_API_KEY"],
  baiduOcrApiKey: ["BAIDU_OCR_API_KEY"],
  baiduOcrSecretKey: ["BAIDU_OCR_SECRET_KEY"],
} as const;

export interface BaiduOcrConfig {
  provider: "baidu";
  apiKey: string;
  secretKey: string;
}

export function resolveDeepSeekApiKey(override?: string): string {
  return resolveSecret({
    override,
    envKeys: ENV_FALLBACKS.deepseekApiKey,
    missingMessage:
      "DeepSeek API key is missing. Add it in settings or set DEEPSEEK_API_KEY in .env.local.",
  });
}

export function resolveBaiduOcrConfig(options: {
  provider?: string;
  apiKeyOverride?: string;
  secretKeyOverride?: string;
}): BaiduOcrConfig {
  if (options.provider && options.provider !== "baidu") {
    throw new RouteError(400, "Only Baidu OCR is currently supported.");
  }

  return {
    provider: "baidu",
    apiKey: resolveSecret({
      override: options.apiKeyOverride,
      envKeys: ENV_FALLBACKS.baiduOcrApiKey,
      missingMessage:
        "Baidu OCR API key is missing. Add it in settings or set BAIDU_OCR_API_KEY in .env.local.",
    }),
    secretKey: resolveSecret({
      override: options.secretKeyOverride,
      envKeys: ENV_FALLBACKS.baiduOcrSecretKey,
      missingMessage:
        "Baidu OCR secret key is missing. Add it in settings or set BAIDU_OCR_SECRET_KEY in .env.local.",
    }),
  };
}

function resolveSecret(options: {
  override?: string;
  envKeys: readonly string[];
  missingMessage: string;
}): string {
  const candidates = [options.override, ...options.envKeys.map((key) => process.env[key])];

  for (const candidate of candidates) {
    if (typeof candidate === "string" && candidate.trim()) {
      return candidate.trim();
    }
  }

  throw new RouteError(500, options.missingMessage);
}
