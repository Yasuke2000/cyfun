import { NextResponse } from "next/server";
import { getAppOnlyGraphClient } from "@/lib/auth/graph-client";
import {
  runAutomatedChecks,
  calculateOverallScore,
  calculateFunctionScores,
} from "@/lib/compliance/engine";

export async function POST() {
  try {
    const client = await getAppOnlyGraphClient();
    const results = await runAutomatedChecks(client);
    const overallScore = calculateOverallScore(results);
    const functionScores = calculateFunctionScores(results);

    return NextResponse.json({
      success: true,
      data: {
        overallScore,
        functionScores,
        results,
        scannedAt: new Date().toISOString(),
        totalChecks: results.length,
        compliant: results.filter((r) => r.status === "compliant").length,
        partial: results.filter((r) => r.status === "partially_compliant").length,
        nonCompliant: results.filter((r) => r.status === "non_compliant").length,
        notAssessed: results.filter((r) => r.status === "not_assessed").length,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to run compliance scan",
      },
      { status: 500 }
    );
  }
}
