import { Client } from "@microsoft/microsoft-graph-client";
import { getAllPages } from "@/lib/auth/graph-client";
import type { ComplianceCheckResult, ComplianceFinding } from "@/lib/cyfun/types";

interface ManagedDevice {
  id: string;
  deviceName: string;
  operatingSystem: string;
  osVersion: string;
  complianceState: string;
  lastSyncDateTime: string;
  managedDeviceOwnerType: string;
  userPrincipalName: string;
}

// Known latest Windows 10/11 build numbers (update these periodically)
const KNOWN_LATEST_BUILDS: Record<string, string> = {
  "Windows 10": "10.0.19045",
  "Windows 11": "10.0.22631",
};

// PR.MA-1: Patches and security updates installed
export async function checkPatchManagement(
  client: Client
): Promise<ComplianceCheckResult> {
  const findings: ComplianceFinding[] = [];

  try {
    const devices = await getAllPages<ManagedDevice>(
      client,
      "/deviceManagement/managedDevices?$select=id,deviceName,operatingSystem,osVersion,complianceState,lastSyncDateTime,managedDeviceOwnerType,userPrincipalName&$top=999"
    );

    const totalItems = devices.length;
    let compliantItems = 0;

    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    let nonCompliantDevices = 0;
    let staleDevices = 0;

    for (const device of devices) {
      let isCompliant = true;

      // Check compliance state from Intune
      if (device.complianceState !== "compliant") {
        nonCompliantDevices++;
        isCompliant = false;
        findings.push({
          id: `non-compliant-${device.id}`,
          severity: "high",
          title: `Non-compliant device: ${device.deviceName}`,
          description: `${device.deviceName} (${device.operatingSystem} ${device.osVersion}) is not compliant. State: ${device.complianceState}`,
          resource: device.deviceName,
          recommendation:
            "Investigate compliance failure. Check for pending updates, BitLocker status, or firewall configuration.",
        });
      }

      // Check last sync (devices not synced in 30 days may be abandoned)
      if (device.lastSyncDateTime) {
        const lastSync = new Date(device.lastSyncDateTime);
        if (lastSync < thirtyDaysAgo) {
          staleDevices++;
          isCompliant = false;
          findings.push({
            id: `stale-device-${device.id}`,
            severity: "medium",
            title: `Stale device: ${device.deviceName}`,
            description: `${device.deviceName} has not synced since ${lastSync.toISOString().split("T")[0]}`,
            resource: device.deviceName,
            recommendation:
              "Verify device is still in use. Retire stale devices from Intune.",
          });
        }
      }

      if (isCompliant) compliantItems++;
    }

    if (totalItems === 0) {
      findings.push({
        id: "no-devices",
        severity: "critical",
        title: "No managed devices found",
        description:
          "No devices are enrolled in Microsoft Intune for patch management.",
        recommendation:
          "Enroll all corporate devices in Microsoft Intune. Configure Windows Update for Business policies.",
      });
    }

    const score =
      totalItems > 0 ? Math.round((compliantItems / totalItems) * 100) : 0;

    return {
      controlId: "PR.MA-1",
      status:
        score >= 95
          ? "compliant"
          : score >= 70
            ? "partially_compliant"
            : "non_compliant",
      score,
      totalItems,
      compliantItems,
      details: `${compliantItems}/${totalItems} devices are compliant. ${nonCompliantDevices} non-compliant. ${staleDevices} stale (30+ days no sync).`,
      findings,
      documentationMaturity: totalItems > 0 ? 3 : 1,
      implementationMaturity: score >= 95 ? 4 : score >= 70 ? 3 : 2,
      checkedAt: new Date(),
    };
  } catch (error) {
    return {
      controlId: "PR.MA-1",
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
