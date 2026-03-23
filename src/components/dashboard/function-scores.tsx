"use client";

import { Progress } from "@/components/ui/progress";
import { FUNCTION_COLORS, FUNCTION_DESCRIPTIONS } from "@/lib/cyfun/controls";
import type { CyFunFunction } from "@/lib/cyfun/types";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Info } from "lucide-react";

interface FunctionScoresProps {
  scores: Record<CyFunFunction, number>;
  controlCounts: Record<CyFunFunction, { total: number; assessed: number }>;
}

const FUNCTION_ICONS: Record<CyFunFunction, string> = {
  Identify: "ID",
  Protect: "PR",
  Detect: "DE",
  Respond: "RS",
  Recover: "RC",
};

export function FunctionScores({ scores, controlCounts }: FunctionScoresProps) {
  const functions: CyFunFunction[] = [
    "Identify",
    "Protect",
    "Detect",
    "Respond",
    "Recover",
  ];

  return (
    <div className="space-y-4">
      {functions.map((fn) => (
        <div key={fn} className="space-y-1.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className="inline-flex h-7 w-7 items-center justify-center rounded text-[10px] font-bold text-white"
                style={{ backgroundColor: FUNCTION_COLORS[fn] }}
              >
                {FUNCTION_ICONS[fn]}
              </span>
              <span className="text-sm font-medium">{fn}</span>
              <Tooltip>
                <TooltipTrigger>
                  <Info className="h-3.5 w-3.5 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent side="right" className="max-w-xs">
                  <p className="text-xs">{FUNCTION_DESCRIPTIONS[fn]}</p>
                </TooltipContent>
              </Tooltip>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">
                {controlCounts[fn].assessed}/{controlCounts[fn].total}
              </span>
              <span className="text-sm font-semibold tabular-nums w-10 text-right">
                {scores[fn]}%
              </span>
            </div>
          </div>
          <Progress
            value={scores[fn]}
            className="h-2"
          />
        </div>
      ))}
    </div>
  );
}
