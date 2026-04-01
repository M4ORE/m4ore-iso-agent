#!/usr/bin/env tsx
/**
 * CLI for QMS document generation.
 *
 * Usage:
 *   npm run generate -- --type gap-analysis --context "A manufacturing company..."
 *   npm run generate -- --type procedure --clauses 7.5 --industry manufacturing
 *   npm run generate -- --types   (list supported types)
 */

import "dotenv/config";
import * as path from "node:path";
import * as fs from "node:fs";
import { fileURLToPath } from "node:url";
import Database from "better-sqlite3";
import { RAGEngine } from "./rag/rag-engine.js";
import { chat } from "./llm/adapter.js";
import { SQLiteStore } from "./storage/sqlite-store.js";
import { DocGenerator, DOC_TYPES, DocStore } from "./generator/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function parseArgs(args: string[]): Record<string, string> {
  const result: Record<string, string> = {};
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith("--")) {
      const key = arg.slice(2);
      const next = args[i + 1];
      if (next && !next.startsWith("--")) {
        result[key] = next;
        i++;
      } else {
        result[key] = "true";
      }
    }
  }
  return result;
}

function printUsage(): void {
  console.log(`
ISO AI Agent — QMS Document Generator CLI

Usage:
  npm run generate -- --type <doc-type> --context "<organization context>"

Options:
  --type       Document type (required, see --types)
  --context    Organization context string (required)
  --clauses    Target ISO clauses, comma-separated (e.g. "4.1,7.5")
  --industry   Industry knowledge pack (manufacturing|it-services|medical-device)
  --scope      Generation scope description
  --extra      Additional instructions for the LLM
  --types      List supported document types
  --help       Show this help message

Examples:
  npm run generate -- --type gap-analysis --context "50-person automotive parts manufacturer"
  npm run generate -- --type procedure --context "IT services company" --clauses 7.5
  npm run generate -- --type risk-assessment --context "Medical device startup" --industry medical-device
`);
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));

  if (args.help) {
    printUsage();
    return;
  }

  if (args.types) {
    console.log("Supported document types:");
    for (const t of DOC_TYPES) {
      console.log(`  - ${t}`);
    }
    return;
  }

  if (!args.type) {
    console.error("Error: --type is required. Use --types to see options, --help for usage.");
    process.exit(1);
  }

  if (!args.context) {
    console.error("Error: --context is required. Provide your organization description.");
    process.exit(1);
  }

  // Initialize
  const sharedPath = path.resolve(__dirname, "../../shared");
  const knowledgePath = path.resolve(sharedPath, "knowledge");
  const dbPath = process.env.SQLITE_PATH || "./data/db/metrics.sqlite";
  const generatedDir = path.resolve(__dirname, "../data/generated");

  console.log("Initializing RAG engine...");
  const rag = new RAGEngine(knowledgePath);
  await rag.initialize();

  if (args.industry) {
    console.log(`Loading industry pack: ${args.industry}`);
    await rag.loadIndustryPack(`industry-${args.industry}`);
  }

  const store = new SQLiteStore(dbPath);
  const storeDb = (store as any).db as Database.Database;
  const docStore = new DocStore(storeDb, generatedDir);

  const generator = new DocGenerator({
    ragEngine: rag,
    chatFn: chat,
    docStore,
    sharedPath,
  });

  // Build request
  const request = {
    docType: args.type,
    organizationContext: args.context,
    targetClauses: args.clauses?.split(",").map((c) => c.trim()),
    industryPack: args.industry,
    scope: args.scope,
    additionalInstructions: args.extra,
  };

  console.log(`\nGenerating ${args.type}...`);
  console.log(`  Context: ${args.context.slice(0, 80)}${args.context.length > 80 ? "..." : ""}`);

  try {
    const result = await generator.generate(request);

    console.log(`\n✅ Document generated successfully!`);
    console.log(`  ID: ${result.id}`);
    console.log(`  Type: ${result.docType}`);
    console.log(`  Status: ${result.metadata.status}`);
    console.log(`  Clauses: ${result.metadata.clauses.join(", ") || "all"}`);
    if (result.usage) {
      console.log(`  Tokens: ${result.usage.inputTokens} in / ${result.usage.outputTokens} out`);
    }

    const filePath = path.join(generatedDir, result.docType, `${result.id}.md`);
    console.log(`  File: ${filePath}`);
    console.log(`\n--- Preview (first 500 chars) ---\n`);

    // Show preview (skip frontmatter)
    const lines = result.content.split("\n");
    let inFrontmatter = false;
    let preview = "";
    for (const line of lines) {
      if (line.trim() === "---") {
        inFrontmatter = !inFrontmatter;
        continue;
      }
      if (!inFrontmatter) {
        preview += line + "\n";
        if (preview.length > 500) break;
      }
    }
    console.log(preview.trim());
    console.log("\n--- End preview ---");
  } catch (err: any) {
    console.error(`\n❌ Generation failed: ${err.message}`);
    process.exit(1);
  }

  store.close();
}

main();
