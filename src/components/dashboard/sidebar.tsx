"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Shield,
  ListChecks,
  TrendingUp,
  ClipboardCheck,
  FileText,
  Globe,
  Settings,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { ThemeToggle } from "./theme-toggle";

const navigation = [
  { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { name: "Controls", href: "/dashboard/controls", icon: ListChecks },
  { name: "Attestations", href: "/dashboard/attestations", icon: ClipboardCheck },
  { name: "Trends", href: "/dashboard/trends", icon: TrendingUp },
  { name: "External Scans", href: "/dashboard/external", icon: Globe },
  { name: "Remediations", href: "/dashboard/remediations", icon: Wrench },
  { name: "Reports", href: "/dashboard/reports", icon: FileText },
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
];

export function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:fixed lg:inset-y-0 lg:z-40 lg:flex lg:w-64 lg:flex-col">
      <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r border-border bg-card px-6 pb-4">
        {/* Logo */}
        <div className="flex h-16 shrink-0 items-center gap-2">
          <ShieldCheck className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-lg font-bold tracking-tight">CyFun</h1>
            <p className="text-[10px] leading-none text-muted-foreground">
              Compliance Tracker
            </p>
          </div>
        </div>

        {/* NIS2 Badge */}
        <div className="rounded-lg bg-primary/5 border border-primary/10 px-3 py-2">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" />
            <span className="text-xs font-medium">CyFun Basic Level</span>
          </div>
          <p className="mt-1 text-[10px] text-muted-foreground">
            NIS2 Compliance &middot; 34 Controls
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex flex-1 flex-col">
          <ul className="flex flex-1 flex-col gap-y-1">
            {navigation.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/dashboard" &&
                  pathname.startsWith(item.href));
              return (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className={cn(
                      "group flex gap-x-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                    )}
                  >
                    <item.icon className="h-5 w-5 shrink-0" />
                    {item.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        <div className="border-t border-border pt-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[10px] text-muted-foreground">
              CyberFundamentals v2023-03-01
            </p>
            <ThemeToggle />
          </div>
          <p className="text-[10px] text-muted-foreground">
            CCB / SafeOnWeb Belgium
          </p>
        </div>
      </div>
    </aside>
  );
}
