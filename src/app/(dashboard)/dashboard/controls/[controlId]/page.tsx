"use client";

import { useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getControlById } from "@/lib/cyfun/controls";
import { FUNCTION_COLORS } from "@/lib/cyfun/controls";
import { generateDemoResults } from "@/lib/demo-data";
import {
  getStatusBgColor,
  getStatusLabel,
  MATURITY_TARGET,
} from "@/lib/cyfun/types";
import {
  ArrowLeft,
  Star,
  Zap,
  Hand,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Info,
  ExternalLink,
} from "lucide-react";

export default function ControlDetailPage() {
  const params = useParams();
  const router = useRouter();
  const controlId = decodeURIComponent(params.controlId as string);
  const control = getControlById(controlId);
  const results = useMemo(() => generateDemoResults(), []);
  const result = results.find((r) => r.controlId === controlId);

  if (!control) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">
          Control &quot;{controlId}&quot; not found
        </p>
        <Button
          variant="link"
          onClick={() => router.push("/dashboard/controls")}
        >
          Back to controls
        </Button>
      </div>
    );
  }

  const automationBadge =
    control.automationLevel === "full" ? (
      <Badge variant="default" className="gap-1">
        <Zap className="h-3 w-3" />
        Fully Automated
      </Badge>
    ) : control.automationLevel === "semi" ? (
      <Badge variant="secondary" className="gap-1">
        <Zap className="h-3 w-3" />
        Semi-Automated
      </Badge>
    ) : (
      <Badge variant="outline" className="gap-1">
        <Hand className="h-3 w-3" />
        Manual Attestation
      </Badge>
    );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Button
          variant="ghost"
          size="sm"
          className="mb-2 -ml-2"
          onClick={() => router.push("/dashboard/controls")}
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Controls
        </Button>

        <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span
                className="h-3 w-3 rounded-full"
                style={{
                  backgroundColor: FUNCTION_COLORS[control.function],
                }}
              />
              <span className="text-sm font-mono text-muted-foreground">
                {control.id}
              </span>
              {control.isKeyMeasure && (
                <Badge
                  variant="outline"
                  className="gap-1 text-amber-600 border-amber-300"
                >
                  <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                  Key Measure
                </Badge>
              )}
            </div>
            <h1 className="text-xl font-bold tracking-tight">
              {control.requirement}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {control.function} &middot; {control.category}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {automationBadge}
            {control.automationLevel !== "manual" && (
              <Button size="sm" className="gap-2">
                <RefreshCw className="h-4 w-4" />
                Re-check
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Score and Status */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-sm text-muted-foreground mb-1">
              Compliance Score
            </p>
            <p
              className={`text-4xl font-bold ${
                (result?.score || 0) >= 95
                  ? "text-emerald-600"
                  : (result?.score || 0) >= 70
                    ? "text-amber-600"
                    : "text-red-600"
              }`}
            >
              {result ? `${result.score}%` : "—"}
            </p>
            {result && (
              <Badge
                className={`mt-2 ${getStatusBgColor(result.status)}`}
              >
                {getStatusLabel(result.status)}
              </Badge>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground mb-3">
              Documentation Maturity
            </p>
            <div className="flex items-end gap-2">
              <span className="text-3xl font-bold">
                {result?.documentationMaturity || 1}
              </span>
              <span className="text-sm text-muted-foreground mb-1">/ 5</span>
            </div>
            <Progress
              value={((result?.documentationMaturity || 1) / 5) * 100}
              className="mt-2 h-2"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Target: {MATURITY_TARGET}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground mb-3">
              Implementation Maturity
            </p>
            <div className="flex items-end gap-2">
              <span className="text-3xl font-bold">
                {result?.implementationMaturity || 1}
              </span>
              <span className="text-sm text-muted-foreground mb-1">/ 5</span>
            </div>
            <Progress
              value={((result?.implementationMaturity || 1) / 5) * 100}
              className="mt-2 h-2"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Target: {MATURITY_TARGET}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Description */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Info className="h-4 w-4" />
            Control Description
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-relaxed">{control.description}</p>

          {control.graphEndpoints && control.graphEndpoints.length > 0 && (
            <>
              <Separator className="my-4" />
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">
                  Microsoft Graph API Endpoints Used
                </p>
                <div className="space-y-1">
                  {control.graphEndpoints.map((ep) => (
                    <code
                      key={ep}
                      className="block text-xs bg-muted px-2 py-1 rounded font-mono"
                    >
                      {ep}
                    </code>
                  ))}
                </div>
              </div>
            </>
          )}

          {control.requiredPermissions &&
            control.requiredPermissions.length > 0 && (
              <div className="mt-3">
                <p className="text-xs font-medium text-muted-foreground mb-2">
                  Required Permissions
                </p>
                <div className="flex flex-wrap gap-1">
                  {control.requiredPermissions.map((perm) => (
                    <Badge key={perm} variant="outline" className="text-[10px]">
                      {perm}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
        </CardContent>
      </Card>

      {/* Findings */}
      {result && result.findings.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              Findings ({result.findings.length})
            </CardTitle>
            <CardDescription>
              {result.compliantItems}/{result.totalItems} items compliant
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-24">Severity</TableHead>
                  <TableHead>Finding</TableHead>
                  <TableHead className="hidden md:table-cell">
                    Recommendation
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.findings.map((finding) => (
                  <TableRow key={finding.id}>
                    <TableCell>
                      <Badge
                        variant={
                          finding.severity === "critical"
                            ? "destructive"
                            : "outline"
                        }
                        className="text-[10px]"
                      >
                        {finding.severity}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm font-medium">{finding.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {finding.description}
                      </p>
                      {finding.resource && (
                        <code className="text-[10px] text-muted-foreground">
                          {finding.resource}
                        </code>
                      )}
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-xs">
                      {finding.recommendation}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Remediation Guidance */}
      <Card className="border-primary/20 bg-primary/5">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-primary" />
            Remediation Guidance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-relaxed">
            {control.remediationGuidance}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
