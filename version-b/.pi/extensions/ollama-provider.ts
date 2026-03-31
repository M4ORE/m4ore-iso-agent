/**
 * Ollama Local Provider Extension
 *
 * Registers Ollama as an LLM provider for ISO Agent.
 * Configurable via environment variables.
 *
 * Ported from star-pi-mono-try, adapted for ISO Agent.
 */

import type { ExtensionAPI } from "@mariozechner/pi-coding-agent";

export default function (pi: ExtensionAPI) {
	pi.registerProvider("ollama", {
		baseUrl: process.env.OLLAMA_BASE_URL || "http://localhost:11434/v1",
		apiKey: "ollama",
		api: "openai-completions",

		models: [
			{
				id: process.env.OLLAMA_MODEL || "qwen3:8b",
				name: `${process.env.OLLAMA_MODEL || "qwen3:8b"} (Local)`,
				reasoning: true,
				input: ["text"],
				cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
				contextWindow: 32768,
				maxTokens: 8192,
				compat: {
					supportsDeveloperRole: false,
					supportsReasoningEffort: false,
					supportsUsageInStreaming: false,
					thinkingFormat: "qwen",
				} as any,
			},
		],
	});
}
