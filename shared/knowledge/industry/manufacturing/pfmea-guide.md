# PFMEA Guide for Manufacturing (製造業流程失效模式與效應分析)

## Overview

Process Failure Mode and Effects Analysis (PFMEA) is a systematic method to identify potential failures in manufacturing processes and evaluate their impact on product quality.

## When to Apply

- New product introduction (NPI)
- Process changes or new equipment
- Customer complaints related to process issues
- After audit findings on Clause 8.5 (production control)
- IATF 16949 requirement (if applicable)

## PFMEA Structure

### Column Definitions

| Column | Description | Example |
|--------|-------------|---------|
| Process Step | Manufacturing operation | CNC milling of part surface |
| Potential Failure Mode | How the step could fail | Dimensional out-of-tolerance |
| Potential Effect | Impact on customer/next process | Part rejected at assembly |
| Severity (S) | 1-10 severity rating | 8 (affects function) |
| Potential Cause | Root cause of failure | Tool wear, incorrect offset |
| Occurrence (O) | 1-10 likelihood rating | 4 (occasional) |
| Current Controls | Detection methods in place | CMM measurement every 10th part |
| Detection (D) | 1-10 detection ability | 3 (high detection rate) |
| RPN | Risk Priority Number = S × O × D | 96 |
| Recommended Action | Improvement measure | Implement tool life management |

### Severity Rating Scale (Manufacturing)

| Rating | Criteria |
|--------|----------|
| 10 | Safety hazard without warning |
| 9 | Safety hazard with warning |
| 8 | Major function loss |
| 7 | Reduced function |
| 6 | Comfort/convenience item inoperative |
| 5 | Reduced comfort/convenience |
| 4 | Finish/fit issue noticed by most customers |
| 3 | Finish/fit issue noticed by some customers |
| 2 | Finish/fit issue noticed by discriminating customers |
| 1 | No discernible effect |

## ISO 9001 Mapping

- **Clause 6.1:** Risk-based thinking — PFMEA is the primary risk tool
- **Clause 8.5.1:** Control of production — PFMEA defines control plans
- **Clause 10.2:** Corrective action — PFMEA updates after NC findings

## Audit Checkpoints

- Is PFMEA conducted for all critical processes?
- Are RPNs recalculated after corrective actions?
- Does the control plan match PFMEA current controls?
- Are PFMEA records maintained and accessible?
