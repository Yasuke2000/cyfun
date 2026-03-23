"use client";

import { useMemo, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ComplianceDonut } from "@/components/dashboard/compliance-donut";
import { FunctionScores } from "@/components/dashboard/function-scores";
import { TrendChart } from "@/components/dashboard/trend-chart";
import { ControlCard } from "@/components/dashboard/control-card";
import {
  generateDemoResults,
  generateDemoTrends,
  calculateDemoFunctionScores,
  calculateDemoControlCounts,
} from "@/lib/demo-data";
import { getKeyMeasures } from "@/lib/cyfun/controls";
import { toast } from "sonner";
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  RefreshCw,
  Star,
  AlertTriangle,
  Clock,
  Loader2,
} from "lucide-react";

export default function DashboardPage() {
  const [scanning, setScanning] = useState(false);

  // Use stable demo data
  const results = useMemo(() => generateDemoResults(), []);
  const trendData = useMemo(() => generateDemoTrends(), []);
  const functionScores = useMemo(
    () => calculateDemoFunctionScores(results),
    [results]
  );
  const controlCounts = useMemo(
    () => calculateDemoControlCounts(results),
    [results]
  );

  const overallScore = useMemo(() => {
    const assessed = results.filter((r) => r.status !== "not_assessed");
    if (assessed.length === 0) return 0;
    return Math.round(
      assessed.reduce((sum, r) => sum + r.score, 0) / assessed.length
    );
  }, [results]);

  const compliant = results.filter((r) => r.status === "compliant").length;
  const partial = results.filter(
    (r) => r.status === "partially_compliant"
  ).length;
  const nonCompliant = results.filter(
    (r) => r.status === "non_compliant"
  ).length;
  const notAssessed = results.filter(
    (r) => r.status === "not_assessed"
  ).length;

  const keyMeasures = useMemo(() => getKeyMeasures(), []);
  const keyMeasureResults = keyMeasures.map((km) => ({
    control: km,
    result: results.find((r) => r.controlId === km.id),
  }));

  const criticalFindings = results
    .flatMap((r) => r.findings)
    .filter((f) => f.severity === "critical" || f.severity === "high");

  const handleScan = useCallback(async () => {
    setScanning(true);
    try {
      const res = await fetch("/api/compliance/scan", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        toast.success(
          `Scan complete: ${data.data.totalChecks} checks run`
        );
      } else {
        toast.info(
          "Connect your M365 tenant in Settings to enable live scanning. Showing demo data."
        );
      }
    } catch {
      toast.info(
        "Live scanning requires M365 tenant configuration. Showing demo data."
      );
    } finally {
      setScanning(false);
    }
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Compliance Overview
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            CyberFundamentals Basic Level &middot; 34 Controls &middot; NIST CSF
            v1.1
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1">
            <Clock className="h-3 w-3" />
            Demo Mode
          </Badge>
          <Button size="sm" className="gap-2" onClick={handleScan} disabled={scanning}>
            {scanning ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Run Scan
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="rounded-lg bg-emerald-100 dark:bg-emerald-900/30 p-2">
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{compliant}</p>
              <p className="text-xs text-muted-foreground">Compliant</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="rounded-lg bg-amber-100 dark:bg-amber-900/30 p-2">
              <ShieldAlert className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{partial}</p>
              <p className="text-xs text-muted-foreground">Partial</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="rounded-lg bg-red-100 dark:bg-red-900/30 p-2">
              <ShieldX className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{nonCompliant}</p>
              <p className="text-xs text-muted-foreground">Non-Compliant</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="rounded-lg bg-gray-100 dark:bg-gray-800 p-2">
              <Shield className="h-5 w-5 text-gray-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{notAssessed}</p>
              <p className="text-xs text-muted-foreground">Not Assessed</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Overall Compliance</CardTitle>
          </CardHeader>
          <CardContent>
            <ComplianceDonut
              score={overallScore}
              compliant={compliant}
              partial={partial}
              nonCompliant={nonCompliant}
              notAssessed={notAssessed}
            />
            <div className="grid grid-cols-2 gap-2 mt-4">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                <span className="text-xs">Compliant</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                <span className="text-xs">Partial</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
                <span className="text-xs">Non-Compliant</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-gray-400" />
                <span className="text-xs">Not Assessed</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">
              NIST CSF Function Scores
            </CardTitle>
          </CardHeader>
          <CardContent>
            <FunctionScores
              scores={functionScores}
              controlCounts={controlCounts}
            />
          </CardContent>
        </Card>
      </div>

      {/* Trend Chart */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Compliance Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <TrendChart data={trendData} />
        </CardContent>
      </Card>

      {/* Key Measures */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Star className="h-5 w-5 text-amber-500 fill-amber-500" />
          <h2 className="text-lg font-semibold">Key Measures (13)</h2>
          <p className="text-sm text-muted-foreground">
            Mandatory controls derived from Belgian cyber incidents
          </p>
        </div>
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
          {keyMeasureResults.map(({ control, result }) => (
            <ControlCard
              key={control.id}
              control={control}
              status={result?.status || "not_assessed"}
              score={result?.score || 0}
            />
          ))}
        </div>
      </div>

      {/* Critical Findings */}
      {criticalFindings.length > 0 && (
        <Card className="border-red-200 dark:border-red-900/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              Critical & High Findings ({criticalFindings.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {criticalFindings.slice(0, 5).map((finding, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 rounded-lg bg-red-50 dark:bg-red-900/10 p-3"
                >
                  <Badge
                    variant="destructive"
                    className="text-[10px] shrink-0 mt-0.5"
                  >
                    {finding.severity}
                  </Badge>
                  <div>
                    <p className="text-sm font-medium">{finding.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {finding.recommendation}
                    </p>
                  </div>
                </div>
              ))}
              {criticalFindings.length > 5 && (
                <p className="text-xs text-muted-foreground text-center">
                  +{criticalFindings.length - 5} more findings
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
