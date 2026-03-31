---
name: "gap-analysis"
description: "Clause-by-clause gap analysis against ISO 9001:2015, producing gap report and implementation roadmap"
version: "1.0"
iso_clauses: ["4", "5", "6", "7", "8", "9", "10"]
triggers:
  - "Gap analysis"
  - "差距分析"
  - "Compliance assessment"
  - "合規評估"
input: "Client QMS documents + user.md organizational context"
output: "Gap Analysis Report (per-clause scoring) + 12-month Implementation Roadmap"
souls: ["regulatory-expert", "supervisor"]
workflow: "PLAN -> REVIEW -> EXECUTE"
---

# Skill: Gap Analysis（差距分析）

## Trigger

- User requests gap analysis or compliance assessment
- New client onboarding (consultant persona)
- Pre-certification readiness check
- Keywords: 「差距分析」、「gap analysis」、「合規評估」

## Prerequisites

- Load soul.md (core principles)
- Load user.md (organizational context, industry, current QMS status)
- Load knowledge/iso9001/clause-4.md ~ clause-10.md (full clause reference)
- Load relevant industry knowledge pack (from knowledge-config.yaml)
- Collect client's existing QMS documents (procedures, forms, records)

## Steps

### 1. PLAN

1. Review user.md to understand:
   - Organization's industry and scope
   - Current QMS maturity level
   - Excluded clauses and justification
   - Known pain points
2. Identify documents to assess:
   - Quality manual
   - Procedures (list all available)
   - Forms/templates
   - Quality records
   - Quality policy and objectives
3. Define assessment approach:
   - Clause-by-clause review (Clause 4 through 10)
   - Scoring criteria: Compliant / Partial / Non-compliant / Not Applicable
   - Risk-weighted priority (higher risk = higher priority for remediation)
4. Produce assessment plan draft

### 2. REVIEW ← Human checkpoint

- Submit assessment plan to user for confirmation:
  - Is the scope correct?
  - Are all relevant documents included?
  - Any clauses to exclude?
  - Any specific focus areas?
- Adjust based on feedback

### 3. EXECUTE

1. For each ISO 9001 clause (4.1 through 10.3):
   - Check if required procedure exists
   - Check if required forms/templates exist
   - Check if evidence of implementation exists (records)
   - Assess compliance level:
     - **Compliant:** Procedure exists, implemented, evidence available
     - **Partial:** Procedure exists but incomplete, or implemented but not documented
     - **Non-compliant:** No procedure, no evidence, or significant gaps
     - **N/A:** Clause excluded with justification
   - Note specific gaps found
   - Reference which QP/QF should address this clause

2. Calculate overall compliance score:
   - Per-clause score (% of sub-clauses compliant)
   - Overall score (weighted average)
   - Risk-adjusted score (higher weight for operational clauses)

3. Generate Gap Analysis Report:
   ```
   ## Executive Summary
   - Overall compliance: XX%
   - Major gaps: N items
   - Partial compliance: N items

   ## Per-Clause Assessment
   ### Clause 4: Context of the Organization
   - 4.1: [Compliant/Partial/Non-compliant] — findings
   - 4.2: [status] — findings
   ...

   ## Priority Gap List (by risk level)
   1. [Clause X.X] — Critical — description
   2. [Clause X.X] — High — description
   ...

   ## Recommendations
   - Immediate actions (0-1 month)
   - Short-term actions (1-3 months)
   - Medium-term actions (3-6 months)
   - Long-term actions (6-12 months)
   ```

4. Generate 12-Month Implementation Roadmap:
   - Month 1-2: Foundation (document control, quality policy, objectives)
   - Month 3-4: Core processes (operations, design, procurement)
   - Month 5-6: Support (training, resources, infrastructure)
   - Month 7-8: Evaluation (internal audit, management review)
   - Month 9-10: Improvement (CAPA, continuous improvement)
   - Month 11-12: Pre-certification preparation and mock audit

5. Output all as draft for human review

## Output Format

```yaml
gap_analysis:
  date: "YYYY-MM-DD"
  organization: "{from user.md}"
  assessor: "ISO AI Agent (draft — requires human review)"
  overall_score: XX%
  clauses:
    "4.1":
      status: compliant|partial|non_compliant|na
      score: X/Y
      findings: ["..."]
      recommendations: ["..."]
    # ... all clauses
  priority_gaps:
    - clause: "X.X"
      severity: critical|high|medium|low
      description: "..."
      recommended_action: "..."
  roadmap:
    month_1_2: ["..."]
    month_3_4: ["..."]
    # ...
```

## Constraints

- Agent cannot certify compliance (only draft assessment)
- Scoring is advisory — final determination by qualified assessor
- Industry-specific requirements may apply beyond ISO 9001
- RAG knowledge pack should match client's industry for relevant guidance
- All outputs are draft, requiring human review and confirmation
