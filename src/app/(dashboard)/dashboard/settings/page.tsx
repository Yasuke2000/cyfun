"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import {
  getSettings,
  saveSettings,
  clearAllData,
  type AppSettings,
} from "@/lib/store";
import {
  Cloud,
  Key,
  Shield,
  Bell,
  Database,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Save,
} from "lucide-react";

export default function SettingsPage() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    setSettings(getSettings());
  }, []);

  if (!settings) return null;

  const update = (partial: Partial<AppSettings>) => {
    setSettings((prev) => (prev ? { ...prev, ...partial } : prev));
    setDirty(true);
  };

  const handleSave = () => {
    if (settings) {
      saveSettings(settings);
      setDirty(false);
      toast.success("Settings saved successfully");
    }
  };

  const handleTestConnection = async () => {
    if (!settings.clientId || !settings.tenantId) {
      toast.error("Please enter Client ID and Tenant ID first");
      return;
    }
    // In production, this would call the Graph API to verify credentials
    toast.info(
      "Connection test requires a running server with Azure AD credentials configured. Your settings have been saved locally."
    );
    update({ isConnected: false });
  };

  const handleClearData = () => {
    if (window.confirm("This will clear all saved settings, attestations, scan results, and remediations. Continue?")) {
      clearAllData();
      setSettings(getSettings());
      setDirty(false);
      toast.success("All data cleared");
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Configure your Microsoft 365 tenant connection and preferences.
            All settings are saved in your browser.
          </p>
        </div>
        {dirty && (
          <Button onClick={handleSave} className="gap-2">
            <Save className="h-4 w-4" />
            Save Changes
          </Button>
        )}
      </div>

      {/* Tenant Connection */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Cloud className="h-4 w-4" />
            Microsoft 365 Tenant
          </CardTitle>
          <CardDescription>
            Connect your M365 tenant for automated compliance scanning.
            Credentials are stored locally in your browser.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {settings.isConnected ? (
            <div className="flex items-center gap-3 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-200 dark:border-emerald-800">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
              <div>
                <p className="text-sm font-medium text-emerald-800 dark:text-emerald-400">
                  Tenant Connected
                </p>
                <p className="text-xs text-emerald-700 dark:text-emerald-500">
                  {settings.primaryDomain || settings.tenantId}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3 p-3 rounded-lg bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800">
              <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
              <div>
                <p className="text-sm font-medium text-amber-800 dark:text-amber-400">
                  Demo Mode
                </p>
                <p className="text-xs text-amber-700 dark:text-amber-500">
                  No tenant connected. Enter your Azure AD app details below
                  to enable real scanning.
                </p>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="clientId">Azure AD Client ID</Label>
              <Input
                id="clientId"
                placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                value={settings.clientId}
                onChange={(e) => update({ clientId: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tenantId">Azure AD Tenant ID</Label>
              <Input
                id="tenantId"
                placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                value={settings.tenantId}
                onChange={(e) => update({ tenantId: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="clientSecret">Client Secret</Label>
              <Input
                id="clientSecret"
                type="password"
                placeholder="Enter client secret"
                value={settings.clientSecret}
                onChange={(e) => update({ clientSecret: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="primaryDomain">Primary Domain</Label>
              <Input
                id="primaryDomain"
                placeholder="company.be"
                value={settings.primaryDomain}
                onChange={(e) => update({ primaryDomain: e.target.value })}
              />
              <p className="text-xs text-muted-foreground">
                Used for external DNS/SSL scans
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <Button onClick={handleSave} className="gap-2">
              <Key className="h-4 w-4" />
              Save Credentials
            </Button>
            <Button variant="outline" onClick={handleTestConnection}>
              Test Connection
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Required Permissions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Required Azure AD Permissions
          </CardTitle>
          <CardDescription>
            Grant these application permissions with admin consent in Azure Portal
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {[
              "Policy.Read.All",
              "AuditLog.Read.All",
              "Directory.Read.All",
              "User.Read.All",
              "SecurityEvents.Read.All",
              "SecurityAlert.Read.All",
              "UserAuthenticationMethod.Read.All",
              "DeviceManagementManagedDevices.Read.All",
              "DeviceManagementConfiguration.Read.All",
              "DeviceManagementApps.Read.All",
              "RoleManagement.Read.Directory",
              "SharePointTenantSettings.Read.All",
              "Domain.Read.All",
              "IdentityRiskEvent.Read.All",
              "AttackSimulation.Read.All",
              "Reports.Read.All",
            ].map((perm) => (
              <Badge key={perm} variant="outline" className="text-xs font-mono">
                {perm}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Scan Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Scan Preferences
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Auto-scan on login</p>
              <p className="text-xs text-muted-foreground">
                Run automated checks when you sign in
              </p>
            </div>
            <Switch
              checked={settings.autoScanOnLogin}
              onCheckedChange={(checked) =>
                update({ autoScanOnLogin: checked })
              }
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Include external scans</p>
              <p className="text-xs text-muted-foreground">
                Run DNS, SSL, and header checks automatically
              </p>
            </div>
            <Switch
              checked={settings.includeExternalScans}
              onCheckedChange={(checked) =>
                update({ includeExternalScans: checked })
              }
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Email notifications</p>
              <p className="text-xs text-muted-foreground">
                Receive alerts when compliance score drops
              </p>
            </div>
            <Switch
              checked={settings.emailNotifications}
              onCheckedChange={(checked) =>
                update({ emailNotifications: checked })
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Database (optional) */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Database className="h-4 w-4" />
            Database (Optional)
          </CardTitle>
          <CardDescription>
            Connect a Neon PostgreSQL database for persistent multi-device
            storage. Without a database, all data is stored locally in your
            browser.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="dbUrl">Database URL</Label>
            <Input
              id="dbUrl"
              type="password"
              placeholder="postgresql://user:password@host/cyfun?sslmode=require"
              value={settings.databaseUrl}
              onChange={(e) => update({ databaseUrl: e.target.value })}
            />
          </div>
          <Button variant="outline" size="sm" className="mt-3" onClick={handleSave}>
            Save
          </Button>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2 text-destructive">
            <Trash2 className="h-4 w-4" />
            Danger Zone
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-3">
            Clear all locally stored data including settings, attestations,
            scan results, and remediations.
          </p>
          <Button variant="destructive" size="sm" onClick={handleClearData}>
            <Trash2 className="h-4 w-4 mr-2" />
            Clear All Data
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
