/**
 * Mock LLM for testing — returns fixed responses without needing Ollama.
 */

import type { LLMMessage, LLMResponse } from "../../src/llm/adapter.js";

export interface MockResponse {
  pattern: RegExp;
  response: string;
}

const DEFAULT_RESPONSES: MockResponse[] = [
  {
    pattern: /gap.?analysis|差距/i,
    response: JSON.stringify({
      overall_score: 65,
      clauses: {
        "4.1": { status: "partial", findings: ["Context analysis incomplete"] },
        "7.5": { status: "non_compliant", findings: ["No document control system"] },
        "9.2": { status: "non_compliant", findings: ["No internal audit conducted"] },
      },
    }),
  },
  {
    pattern: /risk|風險/i,
    response: JSON.stringify({
      risks: [
        { id: "R001", description: "Document control gap", severity: 4, likelihood: 3 },
        { id: "R002", description: "No trained auditors", severity: 3, likelihood: 4 },
      ],
    }),
  },
  {
    pattern: /compliance|合規/i,
    response: "Based on the assessment, the overall compliance score is 65%. Key gaps are in Clause 7.5 (Document Control) and Clause 9.2 (Internal Audit).",
  },
];

export function createMockChat(customResponses?: MockResponse[]) {
  const responses = customResponses || DEFAULT_RESPONSES;

  return async function mockChat(
    messages: LLMMessage[]
  ): Promise<LLMResponse> {
    const lastMsg = messages[messages.length - 1];
    const content = lastMsg?.content || "";

    for (const resp of responses) {
      if (resp.pattern.test(content)) {
        return {
          content: resp.response,
          usage: { inputTokens: content.length, outputTokens: resp.response.length },
        };
      }
    }

    return {
      content: "I can help with ISO 9001 compliance questions. Please be more specific.",
      usage: { inputTokens: content.length, outputTokens: 50 },
    };
  };
}
