"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { getStatusFromScore } from "@/lib/cyfun/types";

interface ComplianceDonutProps {
  score: number;
  compliant: number;
  partial: number;
  nonCompliant: number;
  notAssessed: number;
}

const COLORS = {
  compliant: "#10b981",
  partial: "#f59e0b",
  nonCompliant: "#ef4444",
  notAssessed: "#9ca3af",
};

export function ComplianceDonut({
  score,
  compliant,
  partial,
  nonCompliant,
  notAssessed,
}: ComplianceDonutProps) {
  const data = [
    { name: "Compliant", value: compliant, color: COLORS.compliant },
    { name: "Partial", value: partial, color: COLORS.partial },
    { name: "Non-Compliant", value: nonCompliant, color: COLORS.nonCompliant },
    { name: "Not Assessed", value: notAssessed, color: COLORS.notAssessed },
  ].filter((d) => d.value > 0);

  const status = getStatusFromScore(score);
  const statusColor =
    status === "compliant"
      ? "text-emerald-600"
      : status === "partially_compliant"
        ? "text-amber-600"
        : "text-red-600";

  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={65}
            outerRadius={90}
            paddingAngle={2}
            dataKey="value"
            strokeWidth={0}
          >
            {data.map((entry, index) => (
              <Cell key={index} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            content={({ payload }) => {
              if (!payload?.[0]) return null;
              const item = payload[0];
              return (
                <div className="rounded-lg border bg-card px-3 py-2 shadow-md">
                  <p className="text-sm font-medium">{item.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {item.value} controls
                  </p>
                </div>
              );
            }}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-3xl font-bold ${statusColor}`}>{score}%</span>
        <span className="text-xs text-muted-foreground">Overall</span>
      </div>
    </div>
  );
}
