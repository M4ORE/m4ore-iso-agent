/**
 * RAG Engine — unified retrieval-augmented generation interface.
 *
 * Combines KnowledgeLoader (markdown-based) with simple keyword search.
 * For production, upgrade to vector embeddings via Ollama.
 */

import { KnowledgeLoader, type KnowledgeChunk } from "./knowledge-loader.js";
import { chat, type LLMMessage } from "../llm/adapter.js";

export interface RAGQueryOptions {
  layers?: string[];
  topK?: number;
  clauseFilter?: string[];
}

export interface RAGResult {
  chunk: KnowledgeChunk;
  score: number;
}

export class RAGEngine {
  private loader: KnowledgeLoader;
  private initialized = false;

  constructor(knowledgePath: string) {
    this.loader = new KnowledgeLoader(knowledgePath);
  }

  async initialize(): Promise<void> {
    await this.loader.loadConfig();
    // Always load ISO base layer
    await this.loader.loadLayer("iso-9001");
    this.initialized = true;
  }

  async loadIndustryPack(packId: string): Promise<void> {
    await this.loader.swapIndustryPack(packId);
  }

  async indexCustomerDocs(customerId: string, folderPath: string): Promise<number> {
    const chunks = await this.loader.loadLayer(`customer-${customerId}`);
    return chunks.length;
  }

  query(question: string, options?: RAGQueryOptions): RAGResult[] {
    const topK = options?.topK || 5;

    let results: KnowledgeChunk[];

    if (options?.clauseFilter && options.clauseFilter.length > 0) {
      // Filter by specific clauses
      results = [];
      for (const clause of options.clauseFilter) {
        results.push(...this.loader.queryByClause(clause));
      }
      // Also add keyword matches
      const keywordResults = this.loader.simpleSearch(question, topK);
      for (const r of keywordResults) {
        if (!results.some((e) => e.file === r.file && e.title === r.title)) {
          results.push(r);
        }
      }
    } else {
      results = this.loader.simpleSearch(question, topK * 2);
    }

    // Filter by layer if specified
    if (options?.layers) {
      results = results.filter((r) => options.layers!.includes(r.layerId));
    }

    // Score and rank
    const queryLower = question.toLowerCase();
    const queryTerms = queryLower.split(/\s+/).filter((t) => t.length > 1);

    const scored: RAGResult[] = results.map((chunk) => {
      const text = `${chunk.title} ${chunk.content}`.toLowerCase();
      let score = 0;
      for (const term of queryTerms) {
        score += (text.split(term).length - 1) * 2;
      }
      if (chunk.clauseRef) score += 3;
      return { chunk, score };
    });

    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  }

  buildContext(question: string, options?: RAGQueryOptions): string {
    const results = this.query(question, options);

    if (results.length === 0) {
      return "No relevant knowledge found.";
    }

    const contextParts = results.map((r) => {
      const source = r.chunk.clauseRef
        ? `[${r.chunk.file} / Clause ${r.chunk.clauseRef}]`
        : `[${r.chunk.file}]`;
      return `${source}\n${r.chunk.title}\n${r.chunk.content}`;
    });

    return contextParts.join("\n\n---\n\n");
  }

  async ask(question: string, options?: RAGQueryOptions): Promise<string> {
    const context = this.buildContext(question, options);

    const messages: LLMMessage[] = [
      {
        role: "system",
        content: `You are an ISO 9001:2015 expert assistant. Answer based on the provided knowledge context. Always cite clause references. If the context doesn't contain enough information, say so.

## Knowledge Context
${context}`,
      },
      { role: "user", content: question },
    ];

    const response = await chat(messages);
    return response.content;
  }

  getLoadedLayers(): string[] {
    return this.loader.getLoadedLayers();
  }

  isInitialized(): boolean {
    return this.initialized;
  }
}
