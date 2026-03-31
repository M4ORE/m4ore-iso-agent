/**
 * File Watcher Extension
 *
 * Monitors QMS document folders for changes using chokidar.
 * Triggers compliance checks and dashboard updates on file changes.
 * Core component of the ISO Core (daemon mode).
 */

import { Type } from "@mariozechner/pi-ai";
import type { ExtensionAPI } from "@mariozechner/pi-coding-agent";
import { watch, type FSWatcher } from "chokidar";
import * as path from "node:path";
import * as fs from "node:fs";

interface WatchEvent {
  type: "add" | "change" | "unlink";
  path: string;
  timestamp: string;
}

let watcher: FSWatcher | null = null;
const eventLog: WatchEvent[] = [];
const MAX_LOG_SIZE = 100;

export default function (pi: ExtensionAPI) {
  // Tool: start_watcher
  pi.registerTool({
    name: "start_file_watcher",
    label: "Start File Watcher",
    description:
      "Start watching a directory for QMS document changes. Reports new, modified, and deleted files.",
    promptSnippet: "start_file_watcher - Monitor a folder for document changes",
    promptGuidelines: [
      "Use when setting up ISO Core continuous monitoring mode.",
      "Watch paths should contain QMS documents (.md, .yaml, .pdf, .docx).",
      "Check events with get_file_events after starting.",
    ],
    parameters: Type.Object({
      watch_path: Type.String({
        description: "Directory path to watch for changes",
      }),
      extensions: Type.Optional(
        Type.Array(Type.String(), {
          description: "File extensions to watch (default: .md, .yaml, .pdf, .docx)",
        })
      ),
    }),

    async execute(_toolCallId, params, _signal, _onUpdate, _ctx) {
      const { watch_path, extensions } = params as {
        watch_path: string;
        extensions?: string[];
      };

      const resolvedPath = path.resolve(watch_path);

      if (!fs.existsSync(resolvedPath)) {
        return {
          content: [
            {
              type: "text" as const,
              text: `Directory not found: ${resolvedPath}`,
            },
          ],
        };
      }

      // Stop existing watcher
      if (watcher) {
        await watcher.close();
      }

      const exts = extensions || [".md", ".yaml", ".yml", ".pdf", ".docx", ".xlsx"];
      const globPattern = `**/*{${exts.join(",")}}`;

      eventLog.length = 0;

      watcher = watch(path.join(resolvedPath, globPattern), {
        ignoreInitial: true,
        persistent: true,
        awaitWriteFinish: { stabilityThreshold: 500 },
      });

      watcher
        .on("add", (filePath) => {
          pushEvent({ type: "add", path: filePath, timestamp: new Date().toISOString() });
        })
        .on("change", (filePath) => {
          pushEvent({ type: "change", path: filePath, timestamp: new Date().toISOString() });
        })
        .on("unlink", (filePath) => {
          pushEvent({ type: "unlink", path: filePath, timestamp: new Date().toISOString() });
        });

      return {
        content: [
          {
            type: "text" as const,
            text: `File watcher started.\nPath: ${resolvedPath}\nExtensions: ${exts.join(", ")}\nUse get_file_events to check for changes.`,
          },
        ],
        details: { watching: resolvedPath, extensions: exts },
      };
    },
  });

  // Tool: get_file_events
  pi.registerTool({
    name: "get_file_events",
    label: "Get File Events",
    description:
      "Get recent file change events from the file watcher. Returns additions, modifications, and deletions.",
    promptSnippet: "get_file_events - Check for recent document changes",
    promptGuidelines: [
      "Use periodically to check if any QMS documents have changed.",
      "Trigger compliance checks on changed files.",
    ],
    parameters: Type.Object({
      clear: Type.Optional(
        Type.Boolean({ description: "Clear events after reading (default: true)" })
      ),
    }),

    async execute(_toolCallId, params, _signal, _onUpdate, _ctx) {
      const { clear = true } = params as { clear?: boolean };

      if (!watcher) {
        return {
          content: [
            {
              type: "text" as const,
              text: "File watcher is not running. Use start_file_watcher first.",
            },
          ],
        };
      }

      const events = [...eventLog];

      if (clear) {
        eventLog.length = 0;
      }

      if (events.length === 0) {
        return {
          content: [
            { type: "text" as const, text: "No file changes detected since last check." },
          ],
          details: { eventCount: 0 },
        };
      }

      const summary = events
        .map((e) => `[${e.type.toUpperCase()}] ${e.timestamp} — ${path.basename(e.path)}`)
        .join("\n");

      return {
        content: [
          {
            type: "text" as const,
            text: `## File Changes Detected: ${events.length}\n\n${summary}`,
          },
        ],
        details: {
          eventCount: events.length,
          added: events.filter((e) => e.type === "add").length,
          changed: events.filter((e) => e.type === "change").length,
          deleted: events.filter((e) => e.type === "unlink").length,
        },
      };
    },
  });

  // Tool: stop_watcher
  pi.registerTool({
    name: "stop_file_watcher",
    label: "Stop File Watcher",
    description: "Stop the file watcher.",
    promptSnippet: "stop_file_watcher - Stop monitoring for document changes",
    promptGuidelines: [],
    parameters: Type.Object({}),

    async execute() {
      if (watcher) {
        await watcher.close();
        watcher = null;
        return {
          content: [{ type: "text" as const, text: "File watcher stopped." }],
        };
      }
      return {
        content: [{ type: "text" as const, text: "No watcher was running." }],
      };
    },
  });
}

function pushEvent(event: WatchEvent) {
  eventLog.push(event);
  if (eventLog.length > MAX_LOG_SIZE) {
    eventLog.shift();
  }
}
