import { NextRequest, NextResponse } from "next/server";
import { getAppOnlyGraphClient } from "@/lib/auth/graph-client";
import { runSingleCheck } from "@/lib/compliance/engine";
import { getControlById } from "@/lib/cyfun/controls";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ controlId: string }> }
) {
  const { controlId } = await params;
  const decodedId = decodeURIComponent(controlId);

  const control = getControlById(decodedId);
  if (!control) {
    return NextResponse.json(
      { success: false, error: `Control ${decodedId} not found` },
      { status: 404 }
    );
  }

  if (control.automationLevel === "manual") {
    return NextResponse.json({
      success: true,
      data: {
        control,
        result: null,
        message: "This control requires manual attestation",
      },
    });
  }

  try {
    const client = await getAppOnlyGraphClient();
    const result = await runSingleCheck(client, decodedId);

    return NextResponse.json({
      success: true,
      data: { control, result },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Check failed",
      },
      { status: 500 }
    );
  }
}
