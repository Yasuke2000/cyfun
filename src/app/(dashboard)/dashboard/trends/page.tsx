"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendChart } from "@/components/dashboard/trend-chart";
import { generateFunctionTrends, generateDemoTrends } from "@/lib/demo-data";
import { FUNCTION_COLORS, CYFUN_FUNCTIONS } from "@/lib/cyfun/controls";
import type { CyFunFunction } from "@/lib/cyfun/types";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

export default function TrendsPage() {
  const overallTrend = useMemo(() => generateDemoTrends(), []);
  const functionTrends = useMemo(() => generateFunctionTrends(), []);

  const getChange = (data: { score: number }[]) => {
    if (data.length < 2) return 0;
    return data[data.length - 1].score - data[data.length - 2].score;
  };

  const overallChange = getChange(overallTrend);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Compliance Trends
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Track your compliance score progression over time
        </p>
      </div>

      {/* Overall Trend */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">
              Overall Compliance Score
            </CardTitle>
            <div className="flex items-center gap-1">
              {overallChange > 0 ? (
                <TrendingUp className="h-4 w-4 text-emerald-600" />
              ) : overallChange < 0 ? (
                <TrendingDown className="h-4 w-4 text-red-600" />
              ) : (
                <Minus className="h-4 w-4 text-gray-500" />
              )}
              <span
                className={`text-sm font-medium ${
                  overallChange > 0
                    ? "text-emerald-600"
                    : overallChange < 0
                      ? "text-red-600"
                      : "text-gray-500"
                }`}
              >
                {overallChange > 0 ? "+" : ""}
                {overallChange}%
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <TrendChart data={overallTrend} height={250} />
        </CardContent>
      </Card>

      {/* Per-Function Trends */}
      <h2 className="text-lg font-semibold">By NIST CSF Function</h2>
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {CYFUN_FUNCTIONS.map((fn) => {
          const data = functionTrends[fn as keyof typeof functionTrends];
          const change = getChange(data);
          const latestScore = data[data.length - 1]?.score || 0;

          return (
            <Card key={fn}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: FUNCTION_COLORS[fn] }}
                    />
                    <CardTitle className="text-sm">{fn}</CardTitle>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold">{latestScore}%</span>
                    <span
                      className={`text-xs ${
                        change > 0
                          ? "text-emerald-600"
                          : change < 0
                            ? "text-red-600"
                            : "text-gray-500"
                      }`}
                    >
                      {change > 0 ? "+" : ""}
                      {change}
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <TrendChart
                  data={data}
                  color={FUNCTION_COLORS[fn]}
                  height={150}
                />
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* NIS2 Deadline Banner */}
      <Card className="bg-amber-50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-800">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="rounded-lg bg-amber-100 dark:bg-amber-900/30 p-3">
              <TrendingUp className="h-6 w-6 text-amber-600" />
            </div>
            <div>
              <h3 className="font-semibold text-amber-800 dark:text-amber-400">
                NIS2 Transposition Deadline: April 18, 2026
              </h3>
              <p className="text-sm text-amber-700 dark:text-amber-500 mt-1">
                Belgian essential entities must submit their Statement of
                Applicability to the CCB. Track your progress here to ensure
                you&apos;re ready before the deadline.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
