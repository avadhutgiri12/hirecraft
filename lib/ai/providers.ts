import { z } from "zod";
import type { AIProviderSettings } from "@/lib/store/types";

export interface AIMessage {
  role: "system" | "user";
  content: string;
}

export interface AICallOptions {
  signal?: AbortSignal;
  timeoutMs?: number;
  temperature?: number;
  maxTokens?: number;
}

export class AIProviderError extends Error {
  code: "NO_KEY" | "INVALID_KEY" | "RATE_LIMIT" | "CORS" | "TIMEOUT" | "ABORTED" | "INVALID_RESPONSE" | "PROVIDER_ERROR";
  status?: number;

  constructor(
    message: string,
    code: AIProviderError["code"],
    status?: number
  ) {
    super(message);
    this.name = "AIProviderError";
    this.code = code;
    this.status = status;
  }
}

function mapHttpError(status: number, bodyText: string, providerName: string): AIProviderError {
  if (status === 401 || status === 403) {
    return new AIProviderError(
      `Invalid or unauthorized API key for ${providerName}. Check your key in Settings.`,
      "INVALID_KEY",
      status
    );
  }
  if (status === 429) {
    return new AIProviderError(
      `${providerName} rate limit exceeded. Wait a moment and try again.`,
      "RATE_LIMIT",
      status
    );
  }
  let detail = bodyText.slice(0, 200);
  try {
    const parsed = JSON.parse(bodyText) as { error?: { message?: string }; message?: string };
    detail = parsed.error?.message || parsed.message || detail;
  } catch {
    // keep raw slice
  }
  return new AIProviderError(
    `${providerName} returned an error (${status}): ${detail || "Unknown error"}`,
    "PROVIDER_ERROR",
    status
  );
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  providerName: string,
  options?: AICallOptions
): Promise<Response> {
  const timeoutMs = options?.timeoutMs ?? 30000;
  const controller = new AbortController();
  let timedOut = false;

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const onExternalAbort = () => controller.abort();
  if (options?.signal) {
    if (options.signal.aborted) {
      clearTimeout(timer);
      throw new AIProviderError("Request cancelled.", "ABORTED");
    }
    options.signal.addEventListener("abort", onExternalAbort, { once: true });
  }

  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (error) {
    if (timedOut) {
      throw new AIProviderError(
        `${providerName} timed out after ${Math.round(timeoutMs / 1000)}s.`,
        "TIMEOUT"
      );
    }
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new AIProviderError("Request cancelled.", "ABORTED");
    }
    if (error instanceof TypeError) {
      throw new AIProviderError(
        `Network or CORS error calling ${providerName}. If using a custom endpoint, ensure it allows browser CORS requests.`,
        "CORS"
      );
    }
    throw new AIProviderError(
      error instanceof Error ? error.message : `Failed to call ${providerName}`,
      "PROVIDER_ERROR"
    );
  } finally {
    clearTimeout(timer);
    options?.signal?.removeEventListener("abort", onExternalAbort);
  }
}

async function callOpenAICompatible(
  baseUrl: string,
  provider: AIProviderSettings,
  messages: AIMessage[],
  options?: AICallOptions
): Promise<string> {
  const endpoint = `${baseUrl.replace(/\/$/, "")}/chat/completions`;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${provider.apiKey.trim()}`,
  };

  if (provider.id === "openrouter") {
    headers["HTTP-Referer"] = typeof window !== "undefined" ? window.location.origin : "https://hirecraft.app";
    headers["X-Title"] = "HireCraft";
  }

  const res = await fetchWithTimeout(
    endpoint,
    {
      method: "POST",
      headers,
      body: JSON.stringify({
        model: provider.model.trim(),
        messages,
        temperature: options?.temperature ?? 0.3,
        max_tokens: options?.maxTokens ?? 1024,
      }),
    },
    provider.name,
    options
  );

  if (!res.ok) {
    throw mapHttpError(res.status, await res.text(), provider.name);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) {
    throw new AIProviderError(`${provider.name} returned an empty response.`, "INVALID_RESPONSE");
  }
  return content;
}

async function callGemini(
  provider: AIProviderSettings,
  messages: AIMessage[],
  options?: AICallOptions
): Promise<string> {
  const model = provider.model.trim() || "gemini-2.0-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(provider.apiKey.trim())}`;

  const systemParts = messages.filter((m) => m.role === "system").map((m) => m.content).join("\n\n");
  const userPrompt = messages.filter((m) => m.role === "user").map((m) => m.content).join("\n\n");

  const body: Record<string, unknown> = {
    contents: [{ role: "user", parts: [{ text: userPrompt }] }],
    generationConfig: {
      temperature: options?.temperature ?? 0.3,
      maxOutputTokens: options?.maxTokens ?? 1024,
    },
  };

  if (systemParts) {
    body.systemInstruction = { parts: [{ text: systemParts }] };
  }

  const res = await fetchWithTimeout(
    url,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    },
    provider.name,
    options
  );

  if (!res.ok) {
    throw mapHttpError(res.status, await res.text(), provider.name);
  }

  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("").trim();
  if (!text) {
    throw new AIProviderError("Google Gemini returned an empty response.", "INVALID_RESPONSE");
  }
  return text;
}

async function callAnthropic(
  provider: AIProviderSettings,
  messages: AIMessage[],
  options?: AICallOptions
): Promise<string> {
  const systemText = messages.filter((m) => m.role === "system").map((m) => m.content).join("\n\n");
  const userMessages = messages
    .filter((m) => m.role === "user")
    .map((m) => ({ role: "user" as const, content: m.content }));

  const res = await fetchWithTimeout(
    "https://api.anthropic.com/v1/messages",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": provider.apiKey.trim(),
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({
        model: provider.model.trim(),
        max_tokens: options?.maxTokens ?? 1024,
        temperature: options?.temperature ?? 0.3,
        system: systemText || undefined,
        messages: userMessages,
      }),
    },
    provider.name,
    options
  );

  if (!res.ok) {
    throw mapHttpError(res.status, await res.text(), provider.name);
  }

  const data = (await res.json()) as {
    content?: Array<{ type?: string; text?: string }>;
  };
  const text = data.content?.find((c) => c.type === "text")?.text?.trim();
  if (!text) {
    throw new AIProviderError("Anthropic returned an empty response.", "INVALID_RESPONSE");
  }
  return text;
}

export async function callAIProvider(
  provider: AIProviderSettings,
  messages: AIMessage[],
  options?: AICallOptions
): Promise<string> {
  if (!provider.apiKey?.trim()) {
    throw new AIProviderError("Add your API key in Settings to use AI.", "NO_KEY");
  }
  if (!provider.model?.trim()) {
    throw new AIProviderError(`Please set a model ID for ${provider.name} in Settings.`, "INVALID_RESPONSE");
  }

  switch (provider.id) {
    case "gemini":
      return callGemini(provider, messages, options);
    case "openai":
      return callOpenAICompatible("https://api.openai.com/v1", provider, messages, options);
    case "groq":
      return callOpenAICompatible("https://api.groq.com/openai/v1", provider, messages, options);
    case "openrouter":
      return callOpenAICompatible("https://openrouter.ai/api/v1", provider, messages, options);
    case "anthropic":
      return callAnthropic(provider, messages, options);
    case "custom": {
      if (!provider.baseUrl?.trim()) {
        throw new AIProviderError("Please enter a Base URL for your custom endpoint.", "INVALID_RESPONSE");
      }
      return callOpenAICompatible(provider.baseUrl, provider, messages, options);
    }
    default:
      throw new AIProviderError(`Unsupported provider: ${provider.name}`, "PROVIDER_ERROR");
  }
}

export async function callAIProviderJSON<T>(
  provider: AIProviderSettings,
  messages: AIMessage[],
  schema: z.ZodType<T>,
  options?: AICallOptions
): Promise<T> {
  const raw = await callAIProvider(provider, messages, options);
  const fencedMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : raw.trim();

  const firstBrace = candidate.indexOf("{");
  const lastBrace = candidate.lastIndexOf("}");
  const jsonSlice =
    firstBrace !== -1 && lastBrace > firstBrace
      ? candidate.slice(firstBrace, lastBrace + 1)
      : candidate;

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(jsonSlice);
  } catch {
    throw new AIProviderError(
      "AI returned an unexpected format instead of valid JSON. Please try again.",
      "INVALID_RESPONSE"
    );
  }

  const validated = schema.safeParse(parsedJson);
  if (!validated.success) {
    throw new AIProviderError(
      "AI response did not match the expected structure. Please try again.",
      "INVALID_RESPONSE"
    );
  }

  return validated.data;
}

export async function testAIProviderConnection(
  provider: AIProviderSettings
): Promise<{ success: boolean; error?: string }> {
  try {
    const reply = await callAIProvider(
      provider,
      [
        { role: "system", content: "Reply with the single word OK." },
        { role: "user", content: "Connection test." },
      ],
      { maxTokens: 16, temperature: 0, timeoutMs: 15000 }
    );
    if (!reply) {
      return { success: false, error: "Empty response from provider." };
    }
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Connection failed",
    };
  }
}
