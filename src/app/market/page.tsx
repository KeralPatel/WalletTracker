"use client";

import { AppShell } from "@/components/layout/AppShell";
import { Globe } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";

export default function MarketPage() {
  return (
    <AppShell>
      <EmptyState
        icon={Globe}
        title="Market overview coming soon"
        description="Live market prices, gainers/losers, and trending tokens across chains."
        className="mt-12"
      />
    </AppShell>
  );
}
