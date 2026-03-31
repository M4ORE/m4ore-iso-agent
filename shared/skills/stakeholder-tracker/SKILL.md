---
name: "stakeholder-tracker"
description: "Track and maintain interested parties register per ISO 9001:2015 clause 4.2"
version: "1.0"
iso_clauses: ["4.2"]
triggers:
  - "Track stakeholders"
  - "利害關係人追蹤"
  - "Interested parties"
  - "Stakeholder review"
input: "Stakeholder register, new stakeholder information, user.md"
output: "Dynamic stakeholder register + influence/impact matrix"
souls: ["context-monitor", "iso-core"]
workflow: "PLAN -> REVIEW -> EXECUTE"
---

# Skill: Stakeholder Tracker（利害關係人追蹤）

## Trigger

- Scheduled periodic review (quarterly)
- New stakeholder identified
- Stakeholder requirements changed
- Management review preparation
- Keywords: 「利害關係人」、「stakeholder」、「interested parties」

## Prerequisites

- Load soul.md (core principles)
- Load user.md (Section 5: Interested Parties)
- Load knowledge/iso9001/clause-4.md (Clause 4.2 requirements)
- Load existing stakeholder register (if any)

## Steps

### 1. PLAN — Initialize or Update Register

**First-time setup:**
1. Extract stakeholder list from user.md Section 5
2. For each stakeholder, define:
   - Category (customer, employee, supplier, shareholder, regulator, community)
   - Needs and expectations
   - Impact level (critical/high/medium/low)
   - Influence level (high/medium/low)
   - Data sources for monitoring
   - Review frequency

**Subsequent runs:**
1. Load existing register
2. Check for new stakeholders or changed requirements
3. Prepare update proposal

### 2. REVIEW ← Human checkpoint

- Present register or changes to user:
  - Are all relevant stakeholders included?
  - Are needs/expectations accurately captured?
  - Are impact/influence levels correct?
  - Should any stakeholder be added or removed?
- Human decides on final classification

### 3. EXECUTE

1. Update stakeholder register:
   ```yaml
   stakeholder_register:
     last_updated: "YYYY-MM-DD"
     parties:
       - name: "Customers"
         category: customer
         needs: ["Quality products", "On-time delivery", "Technical support"]
         expectations: ["Consistent quality", "Responsive service"]
         impact: critical
         influence: high
         monitoring: ["Satisfaction surveys", "Complaint log", "CRM"]
         review_frequency: monthly
         changes_since_last: "None" | "description of change"
       # ... more stakeholders
   ```

2. Generate influence/impact matrix:
   ```
                     High Impact
                        |
         Manage Closely | Monitor Closely
   High  (Customers,    | (Regulators)
   Infl. Shareholders)  |
        ─────────────────┼─────────────────
         Keep Satisfied  | Monitor
   Low   (Employees,    | (Community,
   Infl. Suppliers)     | Industry bodies)
                        |
                     Low Impact
   ```

3. Track historical changes:
   - Log date, what changed, who confirmed
   - Maintain change history for management review

4. Link to risk assessment:
   - Changes in stakeholder needs → trigger risk-assessment skill
   - New stakeholders → evaluate impact on QMS scope

5. Output:
   - Updated stakeholder register (draft)
   - Influence/impact matrix
   - Change log
   - Recommendations for management review

## Constraints

- Agent cannot determine stakeholder significance alone — human decides
- All classifications are recommendations, confirmed by management
- Register updates must be reviewed before taking effect
- Changes should be reflected in context monitoring (Clause 4.1)
- Output feeds into management review input (Clause 9.3)
