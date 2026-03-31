# SPC Basics for Manufacturing (統計製程管制基礎)

## Overview

Statistical Process Control (SPC) uses statistical methods to monitor and control manufacturing processes, ensuring they operate at their full potential.

## Key Concepts

### Control Charts

| Chart Type | Data Type | Use Case |
|-----------|-----------|----------|
| X-bar & R | Variable, subgroups 2-10 | Dimensional measurements |
| X-bar & S | Variable, subgroups >10 | Large sample monitoring |
| I-MR | Variable, individual values | Batch process, destructive testing |
| p-chart | Attribute, proportion defective | Pass/fail inspection |
| np-chart | Attribute, count defective | Fixed sample size defect count |
| c-chart | Attribute, count per unit | Defects per part |
| u-chart | Attribute, rate per unit | Variable sample size |

### Process Capability Indices

| Index | Formula | Interpretation |
|-------|---------|---------------|
| Cp | (USL - LSL) / 6σ | Process spread vs spec width |
| Cpk | min((USL - μ) / 3σ, (μ - LSL) / 3σ) | Process centering + spread |
| Pp | (USL - LSL) / 6s | Overall performance |
| Ppk | min((USL - μ) / 3s, (μ - LSL) / 3s) | Overall centering |

**Targets:**
- Cpk ≥ 1.33 — Acceptable process capability
- Cpk ≥ 1.67 — Good capability (safety-critical features)
- Cpk < 1.0 — Process not capable, requires improvement

## ISO 9001 Mapping

- **Clause 9.1:** Monitoring and measurement — SPC provides statistical evidence
- **Clause 8.5.1:** Production control — SPC charts monitor process stability
- **Clause 7.1.5:** Measuring resources — Equipment calibration affects SPC validity
- **Clause 10.3:** Continual improvement — SPC data drives improvement projects

## Common Manufacturing KPIs

| KPI | Target | Measurement |
|-----|--------|-------------|
| PPM (Parts Per Million defective) | ≤ 50 | Monthly |
| OEE (Overall Equipment Effectiveness) | ≥ 85% | Daily |
| Scrap rate | ≤ 1% | Weekly |
| First pass yield | ≥ 98% | Daily |
| Cpk (critical dimensions) | ≥ 1.33 | Per lot |
