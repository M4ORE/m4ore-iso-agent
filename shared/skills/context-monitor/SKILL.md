---
name: "context-monitor"
description: "Monitor and track internal/external issues affecting the QMS per ISO 9001:2015 clause 4.1"
version: "1.0"
iso_clauses: ["4.1"]
triggers:
  - "Monitor context"
  - "Track issues"
  - "情境監控"
  - "內外部議題"
  - "Context review"
input: "Organization context documents, uploaded external info packages, file change events"
output: "Issue change summary + risk flags + Context Review Report"
souls: ["context-monitor", "iso-core"]
workflow: "PLAN -> REVIEW -> EXECUTE"
---

# Skill: Context Monitor（情境監控）

## Trigger

- Scheduled periodic scan (weekly/monthly)
- File change detected in monitored folders
- User uploads external information package
- User requests context review
- Keywords: 「情境監控」、「context review」、「內外部議題」

## Prerequisites

- Load soul.md (core principles)
- Load user.md (organizational context baseline)
- Load knowledge/iso9001/clause-4.md (Clause 4.1 requirements)
- Access to monitored document folders (if file watcher enabled)
- Previous context review report (if any, for trend comparison)

## Steps

### 1. PLAN — Establish or Update Baseline

**First-time setup:**
1. Collect organizational context documents from user:
   - SWOT analysis
   - Past management review reports
   - Strategic planning documents
   - Industry reports
2. Build baseline context profile:
   - Internal issues list (culture, resources, strategy, technology)
   - External issues list (market, regulatory, competitors, supply chain)
   - Classify each issue by category and impact level
3. Store baseline for future comparison

**Subsequent runs:**
1. Load existing baseline
2. Identify what has changed since last review

### 2. REVIEW ← Human checkpoint

- Present baseline or changes to user for confirmation:
  - Are internal issues correctly identified?
  - Are external issues correctly identified?
  - Any issues missing?
  - Any issues no longer relevant?
- Adjust based on feedback

### 3. EXECUTE

**Internal issue monitoring:**
1. Scan for internal changes:
   - New/modified documents in QMS folder (file watcher)
   - Organizational changes mentioned in uploaded documents
   - Resource changes (personnel, budget, equipment)
   - Process changes (new procedures, modified workflows)
2. Compare against baseline
3. Flag new or changed issues

**External issue monitoring:**
1. Process user-uploaded external info packages:
   - Industry reports (PDF/Word)
   - News clippings
   - Regulatory updates
   - Competitor analysis
   - Supply chain reports
2. Parse and extract relevant changes
3. Compare against baseline external issues
4. Flag new risks and opportunities

**Output Context Review Report:**
```markdown
## Context Review Report — {date}

### Summary
- New internal issues: N
- New external issues: N
- Resolved issues: N
- Risk flags: N

### Internal Issues Update
| Issue | Category | Status | Change Since Last Review |
|-------|----------|--------|------------------------|
| ... | Culture/Resource/Strategy/Tech | New/Unchanged/Resolved | Description |

### External Issues Update
| Issue | Category | Status | Risk Level |
|-------|----------|--------|-----------|
| ... | Market/Regulatory/Competition/Supply Chain/Tech | New/Unchanged/Resolved | High/Medium/Low |

### Risk Flags (Require Attention)
1. [Issue] — [Why it matters] — [Suggested action]

### Trend (if historical data available)
- Issues added this period: N
- Issues resolved this period: N
- Net change: +/-N
```

**Monthly reminder (ISO Core mode):**
- Prompt user to upload latest external information
- Remind about upcoming regulatory changes
- Suggest reviewing resolved issues

## Special Considerations

- This is the **hardest skill to automate** — context is dynamic, subjective, per-organization
- Agent provides structure and detection, but humans make final judgment
- Semi-automatic approach: AI detects + suggests, human confirms
- Edge AI limitation: Cannot crawl web for external info — relies on user-uploaded packages
- Each organization's context is unique — the RAG industry knowledge pack helps but user.md is critical

## Constraints

- Agent cannot determine issue significance alone — human confirmation required
- External issues require user to provide information (no web crawling in edge mode)
- Context changes must be linked to risk assessment updates (Clause 6.1)
- Changes should be reflected in management review input (Clause 9.3)
- All outputs are draft
