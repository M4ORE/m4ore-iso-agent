# ISO AI Agent Application

Production-grade, edge-first ISO 9001 AI Agent with two versions:

- **Version A** — Lightweight, pure Markdown-driven (soul.md + user.md + SKILL.md)
- **Version B** — pi-mono based with Web API, Dashboard, and RAG engine

## Quick Start

### Version A (Claude Code)

```bash
# Open in Claude Code
cd version-a
# Agent loads CLAUDE.md automatically
# Fill in user.md with your organization info
# Ask the agent to run any workflow (e.g., "Run gap analysis")
```

### Version B (Web App)

```bash
cd version-b
npm install
cp .env.example .env   # Edit LLM provider settings

# Start web server + dashboard
npm run dev             # http://localhost:3000

# Run tests
npm test
```

## Architecture

```
m4ore-iso-try/
  shared/               # Shared by both versions
    souls/              # 11 agent role definitions
    skills/             # 16 SKILL.md modules
    knowledge/          # 3-layer RAG knowledge base (ISO + Industry + Customer)
    user-examples/      # Per-persona user.md examples

  version-a/            # Lightweight (Claude Code)
    CLAUDE.md           # Agent bootstrap
    user.md             # Organization context template
    workflows/          # Per-persona workflow guides

  version-b/            # pi-mono + Web API
    .pi/extensions/     # ollama-provider, privacy-guard, iso-tools
    src/                # TypeScript source
      llm/              # Compute-agnostic LLM adapter
      rag/              # Knowledge loader + RAG engine
      storage/          # SQLite metrics store
      tools/            # Compliance scorer, etc.
      dashboard/        # Web UI
      server.ts         # Hono HTTP server
    tests/              # Vitest tests

  workshop/             # Workshop/sharing materials
  docs/                 # Plan and design documents
```

## Four Personas

| Persona | Description | Key Skills |
|---------|-------------|-----------|
| **Consultant** | Coach organizations, gap analysis, workshops | gap-analysis, training-plan |
| **Auditee** | Implement ISO, build QMS, prepare certification | document-review, risk-assessment |
| **Auditor** | Execute internal audits, track CAPA | internal-audit, evidence-collector |
| **ISO Core** | 24/7 autonomous monitoring (virtual QMR) | context-monitor, metrics-calculator |

## Tech Stack

- **Language:** TypeScript ESM
- **LLM:** Compute-agnostic (Ollama / Anthropic / OpenAI)
- **Server:** Hono
- **Database:** SQLite (better-sqlite3)
- **Tests:** Vitest
- **Agent:** pi-mono (@mariozechner/pi-coding-agent)

## License

MIT
