import { afterEach, describe, expect, it, vi } from "vitest";
import {
  callDeepSeekJson,
  parseQuizResponse,
  parseSummarizeResponse,
} from "@/app/lib/server-deepseek";
import { RouteError } from "@/app/lib/server-route";

describe("server-deepseek", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("parses summary payloads", () => {
    expect(parseSummarizeResponse({ summary: "Summary", supplement: "Supplement" })).toEqual({
      summary: "Summary",
      supplement: "Supplement",
    });
  });

  it("rejects empty summary payloads", () => {
    expect(() => parseSummarizeResponse({ summary: " ", supplement: "" })).toThrowError(RouteError);
  });

  it("parses quiz payloads and normalizes missing ids", () => {
    const result = parseQuizResponse({
      quiz: [
        {
          type: "choice",
          question: "Question 1",
          options: [" A ", "B", " ", "C"],
          answer: "Answer 1",
        },
        {
          id: "q2",
          type: "qa",
          question: "Question 2",
          answer: "Answer 2",
        },
      ],
    });

    expect(result).toEqual({
      quiz: [
        {
          id: "q1",
          type: "choice",
          question: "Question 1",
          options: ["A", "B", "C"],
          answer: "Answer 1",
        },
        {
          id: "q2",
          type: "qa",
          question: "Question 2",
          answer: "Answer 2",
        },
      ],
    });
  });

  it("calls DeepSeek and parses fenced JSON responses", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: '```json\n{"summary":"A","supplement":"B"}\n```',
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      )
    );

    await expect(
      callDeepSeekJson({
        apiKey: "test-key",
        systemPrompt: "system",
        userPrompt: "user",
        parse: parseSummarizeResponse,
      })
    ).resolves.toEqual({
      summary: "A",
      supplement: "B",
    });
  });

  it("exposes upstream API error messages", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ error: { message: "bad key" } }), {
          status: 401,
          headers: { "Content-Type": "application/json" },
        })
      )
    );

    await expect(
      callDeepSeekJson({
        apiKey: "test-key",
        systemPrompt: "system",
        userPrompt: "user",
        parse: parseSummarizeResponse,
      })
    ).rejects.toMatchObject<RouteError>({
      status: 502,
      message: "DeepSeek API (401): bad key",
    });
  });
});
