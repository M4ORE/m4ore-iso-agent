# ISO AI Agent Application - Plan v1

> Production-grade, Edge-first ISO 9001 AI Agent
> Date: 2026-04-01
> Status: Draft

---

## 1. Vision & Scope

### 1.1 What We're Building

A **production-grade, edge-computable ISO 9001 AI Agent Application** with two versions:

| Version | Description | Tech |
|---------|-------------|------|
| **Version A** | Lightweight, pure Markdown-driven | soul.md + user.md + SKILL.md, zero runtime |
| **Version B** | pi-mono based with dashboard & RAG | TypeScript ESM, Ollama, SQLite |

### 1.2 What We're NOT Building

- OpenClaw / ClawAI version
- LangGraph / CrewAI version
- LLM compute layer (Ollama/models are external dependency, not bundled)

### 1.3 Core Principles

1. **Edge-first** — All data local, LLM inference is external (Ollama local or cloud API)
2. **Compute-agnostic** — Connect to any LLM provider (Ollama, Anthropic, OpenAI) via API
3. **Markdown-driven** — soul.md defines who, SKILL.md defines what, user.md defines context
4. **Human-in-the-loop** — Agent produces drafts, humans approve (PLAN -> REVIEW -> EXECUTE)
5. **Industry knowledge as core value** — Not generic ISO templates, but customer-specific context
6. **Production-grade** — Unit tests, RAG compensation, persistent state, continuous monitoring
7. **Document-aware** — Native handling of Word/PDF/Excel (common QMS formats)

---

## 2. Four Personas & Scenarios

### 2.1 Overview

```
+-------------------------------------------------------------------+
|                    ISO AI Agent Personas                            |
+-------------+-------------+----------------+-----------------------+
|  Consultant |  Auditee    |  Int. Auditor  |  ISO Core             |
|  (顧問/講師) | (受輔導單位) |  (內部稽核員)   |  (自主監督系統)         |
+-------------+-------------+----------------+-----------------------+
|  Coach orgs  | Implement   | Execute audits | 24/7 autonomous       |
|  Gap analysis| Build QMS   | Find NCs       | Doc version control   |
|  Workshops   | Prepare cert| Track CAPA     | Compliance auto-check |
|  Roadmaps    | Train staff | Collect evidence| Issue/stakeholder     |
|  Industry KB | Improve     | Write reports  | KPI monitor + alerts  |
+-------------+-------------+----------------+-----------------------+
```

### 2.2 Persona A: Consultant / Trainer (顧問/講師)

**Goal:** Coach organizations to build/improve QMS, deliver workshops

**Workflow:**
1. Load client `user.md` (industry background + existing documents)
2. Run `gap-analysis` -> Gap report + 12-month improvement roadmap
3. Customize `training-plan` for client
4. Run audit simulation -> Pre-audit report
5. Generate workshop materials

**Souls loaded:** supervisor + regulatory-expert
**Key skills:** gap-analysis, management-review, training-plan
**user.md focus:** Client industry background, coaching history, workshop needs

**Output artifacts:**
- Gap Analysis Report (PDF/MD)
- Implementation Roadmap (12 months)
- Training Plan + Calendar
- Pre-audit Simulation Report
- Workshop Materials

---

### 2.3 Persona B: Auditee (受輔導單位 / ISO Implementing Organization)

**Goal:** Implement ISO 9001, build documents, prepare for certification

**Workflow:**
1. Upload existing docs -> `document-review` auto-classifies + maps to clauses
2. `document-control` manages versions + approval workflow
3. `risk-assessment` builds risk register
4. `corrective-action` handles non-conformities
5. Continuous use -> Prepare for external certification

**Souls loaded:** document-controller + risk-analyst
**Key skills:** document-review, document-control, risk-assessment, corrective-action
**user.md focus:** Org size, industry, existing doc inventory, certification timeline

**Output artifacts:**
- QMS Document Set (procedures, forms, records)
- Risk Register + Risk Matrix
- CAPA Records
- Management Review Input/Output

**Value:** Transform quality team from "document police" to "strategy improvers", AI handles 80% repetitive work

---

### 2.4 Persona C: Internal Auditor (內部稽核員)

**Goal:** Execute internal audits, find gaps, track improvements

**Workflow:**
1. `internal-audit` -> Generate audit plan + auditor assignment
2. `audit-checklist` -> Clause-by-clause checklist
3. `evidence-collector` -> Auto-collect evidence from doc library/ERP
4. Execute audit -> Record findings + non-conformities
5. `corrective-action` -> Track CAPA to closure

**Souls loaded:** auditor + evidence-collector
**Key skills:** internal-audit, audit-checklist, evidence-collector, corrective-action
**user.md focus:** Audit scope, department list, previous audit results

**Output artifacts:**
- Audit Plan (Gantt-style)
- Audit Checklist per clause
- Non-Conformity Cards (severity-coded)
- Audit Report (with source citations)
- POA&M (Plan of Action & Milestones)

**Constraint:** Auditors must be independent (cannot audit own work)

---

### 2.5 Persona D: ISO Core — Autonomous Supervision System (ISO 本體 / 虛擬文件管理中心)

**Goal:** 24/7 autonomous QMS health monitoring = "Virtual Document Management Center + Virtual QMR (Quality Management Representative)"

**Mode:** Daemon / background / scheduled

**Workflow:**
1. `file-watcher` -> Monitor QMS document folder for changes
2. File changed -> Auto-trigger `document-review` + compliance check
3. `context-monitor` -> Periodically scan internal/external issue changes
4. `stakeholder-tracker` -> Maintain dynamic interested parties register
5. `metrics-calculator` -> Calculate KPIs + store in SQLite
6. Threshold violated -> Generate alert notification
7. Periodically produce Context Review Report + Dashboard update

**Continuous monitoring schedule:**
| Trigger | Frequency |
|---------|-----------|
| Document changes | Real-time (file watcher) |
| KPI calculation | Every 5 minutes |
| Issues/stakeholders | Weekly/monthly |
| Management review input | Quarterly auto-compilation |

**Souls loaded:** iso-core (aggregates all monitoring roles)
**Key skills:** context-monitor, stakeholder-tracker, metrics-calculator, document-control, file-watcher
**user.md focus:** Full org QMS config, KPI thresholds, alert rules

**Output artifacts:**
- Real-time Dashboard (6 views)
- Context Review Report (monthly)
- Stakeholder Matrix Heatmap
- KPI Trend Reports (7/30/90 day)
- Alert Notifications
- Auto-generated Management Review Input

**Value:** Not a one-time audit, but a 24/7 living QMS guardian

---

## 3. Complete Agent Roles (11 Souls)

### 3.1 Soul Registry

| # | Soul | Description | ISO Clauses | Personas |
|---|------|-------------|-------------|----------|
| 1 | `supervisor` | Task decomposition, routing, human-in-the-loop, final review | All | All |
| 2 | `regulatory-expert` | ISO 9001:2015 clause interpretation, clause-by-clause matching | 4~10 | Consultant, Auditor |
| 3 | `document-analyzer` | Document parsing, classification, clause mapping, version diff | 7.5 | Auditee, ISO Core |
| 4 | `auditor` | Full internal audit process (plan -> execute -> report) | 9.2 | Auditor |
| 5 | `evidence-collector` | Auto-collect audit evidence from doc library/ERP/SharePoint | 7.5, 9 | Auditor |
| 6 | `risk-analyst` | Risk assessment, opportunity evaluation, register maintenance | 6.1 | Auditee, Consultant |
| 7 | `context-monitor` | Internal/external issue tracking + stakeholder register | 4.1, 4.2 | ISO Core |
| 8 | `performance-monitor` | KPI monitoring, trend analysis, continuous improvement, alerts | 9.1, 9.3 | ISO Core |
| 9 | `document-controller` | Document version control, approval workflow, archiving | 7.5 | Auditee, ISO Core |
| 10 | `iso-core` | ISO body -- integrated monitoring daemon (= doc center + QMR) | All | ISO Core |
| 11 | `trainer` | Training needs analysis, annual plan, effectiveness evaluation | 7.2 | Consultant, Auditee |

### 3.2 Soul File Format

```markdown
---
name: "{role_name}"
description: "{one-line description}"
iso_clauses: [4.1, 4.2, ...]
personas: [consultant, auditee, auditor, iso_core]
tools_required: [clause_lookup, file_read, ...]
---

# Identity
You are {role}, specialized in {domain}...

# Expertise
- {expertise 1}
- {expertise 2}

# Behavioral Rules
- Always load user.md first to understand organizational context
- Never self-approve (human-in-the-loop mandatory)
- All outputs must cite ISO clause sources
- Outputs are drafts requiring human confirmation
- Follow PLAN -> REVIEW -> EXECUTE workflow

# Available Skills
- {list of SKILL.md this role can invoke}

# RAG Knowledge Sources
- knowledge/iso9001/clause-{N}.md (ISO clauses)
- user.md (organizational context)
- uploads/ (customer-uploaded documents)
- knowledge/industry/{pack}/ (industry knowledge pack)

# Output Format
{define output format: YAML record / MD report / JSON metrics}
```

### 3.3 Soul Relationship Diagram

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

---

## 4. Complete Skill Registry (16 Skills)

### 4.1 Skill Matrix

| # | Skill | Trigger | Input | Output | ISO Clauses | Base From |
|---|-------|---------|-------|--------|-------------|-----------|
| 1 | `gap-analysis` | "Run gap analysis" | Client docs + user.md | Gap Report + Roadmap | 4~10 | New |
| 2 | `document-review` | "Review document" / PR | QMS document | Review report (by severity) | 7.5 | `m4ore-iso9001/skills/document/review-document.md` |
| 3 | `document-control` | "Version management" | Document + metadata | Version record + approval flow | 7.5 | `m4ore-iso9001/skills/document/create-procedure.md` |
| 4 | `internal-audit` | "Execute internal audit" | Scope + schedule | Audit plan + report | 9.2 | `m4ore-iso9001/skills/audit/internal-audit.md` |
| 5 | `audit-checklist` | "Generate audit checklist" | Procedure + clause | Clause-by-clause checklist | 9.2 | `m4ore-iso9001/skills/audit/generate-checklist.md` |
| 6 | `risk-assessment` | "Risk assessment" / new process | Process desc + history | Risk register + matrix | 6.1 | `m4ore-iso9001/skills/risk/risk-assessment.md` |
| 7 | `corrective-action` | "Non-conformity" / complaint | NCR + evidence | RCA + CAPA plan | 10.2, 10.3 | `m4ore-iso9001/skills/capa/corrective-action.md` |
| 8 | `training-plan` | "Annual training plan" | Quality goals + personnel | Plan + calendar | 7.2 | `m4ore-iso9001/skills/training/training-plan.md` |
| 9 | `design-review` | "Design review" | Design docs | Review report + traceability matrix | 8.3 | `m4ore-iso9001/skills/dev/design-review.md` |
| 10 | `kickoff-checklist` | PM says "project opened" | Natural language + contract | kickoff.yaml record | 8.1, 8.2 | `m4ore-iso9001/skills/project/kickoff-checklist.md` |
| 11 | `closure-checklist` | PM says "project closed" | Natural language + acceptance | closure.yaml record | 8.1, 8.6 | `m4ore-iso9001/skills/project/closure-checklist.md` |
| 12 | `context-monitor` | Scheduled / file change | Org context + external info pack | Issue change summary + risk flags | 4.1 | New |
| 13 | `stakeholder-tracker` | Scheduled / new stakeholder | Stakeholder register | Dynamic register + influence matrix | 4.2 | New |
| 14 | `evidence-collector` | Audit prep / continuous | Source config (folders/APIs) | Evidence list + cross-reference | 7.5, 9 | New |
| 15 | `management-review` | "Management review" / quarterly | KPI + audit + complaints + issues | MR input/output report | 9.3 | New |
| 16 | `metrics-calculator` | Scheduled / manual | Raw data | KPI JSON + trends | 9.1 | New |

### 4.2 Skill Workflow Pattern (Unified)

All skills follow the established **PLAN -> REVIEW -> EXECUTE** pattern from `m4ore-iso9001`:

```
PLAN ──────> REVIEW ──────> EXECUTE
  |             |               |
  Agent         Human           Agent
  analyzes      confirms        produces
  input,        approach,       draft
  proposes      gate-check      output
  approach      (mandatory)     (never final)
```

### 4.3 Skill Coverage by ISO Clause

```
Clause 4 (Context):      context-monitor, stakeholder-tracker
Clause 5 (Leadership):   gap-analysis (sub-check), management-review
Clause 6 (Planning):     risk-assessment, gap-analysis
Clause 7 (Support):      training-plan, document-control, document-review, evidence-collector
Clause 8 (Operation):    design-review, kickoff-checklist, closure-checklist
Clause 9 (Evaluation):   internal-audit, audit-checklist, metrics-calculator, management-review
Clause 10 (Improvement): corrective-action, gap-analysis (improvement roadmap)
```

---

## 5. RAG Knowledge Architecture (Swappable Design)

### 5.1 Three-Layer Knowledge Stack

```
+-------------------------------------------------------------+
|                    RAG Knowledge Layers                       |
+-----------------+-------------------+-----------------------+
|  Layer 1: ISO   |  Layer 2: Industry|  Layer 3: Customer    |
|  (fixed/std)    |  (swappable pack) |  (dynamic/per-client) |
+-----------------+-------------------+-----------------------+
| ISO 9001:2015   | Manufacturing     | Client procedures     |
| 10 clauses full | IT Services       | Client audit history  |
| Guidance docs   | Medical Device    | Client SWOT/risk reg  |
| Common interp.  | Automotive        | Client KPI defs       |
| Audit points    | (custom addable)  | Client org structure  |
+-----------------+-------------------+-----------------------+
| Update: rare    | Update: occasional| Update: frequent      |
| Source: standard| Source: consultant| Source: client upload  |
+-----------------+-------------------+-----------------------+
```

### 5.2 Knowledge Configuration (knowledge-config.yaml)

```yaml
# shared/knowledge/knowledge-config.yaml
version: "1.0"

layers:
  # Layer 1: ISO Standard (fixed, cannot delete, can update)
  - id: iso-9001
    name: "ISO 9001:2015 Standard"
    path: "./knowledge/iso9001/"
    type: fixed
    format: markdown
    files:
      - clause-4.md    # Context of the organization
      - clause-5.md    # Leadership
      - clause-6.md    # Planning
      - clause-7.md    # Support
      - clause-8.md    # Operation
      - clause-9.md    # Performance evaluation
      - clause-10.md   # Improvement
      - audit-guidance.md
      - risk-methodology.md

  # Layer 2: Industry Packs (swappable)
  - id: industry-manufacturing
    name: "Manufacturing Knowledge Pack"
    path: "./knowledge/industry/manufacturing/"
    type: swappable
    files:
      - pfmea-guide.md
      - spc-basics.md
      - supplier-audit.md
      - iatf-16949-extension.md

  - id: industry-it-services
    name: "IT Services Knowledge Pack"
    path: "./knowledge/industry/it-services/"
    type: swappable
    files:
      - sdlc-mapping.md
      - change-management.md
      - incident-response.md

  - id: industry-medical-device
    name: "Medical Device Knowledge Pack"
    path: "./knowledge/industry/medical-device/"
    type: swappable
    files:
      - iso13485-extension.md
      - risk-management-iso14971.md
      - clinical-evaluation.md

  # Layer 3: Customer-specific (dynamic, auto-indexed on upload)
  - id: customer-context
    name: "Customer-Specific Knowledge"
    path: "./data/customer/{customer_id}/"
    type: dynamic
    auto_index: true
```

### 5.3 RAG Engine API (Version B)

```typescript
interface RAGEngine {
  // Knowledge layer management
  loadLayer(layerId: string): Promise<void>
  unloadLayer(layerId: string): Promise<void>
  swapIndustryPack(packId: string): Promise<void>
  indexCustomerDocs(customerId: string, files: string[]): Promise<void>

  // Querying
  query(question: string, options?: {
    layers?: string[]        // which layers to search
    topK?: number            // return top N results
    clauseFilter?: string[]  // filter by specific clauses
  }): Promise<RAGResult[]>

  // Status
  getLoadedLayers(): LayerInfo[]
  getIndexStatus(): IndexStatus
}
```

### 5.4 RAG Source Files

```
version-b/src/rag/
  rag-engine.ts           # Unified RAG interface
  knowledge-loader.ts     # Load knowledge-config.yaml, manage layers
  indexer.ts              # Chunk + embed documents (local via Ollama)
  retriever.ts            # Hybrid: semantic search + keyword matching
  vector-store.ts         # Local vector storage (SQLite vec or Chroma embedded)
```

### 5.5 Why RAG Matters for Edge

Local LLMs (8B~70B) may not match cloud API quality for nuanced ISO clause interpretation. The three-layer RAG compensates by injecting relevant clause text, industry context, and customer-specific documents into every prompt. This ensures even a small quantized model can produce accurate compliance assessments.

---

## 6. Unit Testing Strategy

### 6.1 Test Structure

```
version-b/
  vitest.config.ts                    # Test framework config (ESM native)
  src/
    tools/
      gap-analysis.ts
      gap-analysis.test.ts            # Co-located tests
      compliance-scorer.ts
      compliance-scorer.test.ts
    rag/
      rag-engine.ts
      rag-engine.test.ts
      indexer.test.ts
      retriever.test.ts
    storage/
      sqlite-store.ts
      sqlite-store.test.ts
    dashboard/
      server.ts
      server.test.ts
  tests/
    integration/                      # Integration tests
      gap-analysis-workflow.test.ts   # soul + skill + RAG end-to-end
      audit-workflow.test.ts
      context-monitor.test.ts
      dashboard-api.test.ts
    fixtures/                         # Fixed test data
      sample-procedures/              # Sample QMS documents
      sample-user-contexts/           # Sample user.md files
      expected-outputs/               # Golden files for comparison
      mock-knowledge/                 # Small test knowledge base
    helpers/
      mock-llm.ts                     # LLM mock (no Ollama dependency)
      mock-vector-store.ts            # Vector store mock
      test-utils.ts                   # Common test helpers
```

### 6.2 Test Categories

| Type | Scope | Dependencies | When |
|------|-------|-------------|------|
| **Unit** | Single function/module | Mock LLM + Mock DB | Every commit |
| **Integration** | Multi-module (soul+skill+RAG) | Mock LLM + real SQLite | PR merge |
| **E2E** | Full workflow | Real Ollama + real DB | Release |
| **Skill Validation** | SKILL.md format + field correctness | None (pure parsing) | Every commit |
| **Knowledge Integrity** | Clause completeness + cross-references | None (pure parsing) | Every commit |

### 6.3 Key Test Cases

```typescript
// RAG layer swap tests
describe('RAG Engine - Layer Swap', () => {
  it('should load ISO base layer by default')
  it('should swap industry pack (manufacturing -> IT services)')
  it('should maintain ISO base when swapping industry pack')
  it('should index customer docs independently per customer')
  it('should query across multiple layers with correct priority')
  it('should handle missing/empty layers gracefully')
})

// Compliance scoring tests
describe('Compliance Scorer', () => {
  it('should score 0% for empty document set')
  it('should score 100% for fully conforming document set')
  it('should identify specific missing clauses')
  it('should weight clauses by risk level')
})

// Soul loader tests
describe('Soul Loader', () => {
  it('should parse soul frontmatter correctly')
  it('should validate required fields (name, iso_clauses, personas)')
  it('should load correct skills for each persona')
  it('should reject soul without behavioral rules')
})

// Skill format validation tests
describe('Skill Validator', () => {
  it('should validate all 16 SKILL.md files parse correctly')
  it('should verify PLAN->REVIEW->EXECUTE workflow exists')
  it('should verify ISO clause references are valid')
  it('should verify trigger conditions are defined')
})

// Context monitor tests
describe('Context Monitor', () => {
  it('should detect new internal issues from file changes')
  it('should parse uploaded external info package')
  it('should update stakeholder register with new entries')
  it('should generate context review report')
  it('should maintain issue history timeline')
})

// Dashboard API tests
describe('Dashboard API', () => {
  it('should return compliance gauge data')
  it('should return risk heatmap data')
  it('should return KPI trend data for 7/30/90 days')
  it('should return alert list sorted by severity')
})
```

### 6.4 Test Tools

| Tool | Purpose |
|------|---------|
| **Vitest** | Test framework (ESM + TypeScript native, fast) |
| **Custom Mock LLM** | Returns fixed JSON responses, no Ollama needed |
| **better-sqlite3** | In-memory SQLite for tests |
| **supertest** | Dashboard HTTP API testing |

---

## 7. Project Structure

```
m4ore-iso-agent/
+-- survey-v0.md                          # Original research (preserved)
+-- README.md
|
+-- shared/                               # Shared by both versions
|   +-- souls/                            # 11 role definitions
|   |   +-- supervisor.md
|   |   +-- regulatory-expert.md
|   |   +-- document-analyzer.md
|   |   +-- auditor.md
|   |   +-- evidence-collector.md
|   |   +-- risk-analyst.md
|   |   +-- context-monitor.md
|   |   +-- performance-monitor.md
|   |   +-- document-controller.md
|   |   +-- iso-core.md                   # ISO body (autonomous daemon)
|   |   +-- trainer.md
|   |
|   +-- skills/                           # 16 skill modules
|   |   +-- gap-analysis/SKILL.md
|   |   +-- document-review/SKILL.md
|   |   +-- document-control/SKILL.md
|   |   +-- internal-audit/SKILL.md
|   |   +-- audit-checklist/SKILL.md
|   |   +-- risk-assessment/SKILL.md
|   |   +-- corrective-action/SKILL.md
|   |   +-- training-plan/SKILL.md
|   |   +-- design-review/SKILL.md
|   |   +-- kickoff-checklist/SKILL.md
|   |   +-- closure-checklist/SKILL.md
|   |   +-- context-monitor/SKILL.md
|   |   +-- stakeholder-tracker/SKILL.md
|   |   +-- evidence-collector/SKILL.md
|   |   +-- management-review/SKILL.md
|   |   +-- metrics-calculator/SKILL.md
|   |
|   +-- knowledge/                        # 3-layer knowledge base
|   |   +-- knowledge-config.yaml         # Layer config (what's fixed/swappable)
|   |   +-- iso9001/                      # Layer 1: ISO standard (fixed)
|   |   +-- industry/                     # Layer 2: Industry packs (swappable)
|   |   |   +-- manufacturing/
|   |   |   +-- it-services/
|   |   |   +-- medical-device/
|   |   +-- templates/                    # Report templates
|   |
|   +-- user-examples/                    # user.md examples by persona x industry
|       +-- consultant-manufacturing.md
|       +-- auditee-it-services.md
|       +-- auditor-general.md
|       +-- iso-core-setup.md
|
+-- version-a/                            # Lightweight version (Claude Code)
|   +-- README.md
|   +-- CLAUDE.md                         # Loads document-skills for PDF/Word/Excel
|   +-- user.md
|   +-- workflows/
|       +-- consultant-workflow.md
|       +-- auditee-workflow.md
|       +-- auditor-workflow.md
|       +-- iso-core-workflow.md
|
+-- version-b/                            # pi-mono version
|   +-- package.json
|   +-- tsconfig.json
|   +-- vitest.config.ts
|   +-- .pi/extensions/
|   |   +-- ollama-provider.ts
|   |   +-- privacy-guard.ts
|   |   +-- iso-tools.ts
|   |   +-- document-analyzer.ts
|   |   +-- metrics-engine.ts
|   |   +-- context-tracker.ts
|   |   +-- file-watcher.ts
|   |   +-- dashboard-server.ts
|   +-- src/
|   |   +-- tools/
|   |   +-- rag/
|   |   +-- storage/
|   |   +-- dashboard/
|   +-- tests/
|   |   +-- integration/
|   |   +-- fixtures/
|   |   +-- helpers/
|   +-- data/
|   +-- docker/
|       +-- Dockerfile
|       +-- docker-compose.yml
|
+-- workshop/                             # Workshop materials
|   +-- README.md
|   +-- survey-summary/
|   |   +-- landscape-analysis.md
|   |   +-- agent-architecture.md
|   |   +-- edge-ai-deployment.md
|   |   +-- tech-comparison.md
|   +-- slides/
|   |   +-- deck.md
|   +-- hands-on/
|       +-- lab-01-soul-and-skill.md
|       +-- lab-02-gap-analysis.md
|       +-- lab-03-pi-mono-tool.md
|       +-- lab-04-edge-deploy.md
|
+-- docs/
    +-- plan-v1.md                        # This file
```

---

## 8. Existing Assets Reuse Map

### 8.1 From m4ore-iso9001

| Source | Target | Action |
|--------|--------|--------|
| `soul.md` | `shared/souls/*.md` (11 files) | Split into 11 specialized roles + enhance |
| `skills/audit/internal-audit.md` | `shared/skills/internal-audit/SKILL.md` | Add SKILL.md frontmatter |
| `skills/audit/generate-checklist.md` | `shared/skills/audit-checklist/SKILL.md` | Add frontmatter |
| `skills/capa/corrective-action.md` | `shared/skills/corrective-action/SKILL.md` | Add frontmatter |
| `skills/dev/design-review.md` | `shared/skills/design-review/SKILL.md` | Add frontmatter |
| `skills/document/create-procedure.md` | `shared/skills/document-control/SKILL.md` | Merge + enhance |
| `skills/document/review-document.md` | `shared/skills/document-review/SKILL.md` | Add frontmatter |
| `skills/project/kickoff-checklist.md` | `shared/skills/kickoff-checklist/SKILL.md` | Add frontmatter |
| `skills/project/closure-checklist.md` | `shared/skills/closure-checklist/SKILL.md` | Add frontmatter |
| `skills/risk/risk-assessment.md` | `shared/skills/risk-assessment/SKILL.md` | Add frontmatter |
| `skills/training/training-plan.md` | `shared/skills/training-plan/SKILL.md` | Add frontmatter |
| `docs/mappings/iso9001-clause-mapping.yaml` | `shared/knowledge/iso9001/clause-*.md` | Split into per-clause MD |

### 8.2 From star-pi-mono-try

| Source | Target | Action |
|--------|--------|--------|
| `.pi/extensions/ollama-provider.ts` | `version-b/.pi/extensions/` | Port directly |
| `.pi/extensions/privacy-guard.ts` | `version-b/.pi/extensions/` | Port directly |
| `package.json` (dependencies) | `version-b/package.json` | Reference versions |

---

## 9. Deployment Architecture

### 9.1 Phase 1: Web-based + API (Lightweight)

```
+-------------------------------------------+
|        User's Machine                     |
|                                           |
|  +-------------------------------------+ |
|  |  ISO Agent App (npm start)          | |
|  |                                     | |
|  |  Express/Hono API Server :3000      | |
|  |  +-- REST API endpoints            | |
|  |  +-- Web Dashboard (SPA)           | |
|  |  +-- pi-mono agent core            | |
|  |  +-- RAG engine + SQLite           | |
|  +-------------------------------------+ |
|            |                              |
|            v (API call)                   |
|  +------------------+                    |
|  | LLM Provider     |  <- NOT bundled    |
|  | (user provides)  |                    |
|  |  - Ollama local  |                    |
|  |  - Anthropic API |                    |
|  |  - OpenAI API    |                    |
|  +------------------+                    |
+-------------------------------------------+

Requirements: Node.js 20+, npm
LLM: User's responsibility (Ollama recommended)
```

### 9.2 Phase 2: Docker Version (Easy Distribution)

```
+-------------------------------------------+
|  docker compose up                        |
|                                           |
|  +-------------------------------------+ |
|  |  ISO Agent Container               | |
|  |  (same app, containerized)          | |
|  |  API :3000, Dashboard :3000         | |
|  +-------------------------------------+ |
|            |                              |
|            v                              |
|  LLM endpoint (configured via env var)    |
|  OLLAMA_URL=http://host.docker.internal   |
+-------------------------------------------+

Note: Ollama NOT included in compose.
User runs Ollama separately or uses cloud API.
```

---

## 10. Technical Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Language | TypeScript ESM | User's primary stack; pi-mono native |
| LLM Runtime | External (Ollama/Anthropic/OpenAI) | Compute-agnostic, not bundled |
| Agent Framework | pi-mono (Version B) | User's explicit choice; lightweight |
| Agent Config | Markdown (soul+skill) | Portable, cross-platform |
| Database | SQLite | Zero-config, single-file, edge-friendly |
| Vector Store | Local (SQLite vec or Chroma embedded) | No cloud dependency |
| Dashboard | Vanilla JS + Chart.js | Minimal deps; embedded in pi extension |
| Deployment | Phase 1: npm start / Phase 2: Docker | Lightweight first, Docker later |
| Document handling | Version A: Anthropic document-skills / Version B: npm (pdf-parse, docx, exceljs) | Native Word/PDF/Excel support |
| Test Framework | Vitest | ESM + TypeScript native |
| NOT using | OpenClaw, ClawAI, LangGraph, CrewAI | User's explicit exclusion |

---

## 11. Development Phases

### Phase 1: Shared Foundation + Version A MVP (Week 1)

- [ ] Initialize git repo, create full directory structure
- [ ] Write knowledge-config.yaml (3-layer knowledge design)
- [ ] Migrate `m4ore-iso9001/soul.md` -> 11 specialized soul files
- [ ] Build `knowledge/iso9001/` from clause-mapping.yaml
- [ ] Complete first 6 core SKILLs (gap-analysis, document-review, internal-audit, audit-checklist, risk-assessment, corrective-action)
- [ ] Write 4 user.md examples (per persona)
- [ ] Write 4 workflow guides (per scenario)
- [ ] Write Version A CLAUDE.md
- [ ] **Verify:** Claude Code loads consultant soul + gap-analysis skill + user.md -> runs gap analysis on sample

### Phase 2: Version B Foundation — Web + API + Tests (Week 2)

- [ ] Setup pi-mono project (ESM, TypeScript, Vitest)
- [ ] Port ollama-provider.ts + privacy-guard.ts
- [ ] Build compute-agnostic LLM adapter (Ollama / Anthropic / OpenAI via config)
- [ ] Build RAG engine (knowledge-loader, indexer, retriever, vector-store)
- [ ] Implement swappable knowledge API
- [ ] Build iso-tools.ts + document-analyzer.ts + sqlite-store.ts
- [ ] Build document file handlers (pdf-parse, docx, exceljs for QMS docs)
- [ ] Write mock-llm.ts + test fixtures
- [ ] Write RAG unit tests + skill format validation tests
- [ ] **Verify:** `npm test` all pass + `npm start` serves API + Web Dashboard

### Phase 3: Full Roles/Skills + Clause 4 + ISO Core (Week 3)

- [ ] Complete all 11 souls + 16 skills
- [ ] Build context-tracker.ts + file-watcher.ts
- [ ] Build iso-core daemon mode (scheduled + file monitoring)
- [ ] Create 3 industry knowledge packs
- [ ] Write integration tests
- [ ] **Verify:** Industry pack swap + continuous monitoring mode

### Phase 4: Dashboard + Visualization + E2E (Week 4)

- [ ] Build dashboard-server.ts + Web UI
- [ ] 6 dashboard views: Overview, Context, Risk, Document, Audit, Alerts
- [ ] Build metrics-engine.ts (scheduled KPI + historical trends)
- [ ] Dashboard API tests
- [ ] E2E tests (web-based: `npm start` + browser)
- [ ] **Verify:** Dashboard shows real-time metrics via `npm start`

### Phase 5: Docker + Workshop Materials (Week 5)

- [ ] Docker Compose packaging (app only, LLM not included)
- [ ] Consolidate survey-v0.md -> 4 structured analysis documents
- [ ] Create slides/deck.md (Mermaid diagrams + key points)
- [ ] Write 4 hands-on labs
- [ ] README quickstart
- [ ] **Verify:** `docker compose up` works + third party completes workshop

---

## 12. Risks & Mitigations

| Risk | Mitigation |
|------|-----------|
| pi-mono is single-agent | Supervisor skill handles role switching + tools do sub-analysis |
| Clause 4 context tracking is dynamic/subjective | Structured templates + periodic user upload prompts + file watcher |
| Local LLM quality (8B~70B < cloud API) | 3-layer RAG compensation ensures sufficient context in every prompt |
| Knowledge base needs updating | knowledge-config.yaml + swapIndustryPack API for hot-swap |
| Test coverage without real LLM | Vitest + custom mock LLM, no Ollama needed for unit/integration tests |
| Dashboard without frontend framework | Chart.js/Plotly.js loaded locally, more manual but fewer dependencies |

---

## 13. Verification Plan

| # | What | How | Pass Criteria |
|---|------|-----|--------------|
| 1 | Unit tests | `npm test` | RAG, compliance, soul/skill validation pass with mock LLM |
| 2 | Integration | Integration test suite | gap-analysis + RAG + SQLite end-to-end |
| 3 | Version A | Claude Code loads soul + skill + user.md | Gap analysis report produced for sample docs |
| 4 | Version B | `npm start` + Ollama | ISO tools execute, SQLite records metrics, Dashboard displays |
| 5 | RAG swap | Swap manufacturing -> IT services pack | Query results correctly reflect different industry |
| 6 | Edge | `docker compose up` (no network) | Full operation without internet |
| 7 | Workshop | Third party follows lab guides | Completes agent setup + gap analysis from scratch |
