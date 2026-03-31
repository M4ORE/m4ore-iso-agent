/**
 * Compliance Scorer — calculates ISO 9001 compliance scores.
 * Used by gap-analysis and metrics-calculator skills.
 */

export interface ClauseAssessment {
  clause: string;
  title: string;
  status: "compliant" | "partial" | "non_compliant" | "na";
  findings: string[];
  recommendations: string[];
  weight: number;
}

export interface ComplianceScore {
  overall: number;
  byClause: Map<string, number>;
  assessments: ClauseAssessment[];
  summary: {
    compliant: number;
    partial: number;
    nonCompliant: number;
    na: number;
    total: number;
  };
}

const CLAUSE_WEIGHTS: Record<string, number> = {
  "4": 1.0,   // Context
  "5": 1.0,   // Leadership
  "6": 1.2,   // Planning (risk-based, slightly higher)
  "7": 1.0,   // Support
  "8": 1.5,   // Operation (highest impact)
  "9": 1.2,   // Performance evaluation
  "10": 1.3,  // Improvement
};

export function scoreAssessments(assessments: ClauseAssessment[]): ComplianceScore {
  const applicable = assessments.filter((a) => a.status !== "na");

  if (applicable.length === 0) {
    return {
      overall: 0,
      byClause: new Map(),
      assessments,
      summary: { compliant: 0, partial: 0, nonCompliant: 0, na: assessments.length, total: assessments.length },
    };
  }

  let weightedSum = 0;
  let totalWeight = 0;
  const byClause = new Map<string, number>();

  for (const assessment of applicable) {
    const mainClause = assessment.clause.split(".")[0];
    const weight = assessment.weight || CLAUSE_WEIGHTS[mainClause] || 1.0;

    let score: number;
    switch (assessment.status) {
      case "compliant":
        score = 1.0;
        break;
      case "partial":
        score = 0.5;
        break;
      case "non_compliant":
        score = 0.0;
        break;
      default:
        score = 0.0;
    }

    weightedSum += score * weight;
    totalWeight += weight;

    const clauseKey = mainClause;
    const existing = byClause.get(clauseKey);
    if (existing !== undefined) {
      // Average within same clause
      byClause.set(clauseKey, (existing + score * 100) / 2);
    } else {
      byClause.set(clauseKey, score * 100);
    }
  }

  const overall = totalWeight > 0 ? Math.round((weightedSum / totalWeight) * 100) : 0;

  return {
    overall,
    byClause,
    assessments,
    summary: {
      compliant: assessments.filter((a) => a.status === "compliant").length,
      partial: assessments.filter((a) => a.status === "partial").length,
      nonCompliant: assessments.filter((a) => a.status === "non_compliant").length,
      na: assessments.filter((a) => a.status === "na").length,
      total: assessments.length,
    },
  };
}

export function formatScoreReport(score: ComplianceScore): string {
  const lines: string[] = [];

  lines.push("# Compliance Score Report");
  lines.push("");
  lines.push(`**Overall Compliance: ${score.overall}%**`);
  lines.push("");
  lines.push("## Summary");
  lines.push(`- Compliant: ${score.summary.compliant}`);
  lines.push(`- Partial: ${score.summary.partial}`);
  lines.push(`- Non-compliant: ${score.summary.nonCompliant}`);
  lines.push(`- Not applicable: ${score.summary.na}`);
  lines.push(`- Total assessed: ${score.summary.total}`);
  lines.push("");

  lines.push("## Per-Clause Scores");
  lines.push("| Clause | Score |");
  lines.push("|--------|-------|");
  for (const [clause, clauseScore] of score.byClause) {
    lines.push(`| Clause ${clause} | ${Math.round(clauseScore)}% |`);
  }
  lines.push("");

  const nonCompliant = score.assessments.filter(
    (a) => a.status === "non_compliant"
  );
  if (nonCompliant.length > 0) {
    lines.push("## Non-Compliant Items (Priority)");
    for (const item of nonCompliant) {
      lines.push(`### ${item.clause}: ${item.title}`);
      lines.push("**Findings:**");
      for (const f of item.findings) {
        lines.push(`- ${f}`);
      }
      lines.push("**Recommendations:**");
      for (const r of item.recommendations) {
        lines.push(`- ${r}`);
      }
      lines.push("");
    }
  }

  return lines.join("\n");
}
