import { afterEach, describe, expect, it, vi } from "vitest";
import {
  fetchWithTimeout,
  handleJsonRoute,
  readJsonObject,
  readOptionalArray,
  readOptionalTrimmedString,
  readRequiredTrimmedString,
  RouteError,
} from "@/app/lib/server-route";

describe("server-route helpers", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("reads a valid JSON object request body", async () => {
    const request = new Request("http://localhost/api/test", {
      method: "POST",
      body: JSON.stringify({ title: " Hello " }),
      headers: { "Content-Type": "application/json" },
    });

    await expect(readJsonObject(request)).resolves.toEqual({ title: " Hello " });
  });

  it("rejects a non-object JSON body", async () => {
    const request = new Request("http://localhost/api/test", {
      method: "POST",
      body: JSON.stringify(["bad"]),
      headers: { "Content-Type": "application/json" },
    });

    await expect(readJsonObject(request)).rejects.toMatchObject<RouteError>({
      status: 400,
      message: "Request body must be a JSON object.",
    });
  });

  it("trims optional and required strings", () => {
    const body = { title: " Hello ", empty: "   " };

    expect(readOptionalTrimmedString(body, "title")).toBe("Hello");
    expect(readOptionalTrimmedString(body, "empty")).toBeUndefined();
    expect(readRequiredTrimmedString(body, "title")).toBe("Hello");
  });

  it("rejects an invalid array field", () => {
    expect(() => readOptionalArray({ images: "bad" }, "images")).toThrowError(RouteError);
  });

  it("serializes RouteError into a response", async () => {
    const route = handleJsonRoute(async () => {
      throw new RouteError(418, "Teapot");
    });

    const response = await route(new Request("http://localhost/api/test"));

    expect(response.status).toBe(418);
    await expect(response.json()).resolves.toEqual({ error: "Teapot" });
  });

  it("converts aborted fetches into a timeout RouteError", async () => {
    vi.useFakeTimers();

    const fetchMock = vi.fn((_input: string | URL, init?: RequestInit) => {
      return new Promise<Response>((_resolve, reject) => {
        const signal = init?.signal;

        signal?.addEventListener("abort", () => {
          const error = new Error("aborted");
          error.name = "AbortError";
          reject(error);
        });
      });
    });

    vi.stubGlobal("fetch", fetchMock);

    const pending = fetchWithTimeout("http://localhost/slow", {
      timeoutMs: 10,
      timeoutMessage: "Timed out",
    });
    const assertion = expect(pending).rejects.toMatchObject<RouteError>({
      status: 504,
      message: "Timed out",
    });

    await vi.advanceTimersByTimeAsync(10);

    await assertion;
  });
});
