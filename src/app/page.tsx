import Link from "next/link";
import {
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  Zap,
  Globe,
  FileText,
  BarChart3,
  Lock,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30">
      {/* Hero */}
      <div className="container mx-auto px-4 py-20 text-center">
        <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 mb-6">
          <ShieldCheck className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium text-primary">
            NIS2 Compliance for Belgian SMEs
          </span>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight max-w-4xl mx-auto">
          CyberFundamentals{" "}
          <span className="text-primary">Compliance Tracker</span>
        </h1>

        <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Auto-check your Microsoft 365 tenant against Belgium&apos;s 34
          CyFun Basic-level controls. Get instant visibility into your NIS2
          readiness with automated scanning, guided attestations, and
          actionable remediation guidance.
        </p>

        <div className="mt-10 flex items-center justify-center gap-4">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Open Dashboard
            <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href="#features"
            className="inline-flex items-center gap-2 rounded-lg border border-border px-6 py-3 text-sm font-medium hover:bg-accent transition-colors"
          >
            Learn More
          </a>
        </div>

        {/* Stats */}
        <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-3xl mx-auto">
          <div>
            <p className="text-3xl font-bold">34</p>
            <p className="text-sm text-muted-foreground">Controls</p>
          </div>
          <div>
            <p className="text-3xl font-bold">13</p>
            <p className="text-sm text-muted-foreground">Key Measures</p>
          </div>
          <div>
            <p className="text-3xl font-bold">8</p>
            <p className="text-sm text-muted-foreground">Fully Automated</p>
          </div>
          <div>
            <p className="text-3xl font-bold">62%</p>
            <p className="text-sm text-muted-foreground">Key Measures Auto</p>
          </div>
        </div>
      </div>

      {/* Features */}
      <div id="features" className="container mx-auto px-4 py-20">
        <h2 className="text-2xl font-bold text-center mb-12">
          Everything you need for CyFun compliance
        </h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          <FeatureCard
            icon={<Zap className="h-5 w-5" />}
            title="Automated M365 Scanning"
            description="Automatically verify MFA enforcement, admin separation, patch status, logging, and anti-malware through Microsoft Graph API."
          />
          <FeatureCard
            icon={<CheckCircle2 className="h-5 w-5" />}
            title="Guided Attestations"
            description="Step-by-step attestation workflow for manual controls with evidence upload and dual maturity scoring."
          />
          <FeatureCard
            icon={<BarChart3 className="h-5 w-5" />}
            title="Executive Dashboard"
            description="4-level dashboard with donut charts, NIST CSF function scores, trend tracking, and gap analysis."
          />
          <FeatureCard
            icon={<Globe className="h-5 w-5" />}
            title="External Security Scans"
            description="Free DNS security checks (SPF, DKIM, DMARC), SSL Labs grading, and Mozilla Observatory scoring."
          />
          <FeatureCard
            icon={<FileText className="h-5 w-5" />}
            title="Compliance Reports"
            description="Export CSV reports, print-ready PDF summaries, and Statement of Applicability documents for CCB submission."
          />
          <FeatureCard
            icon={<Lock className="h-5 w-5" />}
            title="CyFun Framework v2023"
            description="All 34 Basic-level controls mapped to NIST CSF v1.1, with key measures highlighted and remediation guidance."
          />
        </div>
      </div>

      {/* CTA */}
      <div className="container mx-auto px-4 py-20 text-center">
        <div className="max-w-2xl mx-auto rounded-2xl bg-card border p-10">
          <h2 className="text-2xl font-bold">
            Ready to assess your compliance?
          </h2>
          <p className="text-muted-foreground mt-2">
            Start with demo data, then connect your M365 tenant for real
            automated scanning.
          </p>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors mt-6"
          >
            Launch Dashboard
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" />
            <span className="text-sm font-semibold">CyFun Tracker</span>
          </div>
          <p className="text-xs text-muted-foreground">
            CyberFundamentals framework by CCB / SafeOnWeb Belgium &middot;
            NIST CSF v1.1 mapping &middot; NIS2 compliance tool
          </p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border bg-card p-6 hover:shadow-md transition-shadow">
      <div className="rounded-lg bg-primary/10 p-2.5 w-fit mb-4 text-primary">
        {icon}
      </div>
      <h3 className="font-semibold mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">
        {description}
      </p>
    </div>
  );
}
