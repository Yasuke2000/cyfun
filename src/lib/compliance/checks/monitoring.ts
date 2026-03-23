import { Client } from "@microsoft/microsoft-graph-client";
import type { ComplianceCheckResult, ComplianceFinding } from "@/lib/cyfun/types";

// DE.CM-3: Personnel activity monitoring
export async function checkUserActivityMonitoring(
  client: Client
): Promise<ComplianceCheckResult> {
  const findings: ComplianceFinding[] = [];
  let totalItems = 0;
  let compliantItems = 0;

  try {
    // 1. Check sign-in logs for anomaly detection capability
    totalItems += 1;
    try {
      const signIns = await client
        .api("/auditLogs/signIns")
        .top(10)
        .orderby("createdDateTime desc")
        .get();

      if (signIns.value?.length > 0) {
        compliantItems += 1;

        // Check for risky sign-ins
        const riskySignIns = signIns.value.filter(
          (s: { riskLevelDuringSignIn: string }) =>
            s.riskLevelDuringSignIn !== "none" && s.riskLevelDuringSignIn !== "hidden"
        );
        if (riskySignIns.length > 0) {
          findings.push({
            id: "risky-signins",
            severity: "high",
            title: `${riskySignIns.length} risky sign-ins detected recently`,
            description: "Recent sign-ins flagged as risky by Entra ID Protection.",
            recommendation:
              "Investigate risky sign-ins in Entra ID > Security > Risky sign-ins. Configure risk-based Conditional Access policies.",
          });
        }
      }
    } catch {
      findings.push({
        id: "no-signin-monitoring",
        severity: "high",
        title: "Sign-in monitoring not available",
        description: "Cannot access sign-in logs for activity monitoring.",
        recommendation: "Ensure Azure AD Premium P1 license for sign-in log access.",
      });
    }

    // 2. Check Identity Protection risk detections
    totalItems += 1;
    try {
      const riskDetections = await client
        .api("/identityProtection/riskDetections")
        .top(10)
        .orderby("activityDateTime desc")
        .get();

      if (riskDetections.value !== undefined) {
        compliantItems += 1;
        const activeRisks = riskDetections.value.filter(
          (r: { riskState: string }) => r.riskState === "atRisk"
        );
        if (activeRisks.length > 0) {
          findings.push({
            id: "active-risk-detections",
            severity: "high",
            title: `${activeRisks.length} active risk detections`,
            description: "Entra ID Protection has detected ongoing risks.",
            recommendation:
              "Review and remediate risk detections in Entra ID > Security > Identity Protection.",
          });
        }
      }
    } catch {
      findings.push({
        id: "no-risk-detection",
        severity: "medium",
        title: "Identity Protection risk detection not available",
        description:
          "Cannot access risk detections. Requires Azure AD Premium P2.",
        recommendation:
          "Azure AD Premium P2 is recommended for automated risk detection and response.",
      });
    }

    // 3. Check for risky users
    totalItems += 1;
    try {
      const riskyUsers = await client
        .api("/identityProtection/riskyUsers")
        .filter("riskState eq 'atRisk'")
        .top(20)
        .get();

      if (riskyUsers.value !== undefined) {
        compliantItems += 1;
        if (riskyUsers.value.length > 0) {
          findings.push({
            id: "risky-users",
            severity: "critical",
            title: `${riskyUsers.value.length} users currently at risk`,
            description:
              "Users flagged as risky require immediate investigation.",
            recommendation:
              "Review risky users. Force password reset and MFA re-registration for confirmed compromised accounts.",
          });
        }
      }
    } catch {
      // P2 feature
    }

    const score =
      totalItems > 0 ? Math.round((compliantItems / totalItems) * 100) : 0;

    return {
      controlId: "DE.CM-3",
      status:
        score >= 95
          ? "compliant"
          : score >= 70
            ? "partially_compliant"
            : "non_compliant",
      score,
      totalItems,
      compliantItems,
      details: `${compliantItems}/${totalItems} monitoring capabilities verified. Sign-in monitoring, risk detection, and risky user tracking assessed.`,
      findings,
      documentationMaturity: compliantItems > 0 ? 3 : 1,
      implementationMaturity: score >= 95 ? 4 : score >= 70 ? 3 : 2,
      checkedAt: new Date(),
    };
  } catch (error) {
    return {
      controlId: "DE.CM-3",
      status: "not_assessed",
      score: 0,
      totalItems: 0,
      compliantItems: 0,
      details: `Check failed: ${error instanceof Error ? error.message : "Unknown error"}`,
      findings: [],
      documentationMaturity: 1,
      implementationMaturity: 1,
      checkedAt: new Date(),
    };
  }
}
