import { CyFunControl, CyFunFunction } from "./types";

// CyberFundamentals Basic Level - All 34 controls
// Based on CyFun v2023-03-01 (CCB/SafeOnWeb)
// NIST CSF v1.1 subcategory IDs as control identifiers

export const CYFUN_CONTROLS: CyFunControl[] = [
  // ═══════════════════════════════════════════════════════════════
  // IDENTIFY (9 controls)
  // ═══════════════════════════════════════════════════════════════
  {
    id: "ID.AM-1",
    function: "Identify",
    category: "Asset Management",
    requirement: "Physical devices and systems are inventoried",
    description:
      "The organization maintains an up-to-date inventory of all physical devices and systems (servers, workstations, laptops, mobile devices, network equipment, printers, IoT devices) connected to the network.",
    isKeyMeasure: false,
    automationLevel: "semi",
    checkFunction: "checkDeviceInventory",
    graphEndpoints: [
      "GET /deviceManagement/managedDevices",
      "GET /deviceManagement/detectedApps",
    ],
    requiredPermissions: ["DeviceManagementManagedDevices.Read.All"],
    remediationGuidance:
      "Enroll all devices in Microsoft Intune for automated inventory. For unmanaged devices (printers, IoT), maintain a manual inventory spreadsheet or CMDB. Review inventory quarterly.",
  },
  {
    id: "ID.AM-2",
    function: "Identify",
    category: "Asset Management",
    requirement: "Software platforms and applications are inventoried",
    description:
      "The organization maintains an inventory of all software platforms, applications, and licenses in use across the organization.",
    isKeyMeasure: false,
    automationLevel: "semi",
    checkFunction: "checkSoftwareInventory",
    graphEndpoints: [
      "GET /deviceManagement/detectedApps",
      "GET /deviceAppManagement/mobileApps",
    ],
    requiredPermissions: [
      "DeviceManagementManagedDevices.Read.All",
      "DeviceManagementApps.Read.All",
    ],
    remediationGuidance:
      "Use Intune's discovered apps feature for managed devices. Maintain a register of all SaaS subscriptions and on-premises software. Review quarterly.",
  },
  {
    id: "ID.AM-3",
    function: "Identify",
    category: "Asset Management",
    requirement: "Organizational communication and data flows are mapped",
    description:
      "The organization has identified and documented the types of information it processes, stores, and transmits, including sensitive data categories.",
    isKeyMeasure: false,
    automationLevel: "manual",
    remediationGuidance:
      "Create a data classification policy. Map data flows between systems. Identify where personal data (GDPR), financial data, and business-critical information resides. Document in a data flow diagram.",
  },
  {
    id: "ID.AM-5",
    function: "Identify",
    category: "Asset Management",
    requirement: "Resources are prioritized based on classification and business value",
    description:
      "Assets (devices, software, data) are classified and prioritized based on their criticality to business operations.",
    isKeyMeasure: false,
    automationLevel: "manual",
    remediationGuidance:
      "Define criticality levels (e.g., critical, important, standard). Classify all inventoried assets. Ensure critical assets receive enhanced protection. Review classifications annually.",
  },
  {
    id: "ID.GV-1",
    function: "Identify",
    category: "Governance",
    requirement: "Organizational cybersecurity policy is established and communicated",
    description:
      "A cybersecurity policy exists that defines roles, responsibilities, and expected behavior. The policy is communicated to all employees and reviewed regularly.",
    isKeyMeasure: false,
    automationLevel: "manual",
    remediationGuidance:
      "Draft a cybersecurity policy covering acceptable use, password requirements, incident reporting, and data handling. Have management approve it. Distribute to all employees and obtain acknowledgment. Review annually.",
  },
  {
    id: "ID.GV-3",
    function: "Identify",
    category: "Governance",
    requirement: "Legal and regulatory requirements regarding cybersecurity are understood and managed",
    description:
      "The organization identifies and manages its legal, regulatory, and contractual cybersecurity obligations (NIS2, GDPR, sector-specific regulations).",
    isKeyMeasure: false,
    automationLevel: "manual",
    remediationGuidance:
      "Create a register of applicable laws and regulations (NIS2, GDPR, sector requirements). Assign ownership for each requirement. Review compliance status quarterly. Engage legal counsel as needed.",
  },
  {
    id: "ID.GV-4",
    function: "Identify",
    category: "Governance",
    requirement: "Governance and risk management processes address cybersecurity risks",
    description:
      "A risk management strategy is developed and implemented that considers cybersecurity risks alongside other business risks.",
    isKeyMeasure: false,
    automationLevel: "manual",
    remediationGuidance:
      "Establish a risk management process. Conduct a cybersecurity risk assessment at least annually. Document risk appetite and tolerance levels. Integrate cyber risks into overall business risk management.",
  },
  {
    id: "ID.RA-1",
    function: "Identify",
    category: "Risk Assessment",
    requirement: "Asset vulnerabilities are identified and documented",
    description:
      "The organization identifies and documents vulnerabilities in its systems, networks, and applications through scanning, assessments, and threat intelligence.",
    isKeyMeasure: false,
    automationLevel: "semi",
    checkFunction: "checkVulnerabilityManagement",
    graphEndpoints: ["GET /security/secureScores"],
    requiredPermissions: ["SecurityEvents.Read.All"],
    remediationGuidance:
      "Enable Microsoft Defender vulnerability management. Run regular vulnerability scans. Subscribe to CERT.be advisories. Document and track remediation of identified vulnerabilities.",
  },
  {
    id: "ID.RA-5",
    function: "Identify",
    category: "Risk Assessment",
    requirement: "Threats, vulnerabilities, likelihoods, and impacts are used to determine risk",
    description:
      "The organization uses identified threats and vulnerabilities, along with likelihood and impact analysis, to determine and prioritize cybersecurity risks.",
    isKeyMeasure: false,
    automationLevel: "manual",
    remediationGuidance:
      "Maintain a risk register combining threats, vulnerabilities, likelihood, and business impact. Use a simple risk matrix (likelihood x impact). Prioritize mitigation based on risk scores. Review quarterly.",
  },

  // ═══════════════════════════════════════════════════════════════
  // PROTECT (17 controls)
  // ═══════════════════════════════════════════════════════════════
  {
    id: "PR.AC-1",
    function: "Protect",
    category: "Access Control",
    requirement: "Identities and credentials are issued, managed, verified, revoked, and audited",
    description:
      "The organization manages the full lifecycle of user identities and credentials: provisioning, authentication requirements, regular reviews, and timely deprovisioning when access is no longer needed.",
    isKeyMeasure: true,
    automationLevel: "full",
    checkFunction: "checkIdentityManagement",
    graphEndpoints: [
      "GET /users",
      "GET /domains/{domainName}",
      "GET /directoryRoles/members",
    ],
    requiredPermissions: [
      "User.Read.All",
      "Directory.Read.All",
      "Domain.Read.All",
    ],
    remediationGuidance:
      "Disable or delete accounts for departed employees within 24 hours. Enforce strong password policies (minimum 12 characters). Review user accounts quarterly. Implement self-service password reset with MFA verification.",
  },
  {
    id: "PR.AC-2",
    function: "Protect",
    category: "Access Control",
    requirement: "Physical access to assets is managed and protected",
    description:
      "Physical access to IT equipment, server rooms, and network infrastructure is controlled through locks, badges, or other mechanisms.",
    isKeyMeasure: false,
    automationLevel: "manual",
    remediationGuidance:
      "Secure server rooms with key card access. Maintain visitor logs. Restrict access to network closets and equipment. Review physical access rights when personnel changes occur.",
  },
  {
    id: "PR.AC-3(a)",
    function: "Protect",
    category: "Access Control",
    requirement: "Remote access is managed",
    description:
      "Wireless access points are configured securely with strong encryption (WPA3/WPA2-Enterprise), hidden SSIDs where appropriate, and separate guest networks.",
    isKeyMeasure: false,
    automationLevel: "manual",
    remediationGuidance:
      "Use WPA2-Enterprise or WPA3 for corporate WiFi. Create separate guest network with internet-only access. Disable unused wireless access points. Change default admin credentials on all access points.",
  },
  {
    id: "PR.AC-3(b)",
    function: "Protect",
    category: "Access Control",
    requirement: "Remote access is secured with multi-factor authentication (MFA)",
    description:
      "All remote access to organizational resources requires multi-factor authentication. This includes VPN connections, remote desktop, cloud applications, and email access from outside the corporate network.",
    isKeyMeasure: true,
    automationLevel: "full",
    checkFunction: "checkMfaEnforcement",
    graphEndpoints: [
      "GET /identity/conditionalAccess/policies",
      "GET /reports/authenticationMethods/userRegistrationDetails",
      "GET /users/{id}/authentication/methods",
    ],
    requiredPermissions: [
      "Policy.Read.All",
      "UserAuthenticationMethod.Read.All",
      "AuditLog.Read.All",
    ],
    remediationGuidance:
      "Create a Conditional Access policy requiring MFA for all users, all cloud apps, from any location. Use Microsoft Authenticator app (not SMS). Ensure all users have registered MFA methods. Block legacy authentication protocols.",
  },
  {
    id: "PR.AC-4(a)",
    function: "Protect",
    category: "Access Control",
    requirement: "Access permissions and authorizations are managed",
    description:
      "Access permissions are defined based on job roles, documented, and regularly reviewed. Permissions are granted through a formal request and approval process.",
    isKeyMeasure: true,
    automationLevel: "full",
    checkFunction: "checkAccessPermissions",
    graphEndpoints: [
      "GET /roleManagement/directory/roleAssignments",
      "GET /roleManagement/directory/roleEligibilitySchedules",
    ],
    requiredPermissions: ["RoleManagement.Read.Directory"],
    remediationGuidance:
      "Document access roles and their associated permissions. Implement role-based access control (RBAC) in Entra ID. Review role assignments quarterly. Use PIM for just-in-time privileged access.",
  },
  {
    id: "PR.AC-4(b)",
    function: "Protect",
    category: "Access Control",
    requirement: "Access to critical information is identified and managed",
    description:
      "The organization has identified which information and systems are critical, and access to these is specifically controlled and monitored.",
    isKeyMeasure: true,
    automationLevel: "full",
    checkFunction: "checkCriticalAccess",
    graphEndpoints: [
      "GET /roleManagement/directory/roleAssignments",
      "GET /admin/sharepoint/settings",
    ],
    requiredPermissions: [
      "RoleManagement.Read.Directory",
      "SharePointTenantSettings.Read.All",
    ],
    remediationGuidance:
      "Identify critical systems and data repositories. Restrict access to these resources to authorized personnel only. Enable access logging for critical resources. Review access lists quarterly.",
  },
  {
    id: "PR.AC-4(c)",
    function: "Protect",
    category: "Access Control",
    requirement: "Least privilege access is enforced",
    description:
      "Users are granted only the minimum permissions necessary to perform their job functions. Excessive permissions are identified and removed.",
    isKeyMeasure: true,
    automationLevel: "full",
    checkFunction: "checkLeastPrivilege",
    graphEndpoints: [
      "GET /roleManagement/directory/roleAssignments",
      "GET /policies/authorizationPolicy",
    ],
    requiredPermissions: [
      "RoleManagement.Read.Directory",
      "Policy.Read.All",
    ],
    remediationGuidance:
      "Audit all Global Administrator accounts — limit to maximum 2-4. Remove standing privileged access; use PIM for time-limited elevation. Restrict default user permissions in Entra ID. Disable self-service group creation if not needed.",
  },
  {
    id: "PR.AC-4(d)",
    function: "Protect",
    category: "Access Control",
    requirement: "Administrator privileges are not used for daily tasks",
    description:
      "Personnel with administrative access use separate, dedicated admin accounts for privileged tasks. Daily activities (email, browsing) are performed with standard user accounts.",
    isKeyMeasure: true,
    automationLevel: "full",
    checkFunction: "checkAdminSeparation",
    graphEndpoints: [
      "GET /roleManagement/directory/roleAssignments",
      "GET /users",
      "GET /auditLogs/signIns",
    ],
    requiredPermissions: [
      "RoleManagement.Read.Directory",
      "User.Read.All",
      "AuditLog.Read.All",
    ],
    remediationGuidance:
      "Create dedicated admin accounts (e.g., admin-john@company.com) separate from daily-use accounts. Admin accounts should not have mailboxes or Microsoft 365 licenses. Use Privileged Identity Management (PIM) for just-in-time access.",
  },
  {
    id: "PR.AC-5(a)",
    function: "Protect",
    category: "Access Control",
    requirement: "Network integrity is protected with firewalls",
    description:
      "Firewalls are deployed on all networks to control incoming and outgoing traffic. Firewall rules are documented and reviewed regularly.",
    isKeyMeasure: true,
    automationLevel: "semi",
    checkFunction: "checkFirewalls",
    graphEndpoints: [
      "GET /deviceManagement/deviceCompliancePolicies",
      "GET /deviceManagement/managedDevices",
    ],
    requiredPermissions: [
      "DeviceManagementConfiguration.Read.All",
      "DeviceManagementManagedDevices.Read.All",
    ],
    remediationGuidance:
      "Enable Windows Defender Firewall on all endpoints via Intune compliance policy. Deploy a network firewall at the internet gateway. Document firewall rules. Block all inbound traffic by default. Review rules quarterly.",
  },
  {
    id: "PR.AC-5(b)",
    function: "Protect",
    category: "Access Control",
    requirement: "Network segmentation is implemented where appropriate",
    description:
      "The network is segmented to isolate critical systems, guest access, and different trust levels. Lateral movement between segments is restricted.",
    isKeyMeasure: true,
    automationLevel: "manual",
    remediationGuidance:
      "Separate guest WiFi from corporate network. Isolate servers in a separate VLAN. Restrict inter-VLAN routing to necessary traffic only. Consider micro-segmentation for critical systems.",
  },
  {
    id: "PR.AT-1",
    function: "Protect",
    category: "Awareness and Training",
    requirement: "All users are informed and trained",
    description:
      "Employees receive cybersecurity awareness training appropriate to their roles. Training covers phishing, password security, data handling, and incident reporting.",
    isKeyMeasure: false,
    automationLevel: "semi",
    checkFunction: "checkSecurityTraining",
    graphEndpoints: ["GET /security/attackSimulation/simulations"],
    requiredPermissions: ["AttackSimulation.Read.All"],
    remediationGuidance:
      "Implement annual cybersecurity awareness training for all employees. Run regular phishing simulations using Microsoft Attack Simulation Training. Provide role-specific training for IT staff and management. Track completion rates.",
  },
  {
    id: "PR.DS-3",
    function: "Protect",
    category: "Data Security",
    requirement: "Assets are formally managed throughout removal, transfers, and disposition",
    description:
      "Procedures exist for securely disposing of hardware, media, and data. Data is wiped from devices before disposal or reassignment.",
    isKeyMeasure: false,
    automationLevel: "manual",
    remediationGuidance:
      "Establish a device disposal procedure requiring secure data wiping (e.g., Intune remote wipe). Document chain of custody for hardware disposal. Use certified e-waste disposal services. Maintain disposal logs.",
  },
  {
    id: "PR.IP-4",
    function: "Protect",
    category: "Information Protection",
    requirement: "Backups of information are conducted, maintained, and tested",
    description:
      "Regular backups are performed and stored on a separate system or location. Backup restoration is tested periodically to ensure recoverability.",
    isKeyMeasure: true,
    automationLevel: "semi",
    checkFunction: "checkBackupStatus",
    graphEndpoints: ["GET /solutions/backupRestore"],
    requiredPermissions: ["BackupRestore-Configuration.Read.All"],
    remediationGuidance:
      "Enable Microsoft 365 Backup for Exchange, SharePoint, and OneDrive. Implement 3-2-1 backup rule (3 copies, 2 media types, 1 offsite). Test backup restoration quarterly. Document backup procedures and RTOs.",
  },
  {
    id: "PR.IP-11",
    function: "Protect",
    category: "Information Protection",
    requirement: "Cybersecurity is included in human resources practices",
    description:
      "Background checks are performed for personnel with access to critical systems. Security responsibilities are included in employment agreements. Offboarding includes timely revocation of access.",
    isKeyMeasure: false,
    automationLevel: "manual",
    remediationGuidance:
      "Include cybersecurity clauses in employment contracts. Perform background checks for critical roles. Establish a formal offboarding checklist including IT access revocation. Train HR on security incident reporting.",
  },
  {
    id: "PR.MA-1",
    function: "Protect",
    category: "Maintenance",
    requirement: "Maintenance and repair of assets is performed and logged with approved tools",
    description:
      "Security patches and software updates are installed in a timely manner. A patch management process ensures all systems are kept up to date.",
    isKeyMeasure: true,
    automationLevel: "full",
    checkFunction: "checkPatchManagement",
    graphEndpoints: ["GET /deviceManagement/managedDevices"],
    requiredPermissions: ["DeviceManagementManagedDevices.Read.All"],
    remediationGuidance:
      "Enable Windows Update for Business via Intune. Configure automatic updates with a maximum 7-day deferral for quality updates. Monitor compliance in Intune. Establish emergency patching procedures for critical vulnerabilities.",
  },
  {
    id: "PR.PT-1",
    function: "Protect",
    category: "Protective Technology",
    requirement: "Audit/log records are determined, documented, implemented, and reviewed",
    description:
      "Logging is enabled on all critical systems. Log records include sufficient detail (who, what, when, where). Logs are reviewed regularly and retained according to policy.",
    isKeyMeasure: true,
    automationLevel: "full",
    checkFunction: "checkAuditLogging",
    graphEndpoints: [
      "GET /auditLogs/directoryAudits",
      "GET /auditLogs/signIns",
    ],
    requiredPermissions: ["AuditLog.Read.All"],
    remediationGuidance:
      "Ensure Unified Audit Logging is enabled in Microsoft 365. Configure audit log retention (minimum 90 days, 1 year recommended). Enable sign-in logs and directory audit logs. Establish a weekly log review process.",
  },
  {
    id: "PR.PT-4",
    function: "Protect",
    category: "Protective Technology",
    requirement: "Communications and control networks are protected",
    description:
      "Email and web security controls are implemented including anti-phishing, anti-spam, anti-malware filters, and safe browsing protections.",
    isKeyMeasure: false,
    automationLevel: "semi",
    checkFunction: "checkEmailWebFilters",
    graphEndpoints: ["GET /security/secureScores"],
    requiredPermissions: ["SecurityEvents.Read.All"],
    remediationGuidance:
      "Enable Exchange Online Protection (EOP) anti-phishing, anti-spam, and anti-malware policies. Configure Safe Links and Safe Attachments if available. Enable external email tagging. Block auto-forwarding to external addresses.",
  },

  // ═══════════════════════════════════════════════════════════════
  // DETECT (4 controls)
  // ═══════════════════════════════════════════════════════════════
  {
    id: "DE.AE-3",
    function: "Detect",
    category: "Anomalies and Events",
    requirement: "Event data are collected and correlated from multiple sources",
    description:
      "Activity logs from multiple sources are collected centrally and correlated to detect potential security events. Alert rules are defined for suspicious patterns.",
    isKeyMeasure: true,
    automationLevel: "full",
    checkFunction: "checkEventCorrelation",
    graphEndpoints: [
      "GET /security/alerts_v2",
      "GET /auditLogs/directoryAudits",
    ],
    requiredPermissions: [
      "SecurityAlert.Read.All",
      "AuditLog.Read.All",
    ],
    remediationGuidance:
      "Enable Microsoft Defender XDR for unified incident correlation. Configure alert policies in Microsoft 365 Defender. Ensure logs flow from all sources (Entra ID, Exchange, SharePoint, endpoints). Review alerts daily.",
  },
  {
    id: "DE.CM-1",
    function: "Detect",
    category: "Continuous Monitoring",
    requirement: "The network is monitored to detect potential cybersecurity events",
    description:
      "Network monitoring tools are deployed to detect anomalous activity, unauthorized connections, and potential intrusions at both the perimeter and endpoint level.",
    isKeyMeasure: false,
    automationLevel: "semi",
    checkFunction: "checkNetworkMonitoring",
    graphEndpoints: [
      "GET /deviceManagement/deviceCompliancePolicies",
      "GET /security/alerts_v2",
    ],
    requiredPermissions: [
      "DeviceManagementConfiguration.Read.All",
      "SecurityAlert.Read.All",
    ],
    remediationGuidance:
      "Deploy endpoint detection via Microsoft Defender for Endpoint. Enable network-level monitoring through firewall logs. Configure alerts for anomalous traffic patterns. Review network security alerts daily.",
  },
  {
    id: "DE.CM-3",
    function: "Detect",
    category: "Continuous Monitoring",
    requirement: "Personnel activity is monitored to detect potential cybersecurity events",
    description:
      "User activity monitoring tools detect suspicious behavior such as impossible travel, unusual sign-in patterns, mass downloads, or privilege escalation attempts.",
    isKeyMeasure: false,
    automationLevel: "full",
    checkFunction: "checkUserActivityMonitoring",
    graphEndpoints: [
      "GET /auditLogs/signIns",
      "GET /identityProtection/riskDetections",
      "GET /identityProtection/riskyUsers",
    ],
    requiredPermissions: [
      "AuditLog.Read.All",
      "IdentityRiskEvent.Read.All",
      "IdentityRiskyUser.Read.All",
    ],
    remediationGuidance:
      "Enable Entra ID Identity Protection risk policies. Configure Conditional Access policies that respond to user risk levels. Enable sign-in log monitoring. Set up alerts for suspicious sign-in patterns (impossible travel, unfamiliar locations).",
  },
  {
    id: "DE.CM-4",
    function: "Detect",
    category: "Continuous Monitoring",
    requirement: "Malicious code is detected",
    description:
      "Anti-malware solutions are deployed on all endpoints, kept up to date with current definitions, and configured for real-time protection and regular scans.",
    isKeyMeasure: true,
    automationLevel: "full",
    checkFunction: "checkAntimalware",
    graphEndpoints: [
      "GET /deviceManagement/managedDevices",
      "GET /security/alerts_v2",
    ],
    requiredPermissions: [
      "DeviceManagementManagedDevices.Read.All",
      "SecurityAlert.Read.All",
    ],
    remediationGuidance:
      "Deploy Microsoft Defender Antivirus on all endpoints via Intune. Enable real-time protection, cloud-delivered protection, and automatic sample submission. Configure weekly full scans. Monitor for devices with outdated definitions.",
  },

  // ═══════════════════════════════════════════════════════════════
  // RESPOND (3 controls)
  // ═══════════════════════════════════════════════════════════════
  {
    id: "RS.RP-1",
    function: "Respond",
    category: "Response Planning",
    requirement: "Response plan is executed during or after an incident",
    description:
      "An incident response plan exists and is activated when a cybersecurity incident is detected. The plan defines roles, communication procedures, and escalation paths.",
    isKeyMeasure: false,
    automationLevel: "manual",
    remediationGuidance:
      "Develop an incident response plan covering: detection, containment, eradication, recovery, and lessons learned. Define roles (incident manager, technical lead, communications). Include contact information for CERT.be and relevant authorities. Test the plan annually.",
  },
  {
    id: "RS.CO-3",
    function: "Respond",
    category: "Communications",
    requirement: "Information is shared consistent with response plans",
    description:
      "During incidents, relevant information is shared with employees, stakeholders, and external parties (CERT.be, authorities) as defined in the response plan.",
    isKeyMeasure: false,
    automationLevel: "manual",
    remediationGuidance:
      "Define communication templates for different incident types. Establish notification timelines (NIS2 requires 24h early warning, 72h detailed notification). Train designated communicators. Maintain up-to-date contact lists.",
  },
  {
    id: "RS.IM-1",
    function: "Respond",
    category: "Improvements",
    requirement: "Response plans incorporate lessons learned",
    description:
      "After each incident (or at minimum annually), the organization reviews its response effectiveness and updates plans, procedures, and controls based on lessons learned.",
    isKeyMeasure: false,
    automationLevel: "manual",
    remediationGuidance:
      "Conduct post-incident reviews within 2 weeks of incident closure. Document lessons learned and action items. Update response plans based on findings. Track remediation of identified gaps. Share anonymized lessons with relevant teams.",
  },

  // ═══════════════════════════════════════════════════════════════
  // RECOVER (1 control)
  // ═══════════════════════════════════════════════════════════════
  {
    id: "RC.RP-1",
    function: "Recover",
    category: "Recovery Planning",
    requirement: "Recovery plan is executed during or after a cybersecurity incident",
    description:
      "A recovery plan exists that defines how to restore systems and data after a cybersecurity incident. The plan includes priorities, procedures, and communication requirements.",
    isKeyMeasure: false,
    automationLevel: "manual",
    remediationGuidance:
      "Develop a disaster recovery plan with RTOs and RPOs for critical systems. Document recovery procedures for different scenarios (ransomware, data breach, system failure). Test recovery procedures at least annually. Maintain offline recovery documentation.",
  },
];

// Helper functions for working with controls
export function getControlById(id: string): CyFunControl | undefined {
  return CYFUN_CONTROLS.find((c) => c.id === id);
}

export function getControlsByFunction(fn: CyFunFunction): CyFunControl[] {
  return CYFUN_CONTROLS.filter((c) => c.function === fn);
}

export function getKeyMeasures(): CyFunControl[] {
  return CYFUN_CONTROLS.filter((c) => c.isKeyMeasure);
}

export function getAutomatedControls(): CyFunControl[] {
  return CYFUN_CONTROLS.filter((c) => c.automationLevel === "full");
}

export function getSemiAutomatedControls(): CyFunControl[] {
  return CYFUN_CONTROLS.filter((c) => c.automationLevel === "semi");
}

export function getManualControls(): CyFunControl[] {
  return CYFUN_CONTROLS.filter((c) => c.automationLevel === "manual");
}

export const CYFUN_FUNCTIONS: CyFunFunction[] = [
  "Identify",
  "Protect",
  "Detect",
  "Respond",
  "Recover",
];

export const FUNCTION_COLORS: Record<CyFunFunction, string> = {
  Identify: "#3b82f6",  // blue
  Protect: "#8b5cf6",   // purple
  Detect: "#f59e0b",    // amber
  Respond: "#ef4444",   // red
  Recover: "#10b981",   // emerald
};

export const FUNCTION_DESCRIPTIONS: Record<CyFunFunction, string> = {
  Identify:
    "Develop organizational understanding to manage cybersecurity risk to systems, assets, data, and capabilities.",
  Protect:
    "Develop and implement appropriate safeguards to ensure delivery of critical infrastructure services.",
  Detect:
    "Develop and implement appropriate activities to identify the occurrence of a cybersecurity event.",
  Respond:
    "Develop and implement appropriate activities to take action regarding a detected cybersecurity event.",
  Recover:
    "Develop and implement appropriate activities to maintain plans for resilience and to restore capabilities impaired by a cybersecurity event.",
};
