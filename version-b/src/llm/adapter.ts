/**
 * BYOK LLM adapter — unified OpenAI-compatible endpoint.
 * Users set LLM_BASE_URL + LLM_API_KEY + LLM_MODEL to connect
 * any OpenAI-compatible API (Ollama, OpenAI, Groq, Together, etc.)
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
  baseUrl: string;
  apiKey: string;
  model: string;
}

export function loadConfig(): LLMConfig {
  return {
    baseUrl: process.env.LLM_BASE_URL || "http://localhost:11434/v1",
    apiKey: process.env.LLM_API_KEY || "ollama",
    model: process.env.LLM_MODEL || "qwen3:8b",
  };
}

export async function chat(
  messages: LLMMessage[],
  config?: LLMConfig
): Promise<LLMResponse> {
  const cfg = config || loadConfig();

  const res = await fetch(`${cfg.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${cfg.apiKey}`,
    },
    body: JSON.stringify({
      model: cfg.model,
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
