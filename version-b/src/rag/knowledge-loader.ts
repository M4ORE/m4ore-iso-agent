/**
 * Knowledge Loader — manages the 3-layer swappable RAG knowledge base.
 *
 * Layer 1: ISO 9001 (fixed)
 * Layer 2: Industry packs (swappable)
 * Layer 3: Customer-specific (dynamic)
 */

import * as fs from "node:fs";
import * as path from "node:path";
import matter from "gray-matter";

export interface KnowledgeLayer {
  id: string;
  name: string;
  path: string;
  type: "fixed" | "swappable" | "dynamic";
  format: string;
  files?: string[];
  auto_index?: boolean;
}

export interface KnowledgeConfig {
  version: string;
  description: string;
  layers: KnowledgeLayer[];
}

export interface KnowledgeChunk {
  layerId: string;
  file: string;
  title: string;
  content: string;
  metadata: Record<string, unknown>;
  clauseRef?: string;
}

export class KnowledgeLoader {
  private config: KnowledgeConfig | null = null;
  private loadedLayers: Map<string, KnowledgeChunk[]> = new Map();
  private basePath: string;

  constructor(basePath: string) {
    this.basePath = basePath;
  }

  async loadConfig(configPath?: string): Promise<KnowledgeConfig> {
    const cfgPath =
      configPath || path.join(this.basePath, "knowledge-config.yaml");
    const content = fs.readFileSync(cfgPath, "utf-8");
    const parsed = matter(content);
    // knowledge-config.yaml is pure YAML, not frontmatter
    // Use a simple YAML approach
    this.config = parseSimpleYaml(content);
    return this.config;
  }

  async loadLayer(layerId: string): Promise<KnowledgeChunk[]> {
    if (!this.config) {
      await this.loadConfig();
    }

    const layer = this.config!.layers.find((l) => l.id === layerId);
    if (!layer) {
      throw new Error(`Knowledge layer not found: ${layerId}`);
    }

    const layerPath = path.resolve(this.basePath, layer.path);
    if (!fs.existsSync(layerPath)) {
      return [];
    }

    const chunks: KnowledgeChunk[] = [];
    const files = layer.files
      ? layer.files.map((f) => path.join(layerPath, f))
      : listMarkdownFiles(layerPath);

    for (const filePath of files) {
      if (!fs.existsSync(filePath)) continue;

      const raw = fs.readFileSync(filePath, "utf-8");
      const { data: frontmatter, content } = matter(raw);

      // Split into sections by ## headings for finer-grained retrieval
      const sections = splitBySections(content);

      for (const section of sections) {
        chunks.push({
          layerId: layer.id,
          file: path.basename(filePath),
          title: section.title,
          content: section.content,
          metadata: frontmatter,
          clauseRef: extractClauseRef(section.title, filePath),
        });
      }
    }

    this.loadedLayers.set(layerId, chunks);
    return chunks;
  }

  async unloadLayer(layerId: string): Promise<void> {
    this.loadedLayers.delete(layerId);
  }

  async swapIndustryPack(packId: string): Promise<KnowledgeChunk[]> {
    // Unload all swappable layers
    for (const [id, _] of this.loadedLayers) {
      const layer = this.config?.layers.find((l) => l.id === id);
      if (layer?.type === "swappable") {
        this.loadedLayers.delete(id);
      }
    }
    // Load the new pack
    return this.loadLayer(packId);
  }

  getLoadedLayers(): string[] {
    return [...this.loadedLayers.keys()];
  }

  getAllChunks(layerIds?: string[]): KnowledgeChunk[] {
    const chunks: KnowledgeChunk[] = [];
    for (const [id, layerChunks] of this.loadedLayers) {
      if (!layerIds || layerIds.includes(id)) {
        chunks.push(...layerChunks);
      }
    }
    return chunks;
  }

  queryByClause(clauseRef: string): KnowledgeChunk[] {
    const all = this.getAllChunks();
    return all.filter(
      (c) =>
        c.clauseRef?.startsWith(clauseRef) ||
        c.content.includes(clauseRef) ||
        c.title.includes(clauseRef)
    );
  }

  simpleSearch(query: string, topK: number = 5): KnowledgeChunk[] {
    const all = this.getAllChunks();
    const queryLower = query.toLowerCase();
    const queryTerms = queryLower.split(/\s+/).filter((t) => t.length > 1);

    const scored = all.map((chunk) => {
      const text = `${chunk.title} ${chunk.content}`.toLowerCase();
      let score = 0;
      for (const term of queryTerms) {
        const matches = text.split(term).length - 1;
        score += matches;
      }
      // Boost for clause reference matches
      if (chunk.clauseRef && queryTerms.some((t) => chunk.clauseRef!.includes(t))) {
        score += 5;
      }
      return { chunk, score };
    });

    return scored
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, topK)
      .map((s) => s.chunk);
  }
}

// Helpers

function listMarkdownFiles(dirPath: string): string[] {
  if (!fs.existsSync(dirPath)) return [];
  return fs
    .readdirSync(dirPath)
    .filter((f) => f.endsWith(".md"))
    .map((f) => path.join(dirPath, f))
    .sort();
}

function splitBySections(
  content: string
): { title: string; content: string }[] {
  const lines = content.split("\n");
  const sections: { title: string; content: string }[] = [];
  let currentTitle = "Introduction";
  let currentContent: string[] = [];

  for (const line of lines) {
    const headingMatch = line.match(/^#{1,3}\s+(.+)/);
    if (headingMatch) {
      if (currentContent.length > 0) {
        sections.push({
          title: currentTitle,
          content: currentContent.join("\n").trim(),
        });
      }
      currentTitle = headingMatch[1];
      currentContent = [];
    } else {
      currentContent.push(line);
    }
  }

  if (currentContent.length > 0) {
    sections.push({
      title: currentTitle,
      content: currentContent.join("\n").trim(),
    });
  }

  return sections.filter((s) => s.content.length > 0);
}

function extractClauseRef(title: string, filePath: string): string | undefined {
  // Extract clause reference from title like "4.1 Understanding..."
  const match = title.match(/(\d+\.\d+(?:\.\d+)?)/);
  if (match) return match[1];

  // Or from filename like "clause-4.md"
  const fileMatch = path.basename(filePath).match(/clause-(\d+)/);
  if (fileMatch) return fileMatch[1];

  return undefined;
}

function parseSimpleYaml(content: string): KnowledgeConfig {
  // Simple YAML parser for knowledge-config.yaml
  // In production, use a proper YAML library
  // For now, extract the structure we need
  const config: KnowledgeConfig = {
    version: "1.0",
    description: "",
    layers: [],
  };

  const versionMatch = content.match(/version:\s*"?([^"\n]+)"?/);
  if (versionMatch) config.version = versionMatch[1].trim();

  const descMatch = content.match(/description:\s*"?([^"\n]+)"?/);
  if (descMatch) config.description = descMatch[1].trim();

  // Extract layers using regex (simplified)
  const layerBlocks = content.split(/\n\s+-\s+id:/);
  for (let i = 1; i < layerBlocks.length; i++) {
    const block = "id:" + layerBlocks[i];
    const layer: KnowledgeLayer = {
      id: extractField(block, "id") || "",
      name: extractField(block, "name") || "",
      path: extractField(block, "path") || "",
      type: (extractField(block, "type") || "fixed") as KnowledgeLayer["type"],
      format: extractField(block, "format") || "markdown",
      auto_index: extractField(block, "auto_index") === "true",
    };

    // Extract files list
    const filesMatch = block.match(/files:\s*\n((?:\s+-\s+.+\n?)+)/);
    if (filesMatch) {
      layer.files = filesMatch[1]
        .split("\n")
        .map((l) => l.replace(/^\s+-\s+/, "").trim())
        .filter((l) => l.length > 0);
    }

    if (layer.id) {
      config.layers.push(layer);
    }
  }

  return config;
}

function extractField(block: string, field: string): string | undefined {
  const match = block.match(new RegExp(`${field}:\\s*"?([^"\\n]+)"?`));
  return match ? match[1].trim() : undefined;
}
