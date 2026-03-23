export interface SslLabsResult {
  host: string;
  grade: string;
  gradeTrustIgnored: string;
  hasWarnings: boolean;
  isExceptional: boolean;
  status: string;
  endpoints: SslEndpoint[];
}

interface SslEndpoint {
  ipAddress: string;
  grade: string;
  gradeTrustIgnored: string;
  hasWarnings: boolean;
  progress: number;
}

const SSL_LABS_API = "https://api.ssllabs.com/api/v3";

export async function analyzeSsl(
  host: string,
  startNew: boolean = false
): Promise<SslLabsResult | null> {
  try {
    const params = new URLSearchParams({
      host,
      publish: "off",
      all: "done",
      ...(startNew ? { startNew: "on" } : { fromCache: "on" }),
    });

    const response = await fetch(`${SSL_LABS_API}/analyze?${params}`);

    if (!response.ok) {
      return null;
    }

    const data = await response.json();

    if (data.status === "READY") {
      return {
        host: data.host,
        grade: data.endpoints?.[0]?.grade || "N/A",
        gradeTrustIgnored: data.endpoints?.[0]?.gradeTrustIgnored || "N/A",
        hasWarnings: data.endpoints?.[0]?.hasWarnings || false,
        isExceptional: data.endpoints?.[0]?.isExceptional || false,
        status: data.status,
        endpoints: (data.endpoints || []).map(
          (ep: Record<string, unknown>) => ({
            ipAddress: ep.ipAddress,
            grade: ep.grade,
            gradeTrustIgnored: ep.gradeTrustIgnored,
            hasWarnings: ep.hasWarnings,
            progress: ep.progress,
          })
        ),
      };
    }

    // Still processing
    return {
      host: data.host || host,
      grade: "Scanning...",
      gradeTrustIgnored: "",
      hasWarnings: false,
      isExceptional: false,
      status: data.status || "IN_PROGRESS",
      endpoints: [],
    };
  } catch {
    return null;
  }
}

export function getSslGradeColor(grade: string): string {
  switch (grade) {
    case "A+":
    case "A":
      return "text-emerald-600";
    case "A-":
    case "B":
      return "text-amber-600";
    case "C":
    case "D":
      return "text-orange-600";
    case "E":
    case "F":
    case "T":
      return "text-red-600";
    default:
      return "text-gray-500";
  }
}
