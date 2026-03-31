/**
 * Compute-agnostic LLM adapter.
 * Supports Ollama, Anthropic, OpenAI via unified interface.
 * Provider selected by LLM_PROVIDER env var.
 */

export interface LLMMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface LLMResponse {
  content: string;
  usage?: { inputTokens: number; outputTokens: number };
}

export interface LLMConfig {
  provider: "ollama" | "anthropic" | "openai";
  baseUrl: string;
  apiKey: string;
  model: string;
}

export function loadConfig(): LLMConfig {
  const provider = (process.env.LLM_PROVIDER || "ollama") as LLMConfig["provider"];

  switch (provider) {
    case "ollama":
      return {
        provider,
        baseUrl: process.env.OLLAMA_BASE_URL || "http://localhost:11434/v1",
        apiKey: "ollama",
        model: process.env.OLLAMA_MODEL || "qwen3:8b",
      };
    case "anthropic":
      return {
        provider,
        baseUrl: "https://api.anthropic.com/v1",
        apiKey: process.env.ANTHROPIC_API_KEY || "",
        model: process.env.ANTHROPIC_MODEL || "claude-sonnet-4-20250514",
      };
    case "openai":
      return {
        provider,
        baseUrl: "https://api.openai.com/v1",
        apiKey: process.env.OPENAI_API_KEY || "",
        model: process.env.OPENAI_MODEL || "gpt-4o",
      };
    default:
      throw new Error(`Unknown LLM_PROVIDER: ${provider}`);
  }
}

export async function chat(
  messages: LLMMessage[],
  config?: LLMConfig
): Promise<LLMResponse> {
  const cfg = config || loadConfig();

  if (cfg.provider === "anthropic") {
    return chatAnthropic(messages, cfg);
  }

  // Ollama and OpenAI both use OpenAI-compatible API
  return chatOpenAICompat(messages, cfg);
}

async function chatOpenAICompat(
  messages: LLMMessage[],
  config: LLMConfig
): Promise<LLMResponse> {
  const res = await fetch(`${config.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      messages,
      temperature: 0.3,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`LLM API error (${res.status}): ${text}`);
  }

  const data = await res.json();
  return {
    content: data.choices?.[0]?.message?.content || "",
    usage: data.usage
      ? {
          inputTokens: data.usage.prompt_tokens || 0,
          outputTokens: data.usage.completion_tokens || 0,
        }
      : undefined,
  };
}

async function chatAnthropic(
  messages: LLMMessage[],
  config: LLMConfig
): Promise<LLMResponse> {
  const systemMsg = messages.find((m) => m.role === "system");
  const chatMsgs = messages.filter((m) => m.role !== "system");

  const body: Record<string, unknown> = {
    model: config.model,
    max_tokens: 8192,
    messages: chatMsgs.map((m) => ({
      role: m.role,
      content: m.content,
    })),
  };
  if (systemMsg) {
    body.system = systemMsg.content;
  }

  const res = await fetch(`${config.baseUrl}/messages`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": config.apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Anthropic API error (${res.status}): ${text}`);
  }

  const data = await res.json();
  const content =
    data.content
      ?.filter((c: any) => c.type === "text")
      .map((c: any) => c.text)
      .join("") || "";

  return {
    content,
    usage: data.usage
      ? {
          inputTokens: data.usage.input_tokens || 0,
          outputTokens: data.usage.output_tokens || 0,
        }
      : undefined,
  };
}
