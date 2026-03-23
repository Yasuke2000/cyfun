"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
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
  Menu,
  Wrench,
} from "lucide-react";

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

export function MobileNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className="sticky top-0 z-40 flex items-center gap-x-6 bg-card px-4 py-4 shadow-sm sm:px-6 lg:hidden border-b">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          render={<Button variant="ghost" size="icon" className="-m-2.5" />}
        >
          <Menu className="h-6 w-6" />
        </SheetTrigger>
        <SheetContent side="left" className="w-64 p-0">
          <div className="flex h-full flex-col gap-y-5 overflow-y-auto bg-card px-6 pb-4 pt-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-lg font-bold">CyFun</h1>
                <p className="text-[10px] text-muted-foreground">
                  Compliance Tracker
                </p>
              </div>
            </div>

            <div className="rounded-lg bg-primary/5 border border-primary/10 px-3 py-2">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary" />
                <span className="text-xs font-medium">CyFun Basic Level</span>
              </div>
            </div>

            <nav className="flex flex-1 flex-col">
              <ul className="flex flex-col gap-y-1">
                {navigation.map((item) => {
                  const isActive =
                    pathname === item.href ||
                    (item.href !== "/dashboard" &&
                      pathname.startsWith(item.href));
                  return (
                    <li key={item.name}>
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className={cn(
                          "flex gap-x-3 rounded-md px-3 py-2 text-sm font-medium",
                          isActive
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground hover:bg-accent"
                        )}
                      >
                        <item.icon className="h-5 w-5" />
                        {item.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>
        </SheetContent>
      </Sheet>

      <div className="flex-1 flex items-center gap-2">
        <ShieldCheck className="h-6 w-6 text-primary" />
        <span className="text-sm font-semibold">CyFun Tracker</span>
      </div>
    </div>
  );
}
