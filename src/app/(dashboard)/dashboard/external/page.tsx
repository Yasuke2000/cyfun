"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Globe,
  Shield,
  Lock,
  Mail,
  Search,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
} from "lucide-react";

interface DnsResult {
  spf: { found: boolean; valid: boolean; record?: string; issues: string[] };
  dmarc: {
    found: boolean;
    valid: boolean;
    policy?: string;
    record?: string;
    issues: string[];
  };
  dkim: { found: boolean; selector?: string };
  mx: { found: boolean; records: string[] };
}

export default function ExternalScansPage() {
  const [domain, setDomain] = useState("");
  const [loading, setLoading] = useState(false);
  const [dnsResult, setDnsResult] = useState<DnsResult | null>(null);
  const [sslGrade, setSslGrade] = useState<string | null>(null);
  const [observatoryGrade, setObservatoryGrade] = useState<string | null>(null);

  const runScans = async () => {
    if (!domain) return;
    setLoading(true);
    setDnsResult(null);
    setSslGrade(null);
    setObservatoryGrade(null);

    try {
      // DNS check via our API
      const dnsResponse = await fetch(
        `/api/external/dns?domain=${encodeURIComponent(domain)}`
      );
      if (dnsResponse.ok) {
        const data = await dnsResponse.json();
        if (data.success) setDnsResult(data.data);
      }
    } catch {
      // DNS check failed
    }

    try {
      // SSL check via our API
      const sslResponse = await fetch(
        `/api/external/ssl?host=${encodeURIComponent(domain)}`
      );
      if (sslResponse.ok) {
        const data = await sslResponse.json();
        if (data.success && data.data) setSslGrade(data.data.grade);
      }
    } catch {
      // SSL check failed
    }

    try {
      // Observatory check (direct call — free, no key needed)
      const obsResponse = await fetch(
        `https://http-observatory.security.mozilla.org/api/v1/analyze?host=${encodeURIComponent(domain)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: "hidden=true",
        }
      );
      if (obsResponse.ok) {
        const data = await obsResponse.json();
        if (data.grade) setObservatoryGrade(data.grade);
        else if (data.state) setObservatoryGrade(`Scanning (${data.state})...`);
      }
    } catch {
      // Observatory check failed
    }

    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          External Security Scans
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Check your domain&apos;s email security, TLS configuration, and HTTP
          headers using free external tools
        </p>
      </div>

      {/* Domain Input */}
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-3">
            <div className="flex-1">
              <Label htmlFor="domain" className="sr-only">
                Domain
              </Label>
              <Input
                id="domain"
                placeholder="example.be"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && runScans()}
              />
            </div>
            <Button onClick={runScans} disabled={loading || !domain}>
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Search className="h-4 w-4 mr-2" />
              )}
              Scan Domain
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results Grid */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* DNS Email Security */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Mail className="h-4 w-4" />
              Email Security (DNS)
            </CardTitle>
            <CardDescription>SPF, DKIM, DMARC records</CardDescription>
          </CardHeader>
          <CardContent>
            {dnsResult ? (
              <div className="space-y-4">
                <DnsCheckItem
                  label="SPF"
                  found={dnsResult.spf.found}
                  valid={dnsResult.spf.valid}
                  record={dnsResult.spf.record}
                  issues={dnsResult.spf.issues}
                />
                <Separator />
                <DnsCheckItem
                  label="DMARC"
                  found={dnsResult.dmarc.found}
                  valid={dnsResult.dmarc.valid}
                  record={dnsResult.dmarc.record}
                  issues={dnsResult.dmarc.issues}
                  extra={
                    dnsResult.dmarc.policy
                      ? `Policy: ${dnsResult.dmarc.policy}`
                      : undefined
                  }
                />
                <Separator />
                <DnsCheckItem
                  label="DKIM"
                  found={dnsResult.dkim.found}
                  valid={dnsResult.dkim.found}
                  extra={
                    dnsResult.dkim.selector
                      ? `Selector: ${dnsResult.dkim.selector}`
                      : undefined
                  }
                />
                <Separator />
                <div>
                  <p className="text-sm font-medium mb-1">MX Records</p>
                  {dnsResult.mx.found ? (
                    <div className="space-y-1">
                      {dnsResult.mx.records.map((r, i) => (
                        <code key={i} className="block text-xs bg-muted px-2 py-1 rounded">
                          {r}
                        </code>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      No MX records found
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">
                Enter a domain and click Scan to check email security
              </p>
            )}
          </CardContent>
        </Card>

        {/* SSL/TLS */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Lock className="h-4 w-4" />
              SSL/TLS Configuration
            </CardTitle>
            <CardDescription>
              Via SSL Labs API (may take 1-2 minutes)
            </CardDescription>
          </CardHeader>
          <CardContent>
            {sslGrade ? (
              <div className="text-center py-8">
                <p className="text-6xl font-bold mb-2">{sslGrade}</p>
                <p className="text-sm text-muted-foreground">SSL Labs Grade</p>
                {sslGrade === "Scanning..." && (
                  <p className="text-xs text-muted-foreground mt-2">
                    Scan in progress. Refresh in 1-2 minutes.
                  </p>
                )}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">
                Enter a domain to check SSL/TLS configuration
              </p>
            )}
          </CardContent>
        </Card>

        {/* HTTP Headers */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Globe className="h-4 w-4" />
              HTTP Security Headers
            </CardTitle>
            <CardDescription>Via Mozilla Observatory</CardDescription>
          </CardHeader>
          <CardContent>
            {observatoryGrade ? (
              <div className="text-center py-8">
                <p className="text-6xl font-bold mb-2">{observatoryGrade}</p>
                <p className="text-sm text-muted-foreground">
                  Observatory Grade
                </p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">
                Enter a domain to check HTTP security headers
              </p>
            )}
          </CardContent>
        </Card>

        {/* CyFun Mapping */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Shield className="h-4 w-4" />
              CyFun Control Mapping
            </CardTitle>
            <CardDescription>
              How these scans map to CyFun controls
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-[10px] shrink-0">
                  PR.PT-4
                </Badge>
                <span>Email/web filters (SPF, DKIM, DMARC)</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-[10px] shrink-0">
                  PR.AC-5(a)
                </Badge>
                <span>Network integrity (SSL/TLS, security headers)</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-[10px] shrink-0">
                  PR.AC-3(a)
                </Badge>
                <span>Remote access security (HTTPS configuration)</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function DnsCheckItem({
  label,
  found,
  valid,
  record,
  issues,
  extra,
}: {
  label: string;
  found: boolean;
  valid: boolean;
  record?: string;
  issues?: string[];
  extra?: string;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-1">
        {found && valid ? (
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
        ) : found ? (
          <AlertCircle className="h-4 w-4 text-amber-600" />
        ) : (
          <XCircle className="h-4 w-4 text-red-600" />
        )}
        <span className="text-sm font-medium">{label}</span>
        {found && (
          <Badge
            variant="outline"
            className={`text-[10px] ${
              valid
                ? "text-emerald-600 border-emerald-300"
                : "text-amber-600 border-amber-300"
            }`}
          >
            {valid ? "Valid" : "Issues"}
          </Badge>
        )}
      </div>
      {record && (
        <code className="block text-[10px] bg-muted px-2 py-1 rounded mt-1 break-all">
          {record}
        </code>
      )}
      {extra && (
        <p className="text-xs text-muted-foreground mt-1">{extra}</p>
      )}
      {issues && issues.length > 0 && (
        <div className="mt-1 space-y-0.5">
          {issues.map((issue, i) => (
            <p key={i} className="text-xs text-amber-600">
              {issue}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
