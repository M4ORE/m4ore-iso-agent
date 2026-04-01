/**
 * Loads and parses SKILL.md files from shared/skills/.
 * Extracts YAML frontmatter, EXECUTE section, and Output Format section.
 */

import * as fs from "node:fs";
import * as path from "node:path";
import matter from "gray-matter";
import type { SkillDefinition } from "./types.js";

/**
 * Load a skill definition from shared/skills/{skillName}/SKILL.md
 */
export function loadSkill(sharedPath: string, skillName: string): SkillDefinition {
  const skillPath = path.join(sharedPath, "skills", skillName, "SKILL.md");

  if (!fs.existsSync(skillPath)) {
    throw new Error(`Skill not found: ${skillName} (expected at ${skillPath})`);
  }

  const raw = fs.readFileSync(skillPath, "utf-8");
  const { data, content } = matter(raw);

  return {
    name: data.name || skillName,
    description: data.description || "",
    version: data.version || "1.0",
    isoClauses: (data.iso_clauses || []).map(String),
    triggers: data.triggers || [],
    input: data.input || "",
    output: data.output || "",
    souls: data.souls || [],
    workflow: data.workflow || "PLAN -> REVIEW -> EXECUTE",
    executeSection: extractSection(content, "EXECUTE", "3. EXECUTE"),
    outputFormatSection: extractSection(content, "Output Format"),
    fullContent: content,
  };
}

/**
 * Extract a markdown section by heading text.
 * Searches for ## or ### headings containing the keyword.
 */
function extractSection(content: string, ...keywords: string[]): string {
  const lines = content.split("\n");
  let capturing = false;
  let capturedLevel = 0;
  const result: string[] = [];

  for (const line of lines) {
    const headingMatch = line.match(/^(#{1,6})\s+(.*)$/);

    if (headingMatch) {
      const level = headingMatch[1].length;
      const title = headingMatch[2];

      if (capturing) {
        // Stop capturing if we hit a heading at same or higher level
        if (level <= capturedLevel) break;
      }

      if (!capturing) {
        const matchesKeyword = keywords.some(
          (kw) => title.toLowerCase().includes(kw.toLowerCase())
        );
        if (matchesKeyword) {
          capturing = true;
          capturedLevel = level;
          continue; // Skip the heading line itself
        }
      }
    }

    if (capturing) {
      result.push(line);
    }
  }

  return result.join("\n").trim();
}
