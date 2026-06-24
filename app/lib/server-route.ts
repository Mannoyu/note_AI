import "server-only";

type JsonObject = Record<string, unknown>;

export class RouteError extends Error {
  readonly status: number;

  constructor(status: number, message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "RouteError";
    this.status = status;
  }
}

export function handleJsonRoute<TBody>(
  handler: (request: Request) => Promise<TBody>,
  options?: { unexpectedErrorMessage?: string }
) {
  return async (request: Request) => {
    try {
      return Response.json(await handler(request));
    } catch (error) {
      return toErrorResponse(error, options?.unexpectedErrorMessage);
    }
  };
}

export async function readJsonObject(request: Request): Promise<JsonObject> {
  let body: unknown;

  try {
    body = await request.json();
  } catch (error) {
    throw new RouteError(400, "Request body must be valid JSON.", { cause: error });
  }

  if (!isRecord(body)) {
    throw new RouteError(400, "Request body must be a JSON object.");
  }

  return body;
}

export function readOptionalString(body: JsonObject, key: string): string | undefined {
  const value = body[key];

  if (value === undefined || value === null) {
    return undefined;
  }

  if (typeof value !== "string") {
    throw new RouteError(400, `Field "${key}" must be a string.`);
  }

  return value;
}

export function readOptionalTrimmedString(body: JsonObject, key: string): string | undefined {
  const value = readOptionalString(body, key)?.trim();
  return value ? value : undefined;
}

export function readRequiredTrimmedString(
  body: JsonObject,
  key: string,
  missingMessage = `Field "${key}" cannot be empty.`
): string {
  const value = readOptionalTrimmedString(body, key);

  if (!value) {
    throw new RouteError(400, missingMessage);
  }

  return value;
}

export function readOptionalArray(body: JsonObject, key: string): unknown[] | undefined {
  const value = body[key];

  if (value === undefined || value === null) {
    return undefined;
  }

  if (!Array.isArray(value)) {
    throw new RouteError(400, `Field "${key}" must be an array.`);
  }

  return value;
}

export async function fetchWithTimeout(
  input: string | URL,
  init: RequestInit & { timeoutMs?: number; timeoutMessage?: string } = {}
): Promise<Response> {
  const {
    timeoutMs = 60_000,
    timeoutMessage = "Upstream request timed out. Please try again.",
    ...requestInit
  } = init;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(input, { ...requestInit, signal: controller.signal });
  } catch (error) {
    if (isAbortError(error)) {
      throw new RouteError(504, timeoutMessage, { cause: error });
    }

    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

export function isRecord(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function toErrorResponse(error: unknown, unexpectedErrorMessage?: string): Response {
  if (error instanceof RouteError) {
    return Response.json({ error: error.message }, { status: error.status });
  }

  const detail = error instanceof Error && error.message ? error.message : "Please try again later.";
  const message = unexpectedErrorMessage ? `${unexpectedErrorMessage}: ${detail}` : detail;

  return Response.json({ error: message }, { status: 500 });
}

function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === "AbortError";
}
