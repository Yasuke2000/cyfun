"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  getStatusBgColor,
  getStatusLabel,
  type ComplianceStatus,
} from "@/lib/cyfun/types";
import { FUNCTION_COLORS } from "@/lib/cyfun/controls";
import type { CyFunControl } from "@/lib/cyfun/types";
import { Star, Zap, Hand, ArrowRight } from "lucide-react";

interface ControlCardProps {
  control: CyFunControl;
  status: ComplianceStatus;
  score: number;
}

export function ControlCard({ control, status, score }: ControlCardProps) {
  const automationIcon =
    control.automationLevel === "full" ? (
      <Zap className="h-3 w-3" />
    ) : control.automationLevel === "semi" ? (
      <Zap className="h-3 w-3 opacity-50" />
    ) : (
      <Hand className="h-3 w-3" />
    );

  const automationLabel =
    control.automationLevel === "full"
      ? "Automated"
      : control.automationLevel === "semi"
        ? "Semi-auto"
        : "Manual";

  return (
    <Link href={`/dashboard/controls/${encodeURIComponent(control.id)}`}>
      <Card className="group hover:shadow-md transition-all hover:border-primary/20 cursor-pointer">
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span
                  className="inline-block h-2 w-2 rounded-full shrink-0"
                  style={{
                    backgroundColor: FUNCTION_COLORS[control.function],
                  }}
                />
                <span className="text-xs font-mono text-muted-foreground">
                  {control.id}
                </span>
                {control.isKeyMeasure && (
                  <Star className="h-3 w-3 text-amber-500 fill-amber-500 shrink-0" />
                )}
              </div>
              <p className="text-sm font-medium leading-snug line-clamp-2">
                {control.requirement}
              </p>
              <div className="flex items-center gap-2 mt-2">
                <Badge variant="outline" className="text-[10px] gap-1 px-1.5 py-0">
                  {automationIcon}
                  {automationLabel}
                </Badge>
                <Badge className={`text-[10px] px-1.5 py-0 ${getStatusBgColor(status)}`}>
                  {getStatusLabel(status)}
                </Badge>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1 shrink-0">
              <span
                className={`text-lg font-bold tabular-nums ${
                  score >= 95
                    ? "text-emerald-600"
                    : score >= 70
                      ? "text-amber-600"
                      : score > 0
                        ? "text-red-600"
                        : "text-gray-400"
                }`}
              >
                {status === "not_assessed" ? "—" : `${score}%`}
              </span>
              <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
