import { Client } from "@microsoft/microsoft-graph-client";
import { CYFUN_CONTROLS, CYFUN_FUNCTIONS } from "@/lib/cyfun/controls";
import type {
  ComplianceCheckResult,
  ComplianceSnapshot,
  CyFunFunction,
} from "@/lib/cyfun/types";

// Import all automated check functions
import { checkIdentityManagement } from "./checks/identity";
import { checkMfaEnforcement } from "./checks/mfa";
import {
  checkAccessPermissions,
  checkCriticalAccess,
  checkLeastPrivilege,
  checkAdminSeparation,
} from "./checks/access-control";
import { checkPatchManagement } from "./checks/patching";
import { checkAuditLogging, checkEventCorrelation } from "./checks/logging";
import { checkUserActivityMonitoring } from "./checks/monitoring";
import { checkAntimalware } from "./checks/antimalware";

// Registry mapping control IDs to their check functions
const CHECK_REGISTRY: Record<
  string,
  (client: Client) => Promise<ComplianceCheckResult>
> = {
  "PR.AC-1": checkIdentityManagement,
  "PR.AC-3(b)": checkMfaEnforcement,
  "PR.AC-4(a)": checkAccessPermissions,
  "PR.AC-4(b)": checkCriticalAccess,
  "PR.AC-4(c)": checkLeastPrivilege,
  "PR.AC-4(d)": checkAdminSeparation,
  "PR.MA-1": checkPatchManagement,
  "PR.PT-1": checkAuditLogging,
  "DE.AE-3": checkEventCorrelation,
  "DE.CM-3": checkUserActivityMonitoring,
  "DE.CM-4": checkAntimalware,
};

// Run all automated checks and return results
export async function runAutomatedChecks(
  client: Client
): Promise<ComplianceCheckResult[]> {
  const results: ComplianceCheckResult[] = [];

  // Run checks in parallel batches to avoid rate limiting
  const checkEntries = Object.entries(CHECK_REGISTRY);
  const batchSize = 3;

  for (let i = 0; i < checkEntries.length; i += batchSize) {
    const batch = checkEntries.slice(i, i + batchSize);
    const batchResults = await Promise.allSettled(
      batch.map(async ([controlId, checkFn]) => {
        try {
          return await checkFn(client);
        } catch (error) {
          return {
            controlId,
            status: "not_assessed" as const,
            score: 0,
            totalItems: 0,
            compliantItems: 0,
            details: `Check failed: ${error instanceof Error ? error.message : "Unknown error"}`,
            findings: [],
            documentationMaturity: 1 as const,
            implementationMaturity: 1 as const,
            checkedAt: new Date(),
          };
        }
      })
    );

    for (const result of batchResults) {
      if (result.status === "fulfilled") {
        results.push(result.value);
      }
    }
  }

  return results;
}

// Run a single check by control ID
export async function runSingleCheck(
  client: Client,
  controlId: string
): Promise<ComplianceCheckResult | null> {
  const checkFn = CHECK_REGISTRY[controlId];
  if (!checkFn) return null;

  try {
    return await checkFn(client);
  } catch (error) {
    return {
      controlId,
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

// Calculate function-level scores from individual control results
export function calculateFunctionScores(
  results: ComplianceCheckResult[]
): Record<CyFunFunction, number> {
  const scores = {
    Identify: 0,
    Protect: 0,
    Detect: 0,
    Respond: 0,
    Recover: 0,
  } as Record<CyFunFunction, number>;

  const functions: CyFunFunction[] = ["Identify", "Protect", "Detect", "Respond", "Recover"];

  for (const fn of functions) {
    const fnControls = CYFUN_CONTROLS.filter((c) => c.function === fn);
    const fnResults = results.filter((r) =>
      fnControls.some((c) => c.id === r.controlId)
    );

    if (fnResults.length === 0) {
      (scores as Record<string, number>)[fn] = 0;
      continue;
    }

    // Weighted average: key measures count double
    let weightedSum = 0;
    let totalWeight = 0;

    for (const result of fnResults) {
      const control = CYFUN_CONTROLS.find((c) => c.id === result.controlId);
      const weight = control?.isKeyMeasure ? 2 : 1;
      weightedSum += result.score * weight;
      totalWeight += weight;
    }

    (scores as Record<string, number>)[fn] = totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 0;
  }

  return scores;
}

// Calculate overall compliance score
export function calculateOverallScore(
  results: ComplianceCheckResult[]
): number {
  if (results.length === 0) return 0;

  let weightedSum = 0;
  let totalWeight = 0;

  for (const result of results) {
    const control = CYFUN_CONTROLS.find((c) => c.id === result.controlId);
    const weight = control?.isKeyMeasure ? 2 : 1;
    weightedSum += result.score * weight;
    totalWeight += weight;
  }

  return totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 0;
}

// Build a complete compliance snapshot
export function buildSnapshot(
  tenantId: string,
  results: ComplianceCheckResult[]
): Omit<ComplianceSnapshot, "id"> {
  const functionScores = calculateFunctionScores(results);
  const overallScore = calculateOverallScore(results);

  return {
    tenantId,
    createdAt: new Date(),
    overallScore,
    functionScores,
    controlResults: results,
  };
}

// Get the list of controls that can be automated
export function getAutomatedControlIds(): string[] {
  return Object.keys(CHECK_REGISTRY);
}

// Check if a control has an automated check
export function hasAutomatedCheck(controlId: string): boolean {
  return controlId in CHECK_REGISTRY;
}
