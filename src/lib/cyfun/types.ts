// CyberFundamentals Framework Types
// Based on CyFun v2023-03-01 (NIST CSF v1.1 mapping)

export type CyFunFunction = "Identify" | "Protect" | "Detect" | "Respond" | "Recover";

export type CyFunCategory =
  | "Asset Management"
  | "Governance"
  | "Risk Assessment"
  | "Access Control"
  | "Awareness and Training"
  | "Data Security"
  | "Information Protection"
  | "Maintenance"
  | "Protective Technology"
  | "Anomalies and Events"
  | "Continuous Monitoring"
  | "Response Planning"
  | "Communications"
  | "Improvements"
  | "Recovery Planning";

export type AutomationLevel = "full" | "semi" | "manual";

export type ComplianceStatus =
  | "compliant"
  | "partially_compliant"
  | "non_compliant"
  | "not_assessed";

export type MaturityLevel = 1 | 2 | 3 | 4 | 5;

export interface CyFunControl {
  id: string;
  function: CyFunFunction;
  category: CyFunCategory;
  requirement: string;
  description: string;
  isKeyMeasure: boolean;
  automationLevel: AutomationLevel;
  checkFunction?: string;
  graphEndpoints?: string[];
  requiredPermissions?: string[];
  remediationGuidance: string;
}

export interface ComplianceCheckResult {
  controlId: string;
  status: ComplianceStatus;
  score: number; // 0-100
  totalItems: number;
  compliantItems: number;
  details: string;
  findings: ComplianceFinding[];
  documentationMaturity: MaturityLevel;
  implementationMaturity: MaturityLevel;
  checkedAt: Date;
}

export interface ComplianceFinding {
  id: string;
  severity: "critical" | "high" | "medium" | "low" | "info";
  title: string;
  description: string;
  resource?: string;
  recommendation: string;
}

export interface ManualAttestation {
  controlId: string;
  attestedBy: string;
  attestedAt: Date;
  status: ComplianceStatus;
  documentationMaturity: MaturityLevel;
  implementationMaturity: MaturityLevel;
  notes: string;
  evidenceUrls: string[];
}

export interface ComplianceSnapshot {
  id: string;
  tenantId: string;
  createdAt: Date;
  overallScore: number;
  functionScores: Record<CyFunFunction, number>;
  controlResults: ComplianceCheckResult[];
}

export interface TenantInfo {
  id: string;
  displayName: string;
  domain: string;
  connectedAt: Date;
  lastScanAt?: Date;
}

// Score thresholds
export const SCORE_THRESHOLDS = {
  compliant: 95,
  partiallyCompliant: 70,
} as const;

export const MATURITY_TARGET = 2.5;

export function getStatusFromScore(score: number): ComplianceStatus {
  if (score >= SCORE_THRESHOLDS.compliant) return "compliant";
  if (score >= SCORE_THRESHOLDS.partiallyCompliant) return "partially_compliant";
  return "non_compliant";
}

export function getStatusColor(status: ComplianceStatus): string {
  switch (status) {
    case "compliant":
      return "text-emerald-600 dark:text-emerald-400";
    case "partially_compliant":
      return "text-amber-600 dark:text-amber-400";
    case "non_compliant":
      return "text-red-600 dark:text-red-400";
    case "not_assessed":
      return "text-gray-400 dark:text-gray-500";
  }
}

export function getStatusBgColor(status: ComplianceStatus): string {
  switch (status) {
    case "compliant":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400";
    case "partially_compliant":
      return "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400";
    case "non_compliant":
      return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
    case "not_assessed":
      return "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400";
  }
}

export function getStatusLabel(status: ComplianceStatus): string {
  switch (status) {
    case "compliant":
      return "Compliant";
    case "partially_compliant":
      return "Partially Compliant";
    case "non_compliant":
      return "Non-Compliant";
    case "not_assessed":
      return "Not Assessed";
  }
}
