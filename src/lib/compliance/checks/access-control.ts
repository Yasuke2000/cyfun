import { Client } from "@microsoft/microsoft-graph-client";
import { getAllPages } from "@/lib/auth/graph-client";
import type { ComplianceCheckResult, ComplianceFinding } from "@/lib/cyfun/types";

interface RoleAssignment {
  id: string;
  principalId: string;
  roleDefinitionId: string;
  directoryScopeId: string;
}

interface DirectoryRole {
  id: string;
  displayName: string;
  roleTemplateId: string;
}

interface RoleMember {
  id: string;
  displayName: string;
  userPrincipalName: string;
  userType?: string;
}

// Well-known role template IDs
const GLOBAL_ADMIN_ROLE = "62e90394-69f5-4237-9190-012177145e10";
const PRIVILEGED_ROLES = [
  "62e90394-69f5-4237-9190-012177145e10", // Global Administrator
  "e8611ab8-c189-46e8-94e1-60213ab1f814", // Privileged Role Administrator
  "194ae4cb-b126-40b2-bd5b-6091b380977d", // Security Administrator
  "f28a1f50-f6e7-4571-818b-6a12f2af6b6c", // SharePoint Administrator
  "29232cdf-9323-42fd-ade2-1d097af3e4de", // Exchange Administrator
  "fe930be7-5e62-47db-91af-98c3a49a38b1", // User Administrator
];

// PR.AC-4(a): Access permissions managed
export async function checkAccessPermissions(
  client: Client
): Promise<ComplianceCheckResult> {
  const findings: ComplianceFinding[] = [];

  try {
    const roleAssignments = await getAllPages<RoleAssignment>(
      client,
      "/roleManagement/directory/roleAssignments?$expand=principal"
    );

    const totalAssignments = roleAssignments.length;
    let compliantItems = 0;

    // Check for PIM (eligible assignments = good practice)
    let pimEnabled = false;
    try {
      const eligibleRoles = await client
        .api("/roleManagement/directory/roleEligibilitySchedules")
        .top(1)
        .get();
      pimEnabled = (eligibleRoles.value?.length || 0) > 0;
    } catch {
      // PIM may not be available (requires P2 license)
    }

    if (!pimEnabled) {
      findings.push({
        id: "no-pim",
        severity: "medium",
        title: "Privileged Identity Management not detected",
        description:
          "PIM provides just-in-time privileged access. All role assignments appear to be permanent.",
        recommendation:
          "Enable Azure AD PIM to convert permanent role assignments to eligible (just-in-time) assignments.",
      });
    }

    // Count roles per area
    const privilegedAssignments = roleAssignments.filter((ra) =>
      PRIVILEGED_ROLES.includes(ra.roleDefinitionId)
    );

    if (privilegedAssignments.length > 10) {
      findings.push({
        id: "too-many-privileged",
        severity: "high",
        title: `${privilegedAssignments.length} privileged role assignments`,
        description:
          "High number of privileged role assignments increases attack surface.",
        recommendation:
          "Review all privileged role assignments. Remove unnecessary ones. Convert to PIM eligible assignments.",
      });
    }

    compliantItems = totalAssignments - findings.length;
    const score = totalAssignments > 0
      ? Math.round(Math.max(0, (compliantItems / totalAssignments) * 100))
      : 50;

    return {
      controlId: "PR.AC-4(a)",
      status: score >= 95 ? "compliant" : score >= 70 ? "partially_compliant" : "non_compliant",
      score,
      totalItems: totalAssignments,
      compliantItems: Math.max(0, compliantItems),
      details: `${totalAssignments} role assignments found. ${privilegedAssignments.length} privileged. PIM: ${pimEnabled ? "active" : "not detected"}.`,
      findings,
      documentationMaturity: 3,
      implementationMaturity: score >= 95 ? 4 : score >= 70 ? 3 : 2,
      checkedAt: new Date(),
    };
  } catch (error) {
    return {
      controlId: "PR.AC-4(a)",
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

// PR.AC-4(b): Critical information access identified
export async function checkCriticalAccess(
  client: Client
): Promise<ComplianceCheckResult> {
  const findings: ComplianceFinding[] = [];

  try {
    // Check Global Admin count
    const globalAdmins: RoleMember[] = [];
    try {
      const response = await client
        .api(`/directoryRoles/roleTemplateId=${GLOBAL_ADMIN_ROLE}/members`)
        .get();
      globalAdmins.push(...(response.value || []));
    } catch {
      // Try alternate approach
      const roles = await client.api("/directoryRoles").get();
      const gaRole = roles.value?.find(
        (r: DirectoryRole) => r.roleTemplateId === GLOBAL_ADMIN_ROLE
      );
      if (gaRole) {
        const members = await client
          .api(`/directoryRoles/${gaRole.id}/members`)
          .get();
        globalAdmins.push(...(members.value || []));
      }
    }

    const totalItems = globalAdmins.length;
    let compliantItems = 0;

    if (globalAdmins.length > 4) {
      findings.push({
        id: "too-many-ga",
        severity: "critical",
        title: `${globalAdmins.length} Global Administrators`,
        description: `Best practice is 2-4 Global Administrators. Found ${globalAdmins.length}.`,
        recommendation:
          "Reduce Global Administrator count to 2-4. Use more specific admin roles instead.",
      });
    } else {
      compliantItems = globalAdmins.length;
    }

    // Check for guest accounts with privileged roles
    const guestAdmins = globalAdmins.filter(
      (m) => (m as RoleMember & { userType?: string }).userType === "Guest"
    );
    if (guestAdmins.length > 0) {
      findings.push({
        id: "guest-admins",
        severity: "critical",
        title: `${guestAdmins.length} guest accounts with Global Admin role`,
        description: "External guest accounts should never have Global Administrator privileges.",
        recommendation: "Remove Global Administrator role from all guest accounts immediately.",
      });
    }

    // Check SharePoint external sharing settings
    try {
      const spSettings = await client.api("/admin/sharepoint/settings").get();
      if (
        spSettings.sharingCapability === "ExternalUserAndGuestSharing" ||
        spSettings.sharingCapability === "ExternalUserSharingOnly"
      ) {
        findings.push({
          id: "sp-external-sharing",
          severity: "medium",
          title: "SharePoint external sharing is enabled",
          description: `Sharing level: ${spSettings.sharingCapability}`,
          recommendation:
            "Review external sharing settings. Consider restricting to 'Existing guests only' or 'Only people in your organization'.",
        });
      }
    } catch {
      // SharePoint settings may not be accessible
    }

    const score =
      totalItems > 0
        ? Math.round((Math.max(0, compliantItems) / Math.max(1, totalItems)) * 100)
        : 50;

    return {
      controlId: "PR.AC-4(b)",
      status: score >= 95 ? "compliant" : score >= 70 ? "partially_compliant" : "non_compliant",
      score: Math.min(100, score),
      totalItems,
      compliantItems: Math.max(0, compliantItems),
      details: `${globalAdmins.length} Global Admins (recommended: 2-4). ${guestAdmins.length} guest admins.`,
      findings,
      documentationMaturity: 3,
      implementationMaturity: score >= 95 ? 4 : score >= 70 ? 3 : 2,
      checkedAt: new Date(),
    };
  } catch (error) {
    return {
      controlId: "PR.AC-4(b)",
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

// PR.AC-4(c): Least privilege enforced
export async function checkLeastPrivilege(
  client: Client
): Promise<ComplianceCheckResult> {
  const findings: ComplianceFinding[] = [];

  try {
    // Check total privileged role assignments
    const roleAssignments = await getAllPages<RoleAssignment>(
      client,
      "/roleManagement/directory/roleAssignments"
    );

    const globalAdminAssignments = roleAssignments.filter(
      (ra) => ra.roleDefinitionId === GLOBAL_ADMIN_ROLE
    );

    const totalItems = roleAssignments.length;
    let compliantItems = totalItems;

    if (globalAdminAssignments.length > 4) {
      const excess = globalAdminAssignments.length - 4;
      compliantItems -= excess;
      findings.push({
        id: "excess-ga",
        severity: "critical",
        title: `Excessive Global Admin assignments (${globalAdminAssignments.length})`,
        description:
          "More than 4 Global Administrators violates least privilege principle.",
        recommendation: "Reduce to 2-4 Global Admins. Assign specific admin roles instead.",
      });
    }

    // Check authorization policy for default user permissions
    try {
      const authPolicy = await client.api("/policies/authorizationPolicy").get();
      const defaultPerms = authPolicy.defaultUserRolePermissions;

      if (defaultPerms?.allowedToCreateApps) {
        findings.push({
          id: "users-create-apps",
          severity: "medium",
          title: "Users can register applications",
          description: "Default users are allowed to create app registrations.",
          recommendation:
            "Restrict app registration to admins only in Entra ID > User settings.",
        });
        compliantItems -= 1;
      }

      if (defaultPerms?.allowedToCreateSecurityGroups) {
        findings.push({
          id: "users-create-groups",
          severity: "low",
          title: "Users can create security groups",
          description: "Default users are allowed to create security groups.",
          recommendation:
            "Consider restricting group creation to admins or specific users.",
        });
      }
    } catch {
      // Authorization policy may not be accessible
    }

    const score = totalItems > 0
      ? Math.round((Math.max(0, compliantItems) / totalItems) * 100)
      : 50;

    return {
      controlId: "PR.AC-4(c)",
      status: score >= 95 ? "compliant" : score >= 70 ? "partially_compliant" : "non_compliant",
      score,
      totalItems,
      compliantItems: Math.max(0, compliantItems),
      details: `${totalItems} role assignments reviewed. ${globalAdminAssignments.length} Global Admin assignments.`,
      findings,
      documentationMaturity: 3,
      implementationMaturity: score >= 95 ? 4 : score >= 70 ? 3 : 2,
      checkedAt: new Date(),
    };
  } catch (error) {
    return {
      controlId: "PR.AC-4(c)",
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

// PR.AC-4(d): No admin privileges for daily tasks
export async function checkAdminSeparation(
  client: Client
): Promise<ComplianceCheckResult> {
  const findings: ComplianceFinding[] = [];

  try {
    // Get all privileged role members
    const roles = await client.api("/directoryRoles").get();
    const privilegedRoleIds = new Set(PRIVILEGED_ROLES);

    const adminUsers = new Map<string, { displayName: string; upn: string; roles: string[] }>();

    for (const role of roles.value || []) {
      if (!privilegedRoleIds.has(role.roleTemplateId)) continue;

      try {
        const members = await client
          .api(`/directoryRoles/${role.id}/members`)
          .get();

        for (const member of members.value || []) {
          if (!adminUsers.has(member.id)) {
            adminUsers.set(member.id, {
              displayName: member.displayName,
              upn: member.userPrincipalName,
              roles: [],
            });
          }
          adminUsers.get(member.id)!.roles.push(role.displayName);
        }
      } catch {
        // Skip roles we can't read
      }
    }

    const totalItems = adminUsers.size;
    let compliantItems = 0;

    for (const [, user] of adminUsers) {
      // Check if admin account appears to be a dedicated admin account
      // Heuristic: dedicated admin accounts often have "admin" prefix/suffix
      const isDedicatedAdmin =
        user.upn.toLowerCase().includes("admin") ||
        user.upn.toLowerCase().includes("adm-") ||
        user.upn.toLowerCase().includes("-adm");

      if (isDedicatedAdmin) {
        compliantItems++;
      } else {
        findings.push({
          id: `non-dedicated-admin-${user.upn}`,
          severity: "high",
          title: `Non-dedicated admin account: ${user.displayName}`,
          description: `${user.upn} has privileged roles (${user.roles.join(", ")}) but does not appear to be a dedicated admin account.`,
          resource: user.upn,
          recommendation:
            "Create a dedicated admin account (e.g., admin-firstname@domain.com) without a mailbox. Use the regular account for daily tasks.",
        });
      }
    }

    // Also check if admin accounts have licenses (they shouldn't for pure admin)
    if (adminUsers.size === 0) {
      return {
        controlId: "PR.AC-4(d)",
        status: "not_assessed",
        score: 0,
        totalItems: 0,
        compliantItems: 0,
        details: "No privileged role members found to assess.",
        findings: [],
        documentationMaturity: 1,
        implementationMaturity: 1,
        checkedAt: new Date(),
      };
    }

    const score = Math.round((compliantItems / totalItems) * 100);

    return {
      controlId: "PR.AC-4(d)",
      status: score >= 95 ? "compliant" : score >= 70 ? "partially_compliant" : "non_compliant",
      score,
      totalItems,
      compliantItems,
      details: `${compliantItems}/${totalItems} admin accounts appear to be dedicated admin accounts. ${totalItems - compliantItems} may be used for daily tasks.`,
      findings,
      documentationMaturity: compliantItems === totalItems ? 4 : 2,
      implementationMaturity: score >= 95 ? 4 : score >= 70 ? 3 : 2,
      checkedAt: new Date(),
    };
  } catch (error) {
    return {
      controlId: "PR.AC-4(d)",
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
