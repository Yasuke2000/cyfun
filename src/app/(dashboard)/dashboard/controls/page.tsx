"use client";

import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ControlCard } from "@/components/dashboard/control-card";
import { generateDemoResults } from "@/lib/demo-data";
import {
  CYFUN_CONTROLS,
  CYFUN_FUNCTIONS,
  FUNCTION_COLORS,
  getControlsByFunction,
} from "@/lib/cyfun/controls";
import type { CyFunFunction } from "@/lib/cyfun/types";
import { Search, Star, Zap, Hand } from "lucide-react";

export default function ControlsPage() {
  const results = useMemo(() => generateDemoResults(), []);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<
    "all" | "key" | "automated" | "manual" | "non_compliant"
  >("all");

  const filteredControls = useMemo(() => {
    let controls = CYFUN_CONTROLS;

    if (search) {
      const q = search.toLowerCase();
      controls = controls.filter(
        (c) =>
          c.id.toLowerCase().includes(q) ||
          c.requirement.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q)
      );
    }

    if (filter === "key") {
      controls = controls.filter((c) => c.isKeyMeasure);
    } else if (filter === "automated") {
      controls = controls.filter((c) => c.automationLevel === "full");
    } else if (filter === "manual") {
      controls = controls.filter((c) => c.automationLevel === "manual");
    } else if (filter === "non_compliant") {
      controls = controls.filter((c) => {
        const result = results.find((r) => r.controlId === c.id);
        return (
          result?.status === "non_compliant" ||
          result?.status === "not_assessed"
        );
      });
    }

    return controls;
  }, [search, filter, results]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          CyFun Controls
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          All 34 CyberFundamentals Basic-level controls grouped by NIST CSF
          function
        </p>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search controls..."
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <Badge
            variant={filter === "all" ? "default" : "outline"}
            className="cursor-pointer"
            onClick={() => setFilter("all")}
          >
            All ({CYFUN_CONTROLS.length})
          </Badge>
          <Badge
            variant={filter === "key" ? "default" : "outline"}
            className="cursor-pointer gap-1"
            onClick={() => setFilter("key")}
          >
            <Star className="h-3 w-3" />
            Key Measures (13)
          </Badge>
          <Badge
            variant={filter === "automated" ? "default" : "outline"}
            className="cursor-pointer gap-1"
            onClick={() => setFilter("automated")}
          >
            <Zap className="h-3 w-3" />
            Automated (8)
          </Badge>
          <Badge
            variant={filter === "manual" ? "default" : "outline"}
            className="cursor-pointer gap-1"
            onClick={() => setFilter("manual")}
          >
            <Hand className="h-3 w-3" />
            Manual (16)
          </Badge>
          <Badge
            variant={filter === "non_compliant" ? "default" : "outline"}
            className="cursor-pointer text-red-600"
            onClick={() => setFilter("non_compliant")}
          >
            Gaps
          </Badge>
        </div>
      </div>

      {/* Tabs by Function */}
      <Tabs defaultValue="all">
        <TabsList className="mb-4">
          <TabsTrigger value="all">All Functions</TabsTrigger>
          {CYFUN_FUNCTIONS.map((fn) => (
            <TabsTrigger key={fn} value={fn} className="gap-1.5">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: FUNCTION_COLORS[fn] }}
              />
              {fn}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="all">
          {CYFUN_FUNCTIONS.map((fn) => {
            const fnControls = filteredControls.filter(
              (c) => c.function === fn
            );
            if (fnControls.length === 0) return null;
            return (
              <FunctionSection
                key={fn}
                fn={fn}
                controls={fnControls}
                results={results}
              />
            );
          })}
        </TabsContent>

        {CYFUN_FUNCTIONS.map((fn) => (
          <TabsContent key={fn} value={fn}>
            <FunctionSection
              fn={fn}
              controls={filteredControls.filter((c) => c.function === fn)}
              results={results}
            />
          </TabsContent>
        ))}
      </Tabs>

      {filteredControls.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <p>No controls match your search criteria.</p>
        </div>
      )}
    </div>
  );
}

function FunctionSection({
  fn,
  controls,
  results,
}: {
  fn: CyFunFunction;
  controls: typeof CYFUN_CONTROLS;
  results: ReturnType<typeof generateDemoResults>;
}) {
  const allFnControls = getControlsByFunction(fn);
  const assessed = results.filter(
    (r) =>
      allFnControls.some((c) => c.id === r.controlId) &&
      r.status !== "not_assessed"
  );
  const avgScore =
    assessed.length > 0
      ? Math.round(
          assessed.reduce((s, r) => s + r.score, 0) / assessed.length
        )
      : 0;

  return (
    <div className="mb-8">
      <div className="flex items-center gap-3 mb-4">
        <span
          className="h-1 w-8 rounded-full"
          style={{ backgroundColor: FUNCTION_COLORS[fn] }}
        />
        <h2 className="text-lg font-semibold">{fn}</h2>
        <Badge variant="outline" className="text-xs">
          {allFnControls.length} controls &middot; {avgScore}% avg
        </Badge>
      </div>
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
        {controls.map((control) => {
          const result = results.find((r) => r.controlId === control.id);
          return (
            <ControlCard
              key={control.id}
              control={control}
              status={result?.status || "not_assessed"}
              score={result?.score || 0}
            />
          );
        })}
      </div>
    </div>
  );
}
