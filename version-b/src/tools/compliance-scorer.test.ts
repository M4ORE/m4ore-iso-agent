import { describe, it, expect } from "vitest";
import {
  scoreAssessments,
  formatScoreReport,
  type ClauseAssessment,
} from "./compliance-scorer.js";

describe("Compliance Scorer", () => {
  it("should score 0% for empty assessment list", () => {
    const result = scoreAssessments([]);
    expect(result.overall).toBe(0);
    expect(result.summary.total).toBe(0);
  });

  it("should score 100% for fully compliant assessments", () => {
    const assessments: ClauseAssessment[] = [
      { clause: "4.1", title: "Context", status: "compliant", findings: [], recommendations: [], weight: 1 },
      { clause: "5.1", title: "Leadership", status: "compliant", findings: [], recommendations: [], weight: 1 },
      { clause: "7.5", title: "Documents", status: "compliant", findings: [], recommendations: [], weight: 1 },
    ];
    const result = scoreAssessments(assessments);
    expect(result.overall).toBe(100);
    expect(result.summary.compliant).toBe(3);
  });

  it("should score 0% for fully non-compliant assessments", () => {
    const assessments: ClauseAssessment[] = [
      { clause: "4.1", title: "Context", status: "non_compliant", findings: ["Missing"], recommendations: ["Create"], weight: 1 },
      { clause: "9.2", title: "Audit", status: "non_compliant", findings: ["No audit"], recommendations: ["Plan"], weight: 1 },
    ];
    const result = scoreAssessments(assessments);
    expect(result.overall).toBe(0);
    expect(result.summary.nonCompliant).toBe(2);
  });

  it("should score 50% for all partial assessments", () => {
    const assessments: ClauseAssessment[] = [
      { clause: "4.1", title: "Context", status: "partial", findings: [], recommendations: [], weight: 1 },
      { clause: "5.1", title: "Leadership", status: "partial", findings: [], recommendations: [], weight: 1 },
    ];
    const result = scoreAssessments(assessments);
    expect(result.overall).toBe(50);
    expect(result.summary.partial).toBe(2);
  });

  it("should exclude N/A items from scoring", () => {
    const assessments: ClauseAssessment[] = [
      { clause: "4.1", title: "Context", status: "compliant", findings: [], recommendations: [], weight: 1 },
      { clause: "8.3", title: "Design", status: "na", findings: [], recommendations: [], weight: 1 },
    ];
    const result = scoreAssessments(assessments);
    expect(result.overall).toBe(100);
    expect(result.summary.na).toBe(1);
    expect(result.summary.compliant).toBe(1);
  });

  it("should apply clause weights correctly", () => {
    const assessments: ClauseAssessment[] = [
      { clause: "8.1", title: "Operations", status: "compliant", findings: [], recommendations: [], weight: 1.5 },
      { clause: "4.1", title: "Context", status: "non_compliant", findings: ["Missing"], recommendations: ["Create"], weight: 1.0 },
    ];
    const result = scoreAssessments(assessments);
    // Weighted: (1.0 * 1.5 + 0.0 * 1.0) / (1.5 + 1.0) = 1.5 / 2.5 = 0.6 = 60%
    expect(result.overall).toBe(60);
  });

  it("should identify specific missing clauses", () => {
    const assessments: ClauseAssessment[] = [
      { clause: "7.5", title: "Documents", status: "non_compliant", findings: ["No doc control"], recommendations: ["Implement QP-01"], weight: 1 },
      { clause: "9.2", title: "Audit", status: "non_compliant", findings: ["No audits"], recommendations: ["Plan audit"], weight: 1 },
      { clause: "4.1", title: "Context", status: "compliant", findings: [], recommendations: [], weight: 1 },
    ];
    const result = scoreAssessments(assessments);

    const nonCompliant = result.assessments.filter(a => a.status === "non_compliant");
    expect(nonCompliant).toHaveLength(2);
    expect(nonCompliant.map(a => a.clause)).toContain("7.5");
    expect(nonCompliant.map(a => a.clause)).toContain("9.2");
  });

  it("should generate readable score report", () => {
    const assessments: ClauseAssessment[] = [
      { clause: "4.1", title: "Context", status: "compliant", findings: [], recommendations: [], weight: 1 },
      { clause: "7.5", title: "Documents", status: "non_compliant", findings: ["No doc control"], recommendations: ["Implement QP-01"], weight: 1 },
    ];
    const score = scoreAssessments(assessments);
    const report = formatScoreReport(score);

    expect(report).toContain("Compliance Score Report");
    expect(report).toContain("50%");
    expect(report).toContain("Non-Compliant Items");
    expect(report).toContain("No doc control");
  });
});
