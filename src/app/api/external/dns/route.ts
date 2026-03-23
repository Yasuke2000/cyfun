import { NextRequest, NextResponse } from "next/server";
import { checkDnsSecurity } from "@/lib/external/dns-checks";

export async function GET(request: NextRequest) {
  const domain = request.nextUrl.searchParams.get("domain");

  if (!domain) {
    return NextResponse.json(
      { success: false, error: "Domain parameter required" },
      { status: 400 }
    );
  }

  try {
    const result = await checkDnsSecurity(domain);
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "DNS check failed",
      },
      { status: 500 }
    );
  }
}
