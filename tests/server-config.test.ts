import { afterEach, describe, expect, it } from "vitest";
import { resolveBaiduOcrConfig, resolveDeepSeekApiKey } from "@/app/lib/server-config";
import { RouteError } from "@/app/lib/server-route";

const ORIGINAL_ENV = { ...process.env };

describe("server-config", () => {
  afterEach(() => {
    for (const key of ["DEEPSEEK_API_KEY", "BAIDU_OCR_API_KEY", "BAIDU_OCR_SECRET_KEY"]) {
      delete process.env[key];
    }

    Object.assign(process.env, ORIGINAL_ENV);
  });

  it("prefers explicit DeepSeek overrides", () => {
    process.env.DEEPSEEK_API_KEY = "env-key";

    expect(resolveDeepSeekApiKey("override-key")).toBe("override-key");
  });

  it("falls back to environment variables for Baidu OCR", () => {
    process.env.BAIDU_OCR_API_KEY = "api-key";
    process.env.BAIDU_OCR_SECRET_KEY = "secret-key";

    expect(resolveBaiduOcrConfig({})).toEqual({
      provider: "baidu",
      apiKey: "api-key",
      secretKey: "secret-key",
    });
  });

  it("rejects unsupported OCR providers", () => {
    process.env.BAIDU_OCR_API_KEY = "api-key";
    process.env.BAIDU_OCR_SECRET_KEY = "secret-key";

    expect(() => resolveBaiduOcrConfig({ provider: "tencent" })).toThrowError(RouteError);
  });

  it("throws when DeepSeek configuration is missing", () => {
    expect(() => resolveDeepSeekApiKey()).toThrowError(RouteError);
  });
});
