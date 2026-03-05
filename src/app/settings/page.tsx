"use client";

import { AppShell } from "@/components/layout/AppShell";
import { ChainSwitcher } from "@/components/wallet/ChainSwitcher";
import { WalletCard } from "@/components/wallet/WalletCard";

export default function SettingsPage() {
  return (
    <AppShell>
      <div className="max-w-lg space-y-5">
        <div>
          <h2 className="text-lg font-semibold text-text-primary">Settings</h2>
          <p className="text-sm text-text-secondary">
            Manage your wallet connection and network preferences.
          </p>
        </div>
        <WalletCard />
        <ChainSwitcher />

        {/* Currency preference */}
        <div className="card">
          <h3 className="mb-4 font-semibold text-text-primary">Display</h3>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-text-primary">Currency</p>
              <p className="text-xs text-text-secondary">
                Used for portfolio value display
              </p>
            </div>
            <span className="rounded-lg border border-border bg-background-tertiary px-3 py-1.5 text-sm font-medium text-text-primary">
              USD
            </span>
          </div>
        </div>

        {/* Version */}
        <p className="text-center text-xs text-text-muted">
          Knightsbridge Wallet Tracker v1.0.0
        </p>
      </div>
    </AppShell>
  );
}
