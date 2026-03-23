import { Client } from "@microsoft/microsoft-graph-client";
import { getAllPages } from "@/lib/auth/graph-client";
import type { ComplianceCheckResult, ComplianceFinding } from "@/lib/cyfun/types";

interface ConditionalAccessPolicy {
  id: string;
  displayName: string;
  state: "enabled" | "disabled" | "enabledForReportingButNotEnforced";
  conditions: {
    users?: {
      includeUsers?: string[];
      excludeUsers?: string[];
    };
    applications?: {
      includeApplications?: string[];
    };
  };
  grantControls?: {
    builtInControls?: string[];
    operator?: string;
  };
}

interface UserRegistrationDetail {
  id: string;
  userPrincipalName: string;
  userDisplayName: string;
  isMfaRegistered: boolean;
  isMfaCapable: boolean;
  methodsRegistered: string[];
  defaultMfaMethod: string;
  userType: string;
}

// PR.AC-3(b): Remote access is secured with MFA
export async function checkMfaEnforcement(
  client: Client
): Promise<ComplianceCheckResult> {
  const findings: ComplianceFinding[] = [];
  let totalItems = 0;
  let compliantItems = 0;

  try {
    // 1. Check Conditional Access policies for MFA enforcement
    const policies = await getAllPages<ConditionalAccessPolicy>(
      client,
      "/identity/conditionalAccess/policies"
    );

    const mfaPolicies = policies.filter(
      (p) =>
        p.state === "enabled" &&
        p.grantControls?.builtInControls?.includes("mfa")
    );

    const hasGlobalMfaPolicy = mfaPolicies.some(
      (p) =>
        p.conditions.users?.includeUsers?.includes("All") &&
        p.conditions.applications?.includeApplications?.includes("All")
    );

    if (!hasGlobalMfaPolicy) {
      findings.push({
        id: "no-global-mfa",
        severity: "critical",
        title: "No global MFA Conditional Access policy",
        description:
          "No enabled Conditional Access policy requires MFA for all users on all cloud apps.",
        recommendation:
          "Create a Conditional Access policy: All users → All cloud apps → Require MFA. Exclude break-glass accounts only.",
      });
    }

    if (mfaPolicies.length === 0) {
      findings.push({
        id: "no-mfa-policies",
        severity: "critical",
        title: "No MFA Conditional Access policies found",
        description: "No enabled Conditional Access policies require multi-factor authentication.",
        recommendation:
          "Implement Conditional Access policies requiring MFA for at minimum: all admin roles, all remote access, and all cloud applications.",
      });
    }

    // Check for legacy auth blocking
    const legacyAuthBlocked = policies.some(
      (p) =>
        p.state === "enabled" &&
        p.grantControls?.builtInControls?.includes("block")
    );

    if (!legacyAuthBlocked) {
      findings.push({
        id: "legacy-auth",
        severity: "high",
        title: "Legacy authentication may not be blocked",
        description:
          "No Conditional Access policy was found that blocks legacy authentication protocols.",
        recommendation:
          "Create a policy to block legacy authentication. Legacy protocols (POP3, IMAP, SMTP AUTH) bypass MFA.",
      });
    }

    // 2. Check user MFA registration status
    const registrationDetails = await getAllPages<UserRegistrationDetail>(
      client,
      "/reports/authenticationMethods/userRegistrationDetails?$top=999"
    );

    totalItems = registrationDetails.filter(
      (u) => u.userType !== "Guest"
    ).length;

    for (const user of registrationDetails) {
      if (user.userType === "Guest") continue;

      if (user.isMfaRegistered && user.isMfaCapable) {
        compliantItems++;
      } else {
        findings.push({
          id: `mfa-not-registered-${user.id}`,
          severity: "high",
          title: "User not MFA registered",
          description: `${user.userDisplayName} (${user.userPrincipalName}) has not registered for MFA`,
          resource: user.userPrincipalName,
          recommendation:
            "Contact user to register MFA methods. Use Microsoft Authenticator app (not SMS).",
        });
      }
    }

    // Check for SMS as primary MFA method
    const smsUsers = registrationDetails.filter(
      (u) => u.defaultMfaMethod === "mobilePhone" && u.userType !== "Guest"
    );
    if (smsUsers.length > 0) {
      findings.push({
        id: "sms-mfa",
        severity: "medium",
        title: `${smsUsers.length} users using SMS for MFA`,
        description:
          "SMS-based MFA is vulnerable to SIM-swapping attacks. Microsoft Authenticator or FIDO2 keys are recommended.",
        recommendation:
          "Migrate users from SMS to Microsoft Authenticator app or FIDO2 security keys.",
      });
    }

    const score =
      totalItems > 0 ? Math.round((compliantItems / totalItems) * 100) : 0;
    const policyScore = hasGlobalMfaPolicy ? 100 : mfaPolicies.length > 0 ? 50 : 0;
    const combinedScore = Math.round((score * 0.6 + policyScore * 0.4));

    return {
      controlId: "PR.AC-3(b)",
      status:
        combinedScore >= 95
          ? "compliant"
          : combinedScore >= 70
            ? "partially_compliant"
            : "non_compliant",
      score: combinedScore,
      totalItems,
      compliantItems,
      details: `${compliantItems}/${totalItems} users MFA registered. ${mfaPolicies.length} MFA Conditional Access policies active. ${hasGlobalMfaPolicy ? "Global MFA policy found." : "No global MFA policy."}`,
      findings,
      documentationMaturity: mfaPolicies.length > 0 ? 3 : 1,
      implementationMaturity:
        combinedScore >= 95 ? 4 : combinedScore >= 70 ? 3 : combinedScore >= 40 ? 2 : 1,
      checkedAt: new Date(),
    };
  } catch (error) {
    return {
      controlId: "PR.AC-3(b)",
      status: "not_assessed",
      score: 0,
      totalItems: 0,
      compliantItems: 0,
      details: `Check failed: ${error instanceof Error ? error.message : "Unknown error"}`,
      findings: [
        {
          id: "error",
          severity: "critical",
          title: "MFA check failed",
          description: `Unable to query MFA status: ${error instanceof Error ? error.message : "Unknown error"}`,
          recommendation:
            "Ensure the app has Policy.Read.All and UserAuthenticationMethod.Read.All permissions.",
        },
      ],
      documentationMaturity: 1,
      implementationMaturity: 1,
      checkedAt: new Date(),
    };
  }
}
