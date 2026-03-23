import dns from "dns";
import { promisify } from "util";

const resolveTxt = promisify(dns.resolveTxt);

export interface DnsSecurityResult {
  domain: string;
  spf: { found: boolean; record?: string; valid: boolean; issues: string[] };
  dmarc: {
    found: boolean;
    record?: string;
    policy?: string;
    valid: boolean;
    issues: string[];
  };
  dkim: { found: boolean; record?: string; selector?: string };
  mx: { found: boolean; records: string[] };
}

export async function checkDnsSecurity(
  domain: string
): Promise<DnsSecurityResult> {
  const result: DnsSecurityResult = {
    domain,
    spf: { found: false, valid: false, issues: [] },
    dmarc: { found: false, valid: false, issues: [] },
    dkim: { found: false },
    mx: { found: false, records: [] },
  };

  // Check SPF
  try {
    const txtRecords = await resolveTxt(domain);
    const spfRecords = txtRecords
      .map((r) => r.join(""))
      .filter((r) => r.startsWith("v=spf1"));

    if (spfRecords.length > 0) {
      result.spf.found = true;
      result.spf.record = spfRecords[0];
      result.spf.valid = true;

      if (spfRecords.length > 1) {
        result.spf.issues.push(
          "Multiple SPF records found. Only one is allowed per RFC 7208."
        );
        result.spf.valid = false;
      }

      if (spfRecords[0].includes("+all")) {
        result.spf.issues.push(
          "SPF uses +all which allows any server to send email. Use -all or ~all."
        );
        result.spf.valid = false;
      }

      if (spfRecords[0].includes("?all")) {
        result.spf.issues.push(
          "SPF uses ?all (neutral). Consider using ~all (softfail) or -all (fail)."
        );
      }

      if (!spfRecords[0].includes("-all") && !spfRecords[0].includes("~all")) {
        result.spf.issues.push(
          "SPF record should end with -all (hard fail) or ~all (soft fail)."
        );
      }
    } else {
      result.spf.issues.push("No SPF record found. Email spoofing protection is absent.");
    }
  } catch {
    result.spf.issues.push("DNS lookup failed for SPF records.");
  }

  // Check DMARC
  try {
    const dmarcRecords = await resolveTxt(`_dmarc.${domain}`);
    const dmarcRecord = dmarcRecords
      .map((r) => r.join(""))
      .find((r) => r.startsWith("v=DMARC1"));

    if (dmarcRecord) {
      result.dmarc.found = true;
      result.dmarc.record = dmarcRecord;
      result.dmarc.valid = true;

      // Extract policy
      const policyMatch = dmarcRecord.match(/p=(\w+)/);
      if (policyMatch) {
        result.dmarc.policy = policyMatch[1];

        if (policyMatch[1] === "none") {
          result.dmarc.issues.push(
            "DMARC policy is 'none' (monitoring only). Consider upgrading to 'quarantine' or 'reject'."
          );
        }
      } else {
        result.dmarc.issues.push("No policy (p=) tag found in DMARC record.");
        result.dmarc.valid = false;
      }

      // Check for rua (aggregate reports)
      if (!dmarcRecord.includes("rua=")) {
        result.dmarc.issues.push(
          "No rua= tag found. Add an aggregate report URI to receive DMARC reports."
        );
      }
    } else {
      result.dmarc.issues.push(
        "No DMARC record found. Email authentication cannot be enforced."
      );
    }
  } catch {
    result.dmarc.issues.push("No DMARC record found at _dmarc." + domain);
  }

  // Check DKIM (common selectors)
  const commonSelectors = ["selector1", "selector2", "google", "default", "k1"];
  for (const selector of commonSelectors) {
    try {
      const dkimRecords = await resolveTxt(`${selector}._domainkey.${domain}`);
      const dkimRecord = dkimRecords.map((r) => r.join("")).find((r) => r.includes("v=DKIM1"));
      if (dkimRecord) {
        result.dkim.found = true;
        result.dkim.record = dkimRecord;
        result.dkim.selector = selector;
        break;
      }
    } catch {
      // Selector not found, try next
    }
  }

  // Check MX records
  try {
    const resolveMx = promisify(dns.resolveMx);
    const mxRecords = await resolveMx(domain);
    if (mxRecords.length > 0) {
      result.mx.found = true;
      result.mx.records = mxRecords
        .sort((a, b) => a.priority - b.priority)
        .map((r) => `${r.priority} ${r.exchange}`);
    }
  } catch {
    // No MX records
  }

  return result;
}
