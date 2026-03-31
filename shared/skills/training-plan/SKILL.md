---
name: "training-plan"
description: "Analyze training needs and generate annual training plan per ISO 9001:2015 clause 7.2"
version: "1.0"
iso_clauses: ["7.2"]
triggers:
  - "Training plan"
  - "訓練計畫"
  - "教育訓練"
  - "Annual training"
input: "Quality objectives, personnel structure, previous training records, QP-06 procedure"
output: "Annual training plan draft + calendar + effectiveness evaluation plan"
souls: ["trainer", "supervisor"]
workflow: "PLAN -> REVIEW -> EXECUTE"
---

# Skill: Training Plan（年度教育訓練計畫）

## Trigger

- User requests annual training plan
- Annual training planning cycle due
- New procedure published requiring training
- Keywords: 「訓練計畫」、「training plan」、「教育訓練」

## Prerequisites

- Load soul.md (core principles)
- Load QP-06 (training management procedure)
- Load QF-06-001 schema (training plan form)
- Load previous training records and effectiveness evaluations (if any)
- Load personnel competency matrix (if any)
- Load annual quality objectives

## Steps

### 1. PLAN

1. Analyze training need sources:
   - Quality objective requirements on personnel competency
   - New hire onboarding training needs
   - Training needs from new/revised procedures
   - Competency gaps from previous audits
   - New customer/regulatory requirements
   - Improvement suggestions from previous training effectiveness evaluations
2. Plan training items per QP-06:
   - Mandatory: ISO 9001 awareness, quality policy, relevant procedures
   - Professional skill training
   - Internal auditor training (per QP-17 requirements)
   - Other competency-related training
3. Plan details for each training item:
   - Target audience (department/role)
   - Planned schedule
   - Training method (classroom/online/OJT)
   - Instructor recommendation
   - Effectiveness evaluation method
4. Generate annual training plan draft per QF-06-001 schema

### 2. REVIEW ← Human checkpoint

- Submit plan draft to HR/QMR for review
- Wait for human confirmation:
  - Are training needs complete?
  - Is the schedule feasible?
  - Are resource allocations reasonable?
  - Any missing training items?
- Revise plan based on feedback

### 3. EXECUTE

1. Produce complete annual training plan document per approved plan
2. Outputs include:
   - Annual training plan summary table
   - Detailed plan for each training item
   - Training calendar (monthly schedule)
   - Budget estimate (if needed)
   - Effectiveness evaluation plan
3. Generate training notification drafts per item (if needed)
4. Output complete plan (draft)
5. Remind follow-up items:
   - Training execution tracking
   - Training record maintenance
   - Effectiveness evaluation schedule

## Constraints

- Agent cannot self-approve training plan
- All outputs default to draft
- Human review required before taking effect
- Instructor assignments must be confirmed by humans
- Agent cannot evaluate training effectiveness (humans must do this)
- Training plan must comply with ISO 9001:2015 7.2 (Competence) requirements
