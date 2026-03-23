import { Configuration, LogLevel } from "@azure/msal-browser";

// Azure AD App Registration configuration
// Set these in your .env.local file
const clientId = process.env.NEXT_PUBLIC_AZURE_AD_CLIENT_ID || "";
const tenantId = process.env.NEXT_PUBLIC_AZURE_AD_TENANT_ID || "";
const redirectUri = process.env.NEXT_PUBLIC_REDIRECT_URI || "http://localhost:3000/api/auth/callback";

export const msalConfig: Configuration = {
  auth: {
    clientId,
    authority: `https://login.microsoftonline.com/${tenantId}`,
    redirectUri,
    postLogoutRedirectUri: "/",
  },
  cache: {
    cacheLocation: "sessionStorage",
  },
  system: {
    loggerOptions: {
      loggerCallback: (level, message, containsPii) => {
        if (containsPii) return;
        switch (level) {
          case LogLevel.Error:
            console.error(message);
            return;
          case LogLevel.Warning:
            console.warn(message);
            return;
        }
      },
      logLevel: LogLevel.Warning,
    },
  },
};

// Scopes for delegated (user) authentication
export const loginRequest = {
  scopes: ["User.Read", "openid", "profile", "email"],
};

// Scopes for Microsoft Graph API access
export const graphScopes = {
  // Core read permissions for compliance scanning
  read: [
    "User.Read.All",
    "Directory.Read.All",
    "Policy.Read.All",
    "AuditLog.Read.All",
    "SecurityEvents.Read.All",
    "SecurityAlert.Read.All",
    "UserAuthenticationMethod.Read.All",
    "DeviceManagementManagedDevices.Read.All",
    "DeviceManagementConfiguration.Read.All",
    "RoleManagement.Read.Directory",
    "SharePointTenantSettings.Read.All",
    "Domain.Read.All",
    "IdentityRiskEvent.Read.All",
    "AttackSimulation.Read.All",
    "Reports.Read.All",
  ],
};

// App-only (client credentials) configuration for server-side scanning
export const appOnlyConfig = {
  clientId: process.env.AZURE_AD_CLIENT_ID || "",
  clientSecret: process.env.AZURE_AD_CLIENT_SECRET || "",
  tenantId: process.env.AZURE_AD_TENANT_ID || "",
  authority: `https://login.microsoftonline.com/${process.env.AZURE_AD_TENANT_ID || ""}`,
  scopes: ["https://graph.microsoft.com/.default"],
};
