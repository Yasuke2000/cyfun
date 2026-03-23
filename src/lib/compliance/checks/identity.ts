import { Client } from "@microsoft/microsoft-graph-client";
import { getAllPages } from "@/lib/auth/graph-client";
import type { ComplianceCheckResult, ComplianceFinding } from "@/lib/cyfun/types";

interface GraphUser {
  id: string;
  displayName: string;
  userPrincipalName: string;
  accountEnabled: boolean;
  signInActivity?: {
    lastSignInDateTime?: string;
  };
  createdDateTime: string;
  userType: string;
}

// PR.AC-1: Identities and credentials are managed
export async function checkIdentityManagement(
  client: Client
): Promise<ComplianceCheckResult> {
  const findings: ComplianceFinding[] = [];
  let totalItems = 0;
  let compliantItems = 0;

  try {
    // 1. Get all users
    const users = await getAllPages<GraphUser>(
      client,
      "/users?$select=id,displayName,userPrincipalName,accountEnabled,signInActivity,createdDateTime,userType&$top=999"
    );
    totalItems = users.length;

    // 2. Check for disabled/stale accounts
    const now = new Date();
    const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);

    let staleAccounts = 0;
    let guestAccounts = 0;

    for (const user of users) {
      let isCompliant = true;

      // Check for stale accounts (no sign-in in 90 days but still enabled)
      if (user.accountEnabled && user.signInActivity?.lastSignInDateTime) {
        const lastSignIn = new Date(user.signInActivity.lastSignInDateTime);
        if (lastSignIn < ninetyDaysAgo) {
          staleAccounts++;
          isCompliant = false;
          findings.push({
            id: `stale-${user.id}`,
            severity: "medium",
            title: "Stale account detected",
            description: `User ${user.userPrincipalName} has not signed in since ${lastSignIn.toISOString().split("T")[0]}`,
            resource: user.userPrincipalName,
            recommendation:
              "Review account necessity. Disable if no longer needed or contact the user.",
          });
        }
      }

      // Track guest accounts
      if (user.userType === "Guest") {
        guestAccounts++;
      }

      if (isCompliant) compliantItems++;
    }

    // 3. Check password policies via domains
    try {
      const domains = await client.api("/domains").get();
      for (const domain of domains.value || []) {
        if (domain.passwordValidityPeriodInDays && domain.passwordValidityPeriodInDays > 365) {
          findings.push({
            id: `pwd-policy-${domain.id}`,
            severity: "low",
            title: "Long password validity period",
            description: `Domain ${domain.id} has password validity of ${domain.passwordValidityPeriodInDays} days`,
            resource: domain.id,
            recommendation:
              "Consider reducing password validity period or implementing passwordless authentication.",
          });
        }
      }
    } catch {
      // Domain read may not be available
    }

    if (staleAccounts > 0) {
      findings.push({
        id: "stale-summary",
        severity: "high",
        title: `${staleAccounts} stale accounts found`,
        description: `${staleAccounts} enabled accounts have not signed in for over 90 days`,
        recommendation:
          "Review and disable or delete stale accounts to reduce attack surface.",
      });
    }

    if (guestAccounts > 5) {
      findings.push({
        id: "guest-accounts",
        severity: "info",
        title: `${guestAccounts} guest accounts present`,
        description: `The tenant has ${guestAccounts} external guest accounts`,
        recommendation:
          "Review guest accounts quarterly. Remove guests who no longer need access.",
      });
    }

    const score = totalItems > 0 ? Math.round((compliantItems / totalItems) * 100) : 0;

    return {
      controlId: "PR.AC-1",
      status:
        score >= 95
          ? "compliant"
          : score >= 70
            ? "partially_compliant"
            : "non_compliant",
      score,
      totalItems,
      compliantItems,
      details: `${compliantItems}/${totalItems} user accounts are properly managed. ${staleAccounts} stale accounts found. ${guestAccounts} guest accounts present.`,
      findings,
      documentationMaturity: 3,
      implementationMaturity: score >= 95 ? 4 : score >= 70 ? 3 : 2,
      checkedAt: new Date(),
    };
  } catch (error) {
    return {
      controlId: "PR.AC-1",
      status: "not_assessed",
      score: 0,
      totalItems: 0,
      compliantItems: 0,
      details: `Check failed: ${error instanceof Error ? error.message : "Unknown error"}`,
      findings: [
        {
          id: "error",
          severity: "critical",
          title: "Identity check failed",
          description: `Unable to query user accounts: ${error instanceof Error ? error.message : "Unknown error"}`,
          recommendation:
            "Ensure the app has User.Read.All and Directory.Read.All permissions with admin consent.",
        },
      ],
      documentationMaturity: 1,
      implementationMaturity: 1,
      checkedAt: new Date(),
    };
  }
}
