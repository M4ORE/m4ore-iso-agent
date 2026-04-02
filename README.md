# ISO AI Agent

> Edge-first, Production-grade ISO 9001 AI Agent Application
>
> Virtual Document Center / Virtual Auditor / Virtual Consultant

**[繁體中文](README.zh-TW.md)**

---

### Why

Traditional ISO quality management faces these pain points:

- **Document chaos** — Quality teams spend 80% of their time on repetitive document work, version control is difficult
- **Context tracking gaps** — Continuous monitoring required by ISO 4.1/4.2 is rarely implemented
- **Inefficient audit process** — Internal audits are manual, evidence collection is time-consuming, CAPA tracking often breaks

ISO AI Agent transforms quality personnel from "document police" to "strategy improvers" — AI handles 80% of repetitive work.

### Roadmap

| Phase | Focus | Status |
|-------|-------|--------|
| **Phase 1** | QMS Text Generator — help consultants and companies generate ISO documents | In Progress |
| **Phase 2** | Internal Audit Assistance — audit planning, checklists, evidence, CAPA | Planned |

### Two Versions

| | Version A — Lightweight | Version B — Full |
|---|---|---|
| **Architecture** | Pure Markdown-driven | TypeScript ESM + Dashboard + RAG |
| **Tech** | soul.md + user.md + SKILL.md | Hono, Ollama/Anthropic/OpenAI, SQLite |
| **Runtime** | Zero (runs in Claude Code) | Node.js + LLM provider |
| **Use case** | Consultant on-site coaching, quick gap analysis (POC) | Organization-wide adoption, continuous monitoring |

Both versions share: **11 Soul role definitions + 16 Skill modules + 3-layer knowledge base**

### Core Design Principles

- **Edge-first** — All data stays local, LLM inference is an external service
- **Human-in-the-Loop** — Agent produces drafts, humans approve (PLAN -> REVIEW -> EXECUTE)
- **Markdown-driven** — soul.md defines roles, SKILL.md defines capabilities, user.md defines org context
- **Industry knowledge as core value** — Not generic ISO templates, but customer-specific context
- **Production-grade** — Unit tests, RAG compensation, persistent state, continuous monitoring
- **Document-aware** — Native Word/PDF/Excel handling (common QMS formats)

### Four Personas

| Persona | Description | Key Skills |
|---------|-------------|-----------|
| **Consultant** | Gap analysis, roadmaps, workshops, pre-audit simulation | gap-analysis, training-plan, management-review |
| **Auditee** | Build QMS documents, version control, risk register | document-review, document-control, risk-assessment |
| **Internal Auditor** | Audit planning, checklists, evidence collection, CAPA tracking | internal-audit, audit-checklist, evidence-collector |
| **ISO Core** | 24/7 autonomous monitoring — virtual Document Center + virtual QMR | context-monitor, metrics-calculator, file-watcher |

### 11 Souls (Agent Roles)

```
                    supervisor
                   /    |     \
                  /     |      \
     regulatory-    auditor    iso-core (daemon)
     expert        /    \      /   |    \
        |     evidence-  \   context- performance-
        |     collector   \  monitor  monitor
     risk-         |       \    |        |
     analyst  document-   document-  metrics-
        |     analyzer    controller calculator
     trainer
```

Each Soul defines: identity, expertise, behavioral rules, available skills, and RAG knowledge sources.

### RAG Three-Layer Knowledge Architecture

```
+-------------------+---------------------+------------------------+
| Layer 1: ISO      | Layer 2: Industry   | Layer 3: Customer      |
| (fixed)           | (swappable)         | (dynamic)              |
+-------------------+---------------------+------------------------+
| ISO 9001:2015     | Manufacturing       | Client procedures      |
| 10 clauses        | (PFMEA, SPC, IATF)  | Audit history          |
| Audit guidance    | IT Services         | SWOT / Risk register   |
| Risk methodology  | (SDLC, Change Mgmt) | KPI definitions        |
| Common interpret. | Medical Device      | Org structure          |
|                   | (ISO 13485, 14971)  |                        |
+-------------------+---------------------+------------------------+
| Update: rare      | Update: occasional  | Update: frequent       |
```

Even 8B quantized models can produce accurate compliance assessments with proper RAG context injection.

### 16 Skills — Full ISO Clause Coverage

| ISO Clause | Skills | Description |
|---|---|---|
| 4 Context | context-monitor, stakeholder-tracker | Internal/external issue tracking, stakeholder register |
| 5 Leadership | gap-analysis, management-review | Gap analysis + roadmap, management review I/O |
| 6 Planning | risk-assessment | Risk register + risk matrix |
| 7 Support | training-plan, document-control, document-review, evidence-collector | Training, version control, classification, evidence |
| 8 Operation | design-review, kickoff-checklist, closure-checklist | Design traceability, project lifecycle |
| 9 Evaluation | internal-audit, audit-checklist, metrics-calculator | Audit workflow, KPIs + trends |
| 10 Improvement | corrective-action | RCA + CAPA |

All skills follow: **PLAN -> REVIEW -> EXECUTE** (Agent drafts, Human confirms)

### Quick Start

#### Version A (Claude Code — Zero Runtime)

```bash
cd version-a
# Claude Code loads CLAUDE.md automatically
# 1. Fill in user.md with your organization info
# 2. Ask: "Run gap analysis for my organization"
```

#### Version B (Web App + Dashboard)

```bash
cd version-b
npm install
cp .env.example .env   # Configure LLM (BYOK — any OpenAI-compatible endpoint)

# Edit .env: set LLM_BASE_URL, LLM_API_KEY, LLM_MODEL
# Works with: Ollama, OpenAI, Groq, Together, OpenRouter, etc.

npm run dev             # http://localhost:3000
npm test                # Run tests (102 tests)
```

#### Generate Documents (CLI)

```bash
cd version-b
npm run generate -- --type gap-analysis --context "50-person automotive parts manufacturer"
npm run generate -- --type procedure --context "IT company" --clauses 7.5
npm run generate -- --types   # List all supported document types
```

#### Generate Documents (API)

```bash
# List supported types
curl http://localhost:3000/api/generate/types

# Generate a gap analysis
curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{"docType":"gap-analysis","organizationContext":"Manufacturing company with 50 employees"}'

# View generation history
curl http://localhost:3000/api/generate/history
```

#### Docker

```bash
cd version-b/docker
docker compose up       # App only — provide your own LLM endpoint
```

> **Note:** Ollama / LLM is NOT bundled. You run it separately or use a cloud API.

### Project Structure

```
m4ore-iso-agent/
├── shared/                    # Shared by both versions
│   ├── souls/                 #   11 agent role definitions
│   ├── skills/                #   16 SKILL.md modules
│   ├── knowledge/             #   3-layer RAG knowledge base
│   └── user-examples/         #   Per-persona user.md examples
│
├── version-a/                 # Lightweight (Claude Code)
│   ├── CLAUDE.md              #   Agent bootstrap
│   ├── user.md                #   Organization context template
│   └── workflows/             #   Per-persona workflow guides
│
├── version-b/                 # Full version (Web App)
│   ├── src/                   #   TypeScript ESM source
│   │   ├── generator/         #     QMS document generator (Phase 1)
│   │   ├── llm/               #     Compute-agnostic LLM adapter
│   │   ├── rag/               #     Knowledge loader + RAG engine
│   │   ├── storage/           #     SQLite metrics store
│   │   ├── tools/             #     Compliance scorer, etc.
│   │   └── dashboard/         #     Web UI (6 views)
│   ├── tests/                 #   Vitest tests
│   └── docker/                #   Docker Compose
│
├── workshop/                  # Workshop materials
│   ├── slides/                #   Presentation slides
│   ├── survey-summary/        #   Research & landscape analysis
│   └── hands-on/              #   4 hands-on labs
│
└── docs/                      # Design documents
    └── plan-v1.md             #   Architecture & development plan
```

### Tech Stack

| Component | Choice | Rationale |
|-----------|--------|-----------|
| Language | TypeScript ESM | Primary stack |
| LLM | Ollama / Anthropic / OpenAI | Compute-agnostic, not bundled |
| Web | Hono | Lightweight HTTP framework |
| Config | Markdown (soul + skill) | Portable, cross-platform |
| Database | SQLite | Zero-config, edge-friendly |
| Dashboard | Vanilla JS + Chart.js | Minimal deps |
| Tests | Vitest | ESM + TypeScript native |
| Deploy | npm start / Docker | Lightweight first |

### Status

This is an **experimental project** exploring how AI agents can assist ISO 9001 quality management systems. It serves as both a functional prototype and workshop teaching material.

### License

MIT
