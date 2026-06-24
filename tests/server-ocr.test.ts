import { afterEach, describe, expect, it, vi } from "vitest";
import { recognizeWithBaiduOcr } from "@/app/lib/server-ocr";
import { RouteError } from "@/app/lib/server-route";

describe("server-ocr", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("rejects empty image data", async () => {
    await expect(
      recognizeWithBaiduOcr({
        imageBase64: "data:image/png;base64,",
        apiKey: "api-key",
        secretKey: "secret-key",
      })
    ).rejects.toMatchObject<RouteError>({
      status: 400,
      message: "Please provide image data.",
    });
  });

  it("returns joined OCR text lines", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ access_token: "token-1", expires_in: 3600 }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            words_result: [{ words: "Line 1" }, { words: "Line 2" }],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      );

    vi.stubGlobal("fetch", fetchMock);

    await expect(
      recognizeWithBaiduOcr({
        imageBase64: "data:image/png;base64,abc123",
        apiKey: "api-key-a",
        secretKey: "secret-key-a",
      })
    ).resolves.toBe("Line 1\nLine 2");
  });

  it("retries once when the OCR token expires", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ access_token: "token-1", expires_in: 3600 }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error_code: 110, error_msg: "expired" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ access_token: "token-2", expires_in: 3600 }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            words_result: [{ words: "Recovered line" }],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      );

    vi.stubGlobal("fetch", fetchMock);

    await expect(
      recognizeWithBaiduOcr({
        imageBase64: "data:image/png;base64,retry123",
        apiKey: "api-key-b",
        secretKey: "secret-key-b",
      })
    ).resolves.toBe("Recovered line");

    expect(fetchMock).toHaveBeenCalledTimes(4);
  });
});
