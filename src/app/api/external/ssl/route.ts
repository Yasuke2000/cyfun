import { NextRequest, NextResponse } from "next/server";
import { analyzeSsl } from "@/lib/external/ssl-labs";

export async function GET(request: NextRequest) {
  const host = request.nextUrl.searchParams.get("host");

  if (!host) {
    return NextResponse.json(
      { success: false, error: "Host parameter required" },
      { status: 400 }
    );
  }

  try {
    const result = await analyzeSsl(host);
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "SSL check failed",
      },
      { status: 500 }
    );
  }
}
