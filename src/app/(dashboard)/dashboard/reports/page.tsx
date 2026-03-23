"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { generateDemoResults } from "@/lib/demo-data";
import { CYFUN_CONTROLS, FUNCTION_COLORS } from "@/lib/cyfun/controls";
import {
  getStatusBgColor,
  getStatusLabel,
} from "@/lib/cyfun/types";
import { Download, FileText, FileSpreadsheet, Printer, Calendar } from "lucide-react";

export default function ReportsPage() {
  const results = useMemo(() => generateDemoResults(), []);

  const exportCsv = () => {
    const headers = [
      "Control ID",
      "Function",
      "Category",
      "Requirement",
      "Key Measure",
      "Automation",
      "Status",
      "Score",
      "Doc Maturity",
      "Impl Maturity",
      "Details",
    ];

    const rows = CYFUN_CONTROLS.map((control) => {
      const result = results.find((r) => r.controlId === control.id);
      return [
        control.id,
        control.function,
        control.category,
        `"${control.requirement}"`,
        control.isKeyMeasure ? "Yes" : "No",
        control.automationLevel,
        result ? getStatusLabel(result.status) : "Not Assessed",
        result?.score ?? "",
        result?.documentationMaturity ?? "",
        result?.implementationMaturity ?? "",
        `"${result?.details ?? ""}"`,
      ].join(",");
    });

    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `cyfun-compliance-report-${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const assessed = results.filter((r) => r.status !== "not_assessed");
  const overallScore =
    assessed.length > 0
      ? Math.round(
          assessed.reduce((s, r) => s + r.score, 0) / assessed.length
        )
      : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Export compliance reports for audits and management review
          </p>
        </div>
      </div>

      {/* Export Options */}
      <div className="grid sm:grid-cols-3 gap-4">
        <Card className="cursor-pointer hover:border-primary/50 transition-colors" onClick={exportCsv}>
          <CardContent className="p-6 text-center">
            <FileSpreadsheet className="h-8 w-8 mx-auto mb-3 text-emerald-600" />
            <h3 className="font-medium">CSV Export</h3>
            <p className="text-xs text-muted-foreground mt-1">
              All 34 controls with scores and details
            </p>
            <Button size="sm" variant="outline" className="mt-3 gap-1">
              <Download className="h-3 w-3" />
              Download CSV
            </Button>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:border-primary/50 transition-colors" onClick={() => window.print()}>
          <CardContent className="p-6 text-center">
            <FileText className="h-8 w-8 mx-auto mb-3 text-blue-600" />
            <h3 className="font-medium">PDF Report</h3>
            <p className="text-xs text-muted-foreground mt-1">
              Print-ready compliance summary
            </p>
            <Button size="sm" variant="outline" className="mt-3 gap-1">
              <Printer className="h-3 w-3" />
              Print / Save PDF
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 text-center">
            <Calendar className="h-8 w-8 mx-auto mb-3 text-purple-600" />
            <h3 className="font-medium">Statement of Applicability</h3>
            <p className="text-xs text-muted-foreground mt-1">
              CCB SoA format for NIS2 submission
            </p>
            <Button size="sm" variant="outline" className="mt-3" disabled>
              Coming Soon
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Summary Section (print-friendly) */}
      <Card className="print:shadow-none print:border-none">
        <CardHeader>
          <CardTitle className="text-base">
            CyberFundamentals Compliance Report
          </CardTitle>
          <CardDescription>
            Generated: {new Date().toLocaleDateString("en-BE")} &middot; Basic
            Level &middot; Overall Score: {overallScore}%
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-28">Control ID</TableHead>
                <TableHead className="w-20">Function</TableHead>
                <TableHead>Requirement</TableHead>
                <TableHead className="w-16 text-center">Key</TableHead>
                <TableHead className="w-24 text-center">Status</TableHead>
                <TableHead className="w-16 text-center">Score</TableHead>
                <TableHead className="w-16 text-center">Doc</TableHead>
                <TableHead className="w-16 text-center">Impl</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {CYFUN_CONTROLS.map((control) => {
                const result = results.find(
                  (r) => r.controlId === control.id
                );
                return (
                  <TableRow key={control.id}>
                    <TableCell className="font-mono text-xs">
                      {control.id}
                    </TableCell>
                    <TableCell>
                      <span
                        className="inline-block h-2 w-2 rounded-full mr-1"
                        style={{
                          backgroundColor:
                            FUNCTION_COLORS[control.function],
                        }}
                      />
                      <span className="text-xs">
                        {control.function.slice(0, 3)}
                      </span>
                    </TableCell>
                    <TableCell className="text-xs max-w-xs truncate">
                      {control.requirement}
                    </TableCell>
                    <TableCell className="text-center text-xs">
                      {control.isKeyMeasure ? "★" : ""}
                    </TableCell>
                    <TableCell className="text-center">
                      {result && (
                        <Badge
                          className={`text-[10px] ${getStatusBgColor(result.status)}`}
                        >
                          {getStatusLabel(result.status).split(" ")[0]}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-center text-xs font-mono">
                      {result?.status !== "not_assessed"
                        ? `${result?.score}%`
                        : "—"}
                    </TableCell>
                    <TableCell className="text-center text-xs">
                      {result?.documentationMaturity || "—"}
                    </TableCell>
                    <TableCell className="text-center text-xs">
                      {result?.implementationMaturity || "—"}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
