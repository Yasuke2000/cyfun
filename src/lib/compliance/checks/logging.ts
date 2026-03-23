import { Client } from "@microsoft/microsoft-graph-client";
import type { ComplianceCheckResult, ComplianceFinding } from "@/lib/cyfun/types";

// PR.PT-1: Audit/log records maintained, documented, reviewed
export async function checkAuditLogging(
  client: Client
): Promise<ComplianceCheckResult> {
  const findings: ComplianceFinding[] = [];
  let totalItems = 0;
  let compliantItems = 0;

  try {
    // 1. Check if directory audit logs are flowing
    totalItems += 1;
    try {
      const auditLogs = await client
        .api("/auditLogs/directoryAudits")
        .top(5)
        .orderby("activityDateTime desc")
        .get();

      if (auditLogs.value && auditLogs.value.length > 0) {
        compliantItems += 1;
        const latestLog = new Date(auditLogs.value[0].activityDateTime);
        const hoursSinceLastLog =
          (Date.now() - latestLog.getTime()) / (1000 * 60 * 60);

        if (hoursSinceLastLog > 24) {
          findings.push({
            id: "stale-audit-logs",
            severity: "medium",
            title: "Audit logs may be stale",
            description: `Latest directory audit log is ${Math.round(hoursSinceLastLog)} hours old.`,
            recommendation: "Investigate why no recent audit events have been recorded.",
          });
        }
      } else {
        findings.push({
          id: "no-audit-logs",
          severity: "critical",
          title: "No directory audit logs found",
          description: "No audit log entries were returned from Entra ID.",
          recommendation:
            "Ensure Unified Audit Logging is enabled in Microsoft 365 compliance center.",
        });
      }
    } catch {
      findings.push({
        id: "audit-logs-error",
        severity: "high",
        title: "Unable to read directory audit logs",
        description: "Could not query directory audit logs.",
        recommendation: "Ensure AuditLog.Read.All permission is granted.",
      });
    }

    // 2. Check if sign-in logs are flowing
    totalItems += 1;
    try {
      const signInLogs = await client
        .api("/auditLogs/signIns")
        .top(5)
        .orderby("createdDateTime desc")
        .get();

      if (signInLogs.value && signInLogs.value.length > 0) {
        compliantItems += 1;
      } else {
        findings.push({
          id: "no-signin-logs",
          severity: "high",
          title: "No sign-in logs found",
          description: "No sign-in log entries were returned.",
          recommendation:
            "Ensure Azure AD Premium P1/P2 is licensed for sign-in log retention beyond 7 days.",
        });
      }
    } catch {
      findings.push({
        id: "signin-logs-error",
        severity: "medium",
        title: "Unable to read sign-in logs",
        description:
          "Could not query sign-in logs. This may require Azure AD Premium.",
        recommendation:
          "Azure AD Premium P1 is required for sign-in log access via Graph API.",
      });
    }

    // 3. Check Secure Score for audit-related recommendations
    totalItems += 1;
    try {
      const secureScores = await client
        .api("/security/secureScores")
        .top(1)
        .get();

      if (secureScores.value && secureScores.value.length > 0) {
        compliantItems += 1;
        const score = secureScores.value[0];
        const auditControls = score.controlScores?.filter(
          (cs: { controlName: string }) =>
            cs.controlName.toLowerCase().includes("audit") ||
            cs.controlName.toLowerCase().includes("log")
        );

        if (auditControls && auditControls.length > 0) {
          for (const ctrl of auditControls) {
            if (ctrl.score < ctrl.maxScore) {
              findings.push({
                id: `secure-score-${ctrl.controlName}`,
                severity: "info",
                title: `Secure Score: ${ctrl.controlName}`,
                description: `Score: ${ctrl.score}/${ctrl.maxScore}`,
                recommendation: ctrl.description || "Review Microsoft Secure Score recommendations.",
              });
            }
          }
        }
      }
    } catch {
      // Secure Score may not be available
    }

    const score =
      totalItems > 0 ? Math.round((compliantItems / totalItems) * 100) : 0;

    return {
      controlId: "PR.PT-1",
      status:
        score >= 95
          ? "compliant"
          : score >= 70
            ? "partially_compliant"
            : "non_compliant",
      score,
      totalItems,
      compliantItems,
      details: `${compliantItems}/${totalItems} logging checks passed. Directory audit logs and sign-in logs verified.`,
      findings,
      documentationMaturity: compliantItems === totalItems ? 3 : 2,
      implementationMaturity: score >= 95 ? 4 : score >= 70 ? 3 : 2,
      checkedAt: new Date(),
    };
  } catch (error) {
    return {
      controlId: "PR.PT-1",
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

// DE.AE-3: Event data collected and correlated
export async function checkEventCorrelation(
  client: Client
): Promise<ComplianceCheckResult> {
  const findings: ComplianceFinding[] = [];
  let totalItems = 0;
  let compliantItems = 0;

  try {
    // 1. Check for security alerts (indicates detection capability)
    totalItems += 1;
    try {
      const alerts = await client
        .api("/security/alerts_v2")
        .top(10)
        .orderby("createdDateTime desc")
        .get();

      if (alerts.value !== undefined) {
        compliantItems += 1;
        if (alerts.value.length > 0) {
          const openAlerts = alerts.value.filter(
            (a: { status: string }) => a.status !== "resolved"
          );
          if (openAlerts.length > 5) {
            findings.push({
              id: "many-open-alerts",
              severity: "high",
              title: `${openAlerts.length} unresolved security alerts`,
              description: "Multiple security alerts require investigation.",
              recommendation:
                "Review and triage all open security alerts. Establish a daily alert review process.",
            });
          }
        }
      }
    } catch {
      findings.push({
        id: "no-security-alerts",
        severity: "medium",
        title: "Unable to query security alerts",
        description: "Could not access Microsoft 365 security alerts.",
        recommendation: "Ensure SecurityAlert.Read.All permission is granted.",
      });
    }

    // 2. Check for audit log availability (correlation requires multiple sources)
    totalItems += 1;
    try {
      const auditLogs = await client
        .api("/auditLogs/directoryAudits")
        .top(1)
        .get();
      if (auditLogs.value?.length > 0) {
        compliantItems += 1;
      }
    } catch {
      findings.push({
        id: "no-audit-correlation",
        severity: "high",
        title: "Audit logs not available for correlation",
        description: "Cannot access directory audit logs for event correlation.",
        recommendation: "Enable and configure unified audit logging.",
      });
    }

    // 3. Check Microsoft Secure Score overall
    totalItems += 1;
    try {
      const secureScores = await client
        .api("/security/secureScores")
        .top(1)
        .get();

      if (secureScores.value?.length > 0) {
        const latest = secureScores.value[0];
        const percentage = (latest.currentScore / latest.maxScore) * 100;
        compliantItems += percentage >= 50 ? 1 : 0;

        if (percentage < 50) {
          findings.push({
            id: "low-secure-score",
            severity: "high",
            title: `Microsoft Secure Score: ${Math.round(percentage)}%`,
            description: `Current score: ${latest.currentScore}/${latest.maxScore}`,
            recommendation:
              "Review Secure Score recommendations in Microsoft 365 Defender portal.",
          });
        }
      }
    } catch {
      // Secure Score not available
    }

    const score =
      totalItems > 0 ? Math.round((compliantItems / totalItems) * 100) : 0;

    return {
      controlId: "DE.AE-3",
      status:
        score >= 95
          ? "compliant"
          : score >= 70
            ? "partially_compliant"
            : "non_compliant",
      score,
      totalItems,
      compliantItems,
      details: `${compliantItems}/${totalItems} event correlation checks passed. Security alerts and audit logs verified.`,
      findings,
      documentationMaturity: compliantItems === totalItems ? 3 : 2,
      implementationMaturity: score >= 95 ? 4 : score >= 70 ? 3 : 2,
      checkedAt: new Date(),
    };
  } catch (error) {
    return {
      controlId: "DE.AE-3",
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
