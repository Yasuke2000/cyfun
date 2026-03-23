export interface ObservatoryResult {
  host: string;
  grade: string;
  score: number;
  testsFailed: number;
  testsPassed: number;
  testsQuantity: number;
  state: string;
  tests: ObservatoryTest[];
}

interface ObservatoryTest {
  name: string;
  pass: boolean;
  result: string;
  scoreDescription: string;
  scoreModifier: number;
}

const OBSERVATORY_API = "https://http-observatory.security.mozilla.org/api/v1";

export async function analyzeHeaders(
  host: string,
  rescan: boolean = false
): Promise<ObservatoryResult | null> {
  try {
    // Start/retrieve scan
    const scanResponse = await fetch(`${OBSERVATORY_API}/analyze?host=${host}`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: rescan ? "hidden=true&rescan=true" : "hidden=true",
    });

    if (!scanResponse.ok) return null;

    const scanData = await scanResponse.json();

    if (scanData.state !== "FINISHED") {
      return {
        host,
        grade: "Scanning...",
        score: 0,
        testsFailed: 0,
        testsPassed: 0,
        testsQuantity: 0,
        state: scanData.state || "PENDING",
        tests: [],
      };
    }

    // Get test results
    const testsResponse = await fetch(
      `${OBSERVATORY_API}/getScanResults?scan=${scanData.scan_id}`
    );

    let tests: ObservatoryTest[] = [];
    if (testsResponse.ok) {
      const testsData = await testsResponse.json();
      tests = Object.entries(testsData).map(
        ([name, data]: [string, unknown]) => {
          const test = data as Record<string, unknown>;
          return {
            name,
            pass: test.pass as boolean,
            result: test.result as string,
            scoreDescription: test.score_description as string,
            scoreModifier: test.score_modifier as number,
          };
        }
      );
    }

    return {
      host,
      grade: scanData.grade || "N/A",
      score: scanData.score || 0,
      testsFailed: scanData.tests_failed || 0,
      testsPassed: scanData.tests_passed || 0,
      testsQuantity: scanData.tests_quantity || 0,
      state: scanData.state,
      tests,
    };
  } catch {
    return null;
  }
}

export function getObservatoryGradeColor(grade: string): string {
  if (grade.startsWith("A")) return "text-emerald-600";
  if (grade === "B" || grade === "B+") return "text-lime-600";
  if (grade === "C" || grade === "C+") return "text-amber-600";
  if (grade === "D" || grade === "D+") return "text-orange-600";
  return "text-red-600";
}
