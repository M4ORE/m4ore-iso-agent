import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { loadConfig } from "./adapter.js";

describe("LLM Adapter — loadConfig", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("returns Ollama defaults when no env vars set", () => {
    delete process.env.LLM_BASE_URL;
    delete process.env.LLM_API_KEY;
    delete process.env.LLM_MODEL;

    const config = loadConfig();
    expect(config.baseUrl).toBe("http://localhost:11434/v1");
    expect(config.apiKey).toBe("ollama");
    expect(config.model).toBe("qwen3:8b");
  });

  it("reads custom env vars for BYOK", () => {
    process.env.LLM_BASE_URL = "https://api.groq.com/openai/v1";
    process.env.LLM_API_KEY = "gsk_test123";
    process.env.LLM_MODEL = "llama-3.3-70b-versatile";

    const config = loadConfig();
    expect(config.baseUrl).toBe("https://api.groq.com/openai/v1");
    expect(config.apiKey).toBe("gsk_test123");
    expect(config.model).toBe("llama-3.3-70b-versatile");
  });

  it("config has no provider field (unified endpoint)", () => {
    const config = loadConfig();
    expect(config).not.toHaveProperty("provider");
  });
});
