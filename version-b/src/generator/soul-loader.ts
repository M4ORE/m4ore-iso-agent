/**
 * Loads soul.md files from shared/souls/.
 * Extracts identity, expertise, and behavioral rules.
 */

import * as fs from "node:fs";
import * as path from "node:path";
import matter from "gray-matter";
import type { SoulDefinition } from "./types.js";

/**
 * Load a soul definition from shared/souls/{soulName}.md
 */
export function loadSoul(sharedPath: string, soulName: string): SoulDefinition {
  const soulPath = path.join(sharedPath, "souls", `${soulName}.md`);

  if (!fs.existsSync(soulPath)) {
    throw new Error(`Soul not found: ${soulName} (expected at ${soulPath})`);
  }

  const raw = fs.readFileSync(soulPath, "utf-8");
  const { data, content } = matter(raw);

  // Extract the Identity section (first major content section)
  const identity = extractIdentitySection(content);

  return {
    name: data.name || soulName,
    identity,
    fullContent: content,
  };
}

/**
 * Load multiple souls and combine their content.
 */
export function loadSouls(sharedPath: string, soulNames: string[]): SoulDefinition[] {
  return soulNames.map((name) => loadSoul(sharedPath, name));
}

/**
 * Extract the Identity + Expertise + Behavioral Rules sections.
 * These are the core persona content needed for prompt assembly.
 */
function extractIdentitySection(content: string): string {
  const lines = content.split("\n");
  const sections: string[] = [];
  let capturing = false;
  const targetSections = ["identity", "expertise", "behavioral rules"];

  let currentSection: string[] = [];
  let currentLevel = 0;

  for (const line of lines) {
    const headingMatch = line.match(/^(#{1,6})\s+(.*)$/);

    if (headingMatch) {
      const level = headingMatch[1].length;
      const title = headingMatch[2].toLowerCase();

      // Save previous section if we were capturing a target
      if (capturing && currentSection.length > 0) {
        sections.push(currentSection.join("\n").trim());
        currentSection = [];
      }

      // Check if this heading is a target section
      capturing = targetSections.some((t) => title.includes(t));
      currentLevel = level;

      if (capturing) {
        currentSection.push(line);
      }
      continue;
    }

    if (capturing) {
      currentSection.push(line);
    }
  }

  // Push last section
  if (capturing && currentSection.length > 0) {
    sections.push(currentSection.join("\n").trim());
  }

  return sections.join("\n\n");
}
