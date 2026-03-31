---
name: "evidence-collector"
description: "Collect and cross-reference audit evidence from document repositories"
version: "1.0"
iso_clauses: ["7.5", "9.2"]
triggers:
  - "Collect evidence"
  - "收集證據"
  - "Gather audit evidence"
  - "Evidence review"
input: "Source configuration (folders, file patterns), audit checklist, ISO clause mapping"
output: "Evidence list + cross-reference mapping to ISO clauses + gap report"
souls: ["evidence-collector", "auditor"]
workflow: "PLAN -> REVIEW -> EXECUTE"
---

# Skill: Evidence Collector（證據收集）

## Trigger

- Internal audit preparation
- Pre-certification evidence gathering
- Continuous monitoring (ISO Core mode)
- Keywords: 「收集證據」、「collect evidence」、「audit evidence」

## Prerequisites

- Load soul.md (core principles)
- Load user.md (document locations, system access)
- Load iso9001-clause-mapping (which clauses need which evidence)
- Load audit checklist (if available, from audit-checklist skill)
- Access to QMS document folders

## Steps

### 1. PLAN

1. Define evidence sources:
   - QMS document folders (procedures, records, forms)
   - File types to scan (.md, .yaml, .pdf, .docx, .xlsx)
   - Specific folder paths from user.md
2. Map required evidence per ISO clause:
   - Clause 4: Context analysis, stakeholder register
   - Clause 5: Quality policy, management commitment records
   - Clause 6: Risk register, quality objectives, change records
   - Clause 7: Training records, calibration records, document master list
   - Clause 8: Contracts, design records, supplier evaluations, inspection records
   - Clause 9: KPI data, customer satisfaction, audit reports, management review minutes
   - Clause 10: NC reports, CAPA records, improvement records
3. Produce evidence collection plan

### 2. REVIEW ← Human checkpoint

- Confirm evidence sources with user:
  - Are folder paths correct?
  - Any additional sources?
  - Any restricted areas to skip?
- Adjust based on feedback

### 3. EXECUTE

1. Scan defined sources:
   - List all documents found
   - Classify by type (procedure/form/record/evidence)
   - Extract metadata (date, author, version if available)

2. Cross-reference against ISO clauses:
   ```yaml
   evidence_mapping:
     "4.1":
       required: "Organization context analysis document"
       found: ["QP-04.md", "SWOT-2026.xlsx"]
       status: compliant
     "7.2":
       required: "Training records"
       found: []
       status: missing
     # ... all clauses
   ```

3. Identify gaps:
   - Clauses with no evidence found
   - Clauses with outdated evidence (based on file dates)
   - Clauses with incomplete evidence

4. Generate Evidence Report:
   ```markdown
   ## Evidence Collection Report — {date}

   ### Summary
   - Total clauses checked: N
   - Evidence found: N clauses
   - Evidence missing: N clauses
   - Evidence outdated: N clauses
   - Overall evidence coverage: XX%

   ### Evidence Map
   | Clause | Required Evidence | Found | Status |
   |--------|------------------|-------|--------|
   | 4.1 | Context analysis | QP-04.md | OK |
   | 7.2 | Training records | — | MISSING |
   ...

   ### Missing Evidence (Priority)
   1. [Clause] — [What's needed] — [Suggested action]

   ### Outdated Evidence
   1. [File] — Last modified: [date] — [Review recommended]
   ```

5. Output as draft for human review

## Constraints

- Agent scans local file system only (no external API calls in edge mode)
- Cannot verify document content quality — only presence and metadata
- File classification is based on naming conventions and location
- Human must verify that found documents are valid evidence
- All outputs are draft
