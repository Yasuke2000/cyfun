// Client-side persistence layer using localStorage
// Allows the app to work fully without a database or .env configuration

import type {
  ComplianceCheckResult,
  ComplianceStatus,
  ManualAttestation,
  CyFunFunction,
} from "@/lib/cyfun/types";

const STORAGE_KEYS = {
  settings: "cyfun-settings",
  attestations: "cyfun-attestations",
  scanResults: "cyfun-scan-results",
  functionScores: "cyfun-function-scores",
  overallScore: "cyfun-overall-score",
  lastScanAt: "cyfun-last-scan",
  trendHistory: "cyfun-trend-history",
  remediations: "cyfun-remediations",
  onboardingComplete: "cyfun-onboarding-complete",
} as const;

// ── Settings ──────────────────────────────────────────────────────
export interface AppSettings {
  tenantId: string;
  clientId: string;
  clientSecret: string;
  primaryDomain: string;
  databaseUrl: string;
  autoScanOnLogin: boolean;
  includeExternalScans: boolean;
  emailNotifications: boolean;
  isConnected: boolean;
}

const DEFAULT_SETTINGS: AppSettings = {
  tenantId: "",
  clientId: "",
  clientSecret: "",
  primaryDomain: "",
  databaseUrl: "",
  autoScanOnLogin: false,
  includeExternalScans: true,
  emailNotifications: false,
  isConnected: false,
};

export function getSettings(): AppSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.settings);
    return stored ? { ...DEFAULT_SETTINGS, ...JSON.parse(stored) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: Partial<AppSettings>): AppSettings {
  const current = getSettings();
  const updated = { ...current, ...settings };
  localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(updated));
  window.dispatchEvent(new Event("cyfun-settings-changed"));
  return updated;
}

// ── Attestations ──────────────────────────────────────────────────
export function getAttestations(): Record<string, ManualAttestation> {
  if (typeof window === "undefined") return {};
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.attestations);
    if (!stored) return {};
    const parsed = JSON.parse(stored);
    // Rehydrate dates
    for (const key of Object.keys(parsed)) {
      if (parsed[key].attestedAt) {
        parsed[key].attestedAt = new Date(parsed[key].attestedAt);
      }
    }
    return parsed;
  } catch {
    return {};
  }
}

export function saveAttestation(attestation: ManualAttestation): void {
  const current = getAttestations();
  current[attestation.controlId] = attestation;
  localStorage.setItem(STORAGE_KEYS.attestations, JSON.stringify(current));
  window.dispatchEvent(new Event("cyfun-attestations-changed"));
}

export function deleteAttestation(controlId: string): void {
  const current = getAttestations();
  delete current[controlId];
  localStorage.setItem(STORAGE_KEYS.attestations, JSON.stringify(current));
}

// ── Scan Results ──────────────────────────────────────────────────
export function getScanResults(): ComplianceCheckResult[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.scanResults);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    return parsed.map((r: ComplianceCheckResult) => ({
      ...r,
      checkedAt: new Date(r.checkedAt),
    }));
  } catch {
    return [];
  }
}

export function saveScanResults(results: ComplianceCheckResult[]): void {
  localStorage.setItem(STORAGE_KEYS.scanResults, JSON.stringify(results));
  localStorage.setItem(STORAGE_KEYS.lastScanAt, new Date().toISOString());

  // Append to trend history
  const assessed = results.filter((r) => r.status !== "not_assessed");
  if (assessed.length > 0) {
    const overallScore = Math.round(
      assessed.reduce((s, r) => s + r.score, 0) / assessed.length
    );
    appendTrendPoint(overallScore);
  }

  window.dispatchEvent(new Event("cyfun-scan-changed"));
}

export function getLastScanAt(): Date | null {
  if (typeof window === "undefined") return null;
  const stored = localStorage.getItem(STORAGE_KEYS.lastScanAt);
  return stored ? new Date(stored) : null;
}

// ── Trend History ──────────────────────────────────────────────────
export interface TrendPoint {
  date: string;
  score: number;
}

export function getTrendHistory(): TrendPoint[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.trendHistory);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function appendTrendPoint(score: number): void {
  const history = getTrendHistory();
  const date = new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

  // Replace today's entry if it exists, otherwise append
  const todayIndex = history.findIndex((p) => p.date === date);
  if (todayIndex >= 0) {
    history[todayIndex].score = score;
  } else {
    history.push({ date, score });
  }

  // Keep max 90 data points
  const trimmed = history.slice(-90);
  localStorage.setItem(STORAGE_KEYS.trendHistory, JSON.stringify(trimmed));
}

// ── Remediation Tracking ──────────────────────────────────────────
export interface RemediationAction {
  id: string;
  controlId: string;
  findingId: string;
  title: string;
  assignee: string;
  status: "open" | "in_progress" | "done" | "wont_fix";
  priority: "critical" | "high" | "medium" | "low";
  notes: string;
  createdAt: string;
  updatedAt: string;
  dueDate?: string;
}

export function getRemediations(): RemediationAction[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.remediations);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function saveRemediation(action: RemediationAction): void {
  const current = getRemediations();
  const index = current.findIndex((r) => r.id === action.id);
  if (index >= 0) {
    current[index] = action;
  } else {
    current.push(action);
  }
  localStorage.setItem(STORAGE_KEYS.remediations, JSON.stringify(current));
  window.dispatchEvent(new Event("cyfun-remediations-changed"));
}

export function deleteRemediation(id: string): void {
  const current = getRemediations().filter((r) => r.id !== id);
  localStorage.setItem(STORAGE_KEYS.remediations, JSON.stringify(current));
}

// ── Onboarding ──────────────────────────────────────────────────
export function isOnboardingComplete(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(STORAGE_KEYS.onboardingComplete) === "true";
}

export function completeOnboarding(): void {
  localStorage.setItem(STORAGE_KEYS.onboardingComplete, "true");
}

// ── Utility ──────────────────────────────────────────────────────
export function clearAllData(): void {
  for (const key of Object.values(STORAGE_KEYS)) {
    localStorage.removeItem(key);
  }
  window.dispatchEvent(new Event("cyfun-data-cleared"));
}
