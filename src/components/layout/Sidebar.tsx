"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Wallet,
  Eye,
  ArrowLeftRight,
  BarChart3,
  Globe,
  Settings,
  HelpCircle,
  Gem,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard, section: "main" },
  { label: "Wallet", href: "/wallet", icon: Wallet, section: "main" },
  { label: "Watchlist", href: "/watchlist", icon: Eye, section: "main" },
  { label: "Transactions", href: "/transactions", icon: ArrowLeftRight, section: "main" },
  { label: "NFTs", href: "/nfts", icon: Gem, section: "insight" },
  { label: "Market", href: "/market", icon: Globe, section: "insight" },
  { label: "Analytics", href: "/analytics", icon: BarChart3, section: "insight" },
  { label: "Support", href: "/support", icon: HelpCircle, section: "tools" },
  { label: "Settings", href: "/settings", icon: Settings, section: "tools" },
];

const SECTIONS: { key: string; label: string }[] = [
  { key: "main", label: "MAIN" },
  { key: "insight", label: "INSIGHT" },
  { key: "tools", label: "TOOLS" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-56 flex-col border-r border-border bg-background-secondary px-3 py-5">
      {/* Logo */}
      <div className="mb-8 flex items-center gap-2.5 px-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-green/20">
          <span className="text-sm font-bold text-brand-green">K</span>
        </div>
        <span className="text-sm font-semibold text-text-primary">
          Knightsbridge
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex flex-1 flex-col gap-6 overflow-y-auto">
        {SECTIONS.map((section) => {
          const items = NAV_ITEMS.filter((i) => i.section === section.key);
          return (
            <div key={section.key}>
              <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                {section.label}
              </p>
              <div className="flex flex-col gap-0.5">
                {items.map((item) => {
                  const active =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "nav-link",
                        active && "active"
                      )}
                    >
                      <item.icon className="h-4 w-4 shrink-0" />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="mt-4 rounded-lg border border-border/50 bg-background-tertiary p-3">
        <p className="text-[10px] text-text-muted">
          Powered by Alchemy + 1inch
        </p>
        <p className="mt-0.5 text-[10px] text-text-muted">
          © 2025 Knightsbridge
        </p>
      </div>
    </aside>
  );
}
