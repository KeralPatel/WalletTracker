"use client";

import { AppShell } from "@/components/layout/AppShell";
import { HelpCircle, Github, Twitter, MessageCircle } from "lucide-react";

const LINKS = [
  {
    icon: Github,
    label: "GitHub",
    description: "Report issues or contribute",
    href: "https://github.com",
  },
  {
    icon: Twitter,
    label: "Twitter / X",
    description: "Follow for updates",
    href: "https://x.com",
  },
  {
    icon: MessageCircle,
    label: "Discord",
    description: "Join the community",
    href: "https://discord.com",
  },
];

export default function SupportPage() {
  return (
    <AppShell>
      <div className="max-w-lg space-y-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-green/10">
            <HelpCircle className="h-5 w-5 text-brand-green" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-text-primary">Support</h2>
            <p className="text-sm text-text-secondary">
              Get help or report issues
            </p>
          </div>
        </div>

        <div className="card space-y-1">
          {LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 rounded-lg p-3 transition-colors hover:bg-background-tertiary"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background-tertiary">
                <link.icon className="h-4 w-4 text-text-secondary" />
              </div>
              <div>
                <p className="text-sm font-medium text-text-primary">
                  {link.label}
                </p>
                <p className="text-xs text-text-secondary">{link.description}</p>
              </div>
            </a>
          ))}
        </div>

        <div className="card">
          <h3 className="mb-3 font-semibold text-text-primary">FAQ</h3>
          <div className="space-y-4 text-sm text-text-secondary">
            <div>
              <p className="font-medium text-text-primary">
                Which wallets are supported?
              </p>
              <p className="mt-1">
                MetaMask, WalletConnect-compatible wallets (Coinbase Wallet,
                Rainbow, Trust Wallet, and 300+ more).
              </p>
            </div>
            <div>
              <p className="font-medium text-text-primary">
                Which chains are supported?
              </p>
              <p className="mt-1">Ethereum, Polygon, and Base.</p>
            </div>
            <div>
              <p className="font-medium text-text-primary">
                Is my wallet safe?
              </p>
              <p className="mt-1">
                Knightsbridge is read-only — it never requests transaction
                approvals unless you explicitly use the Swap feature.
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
