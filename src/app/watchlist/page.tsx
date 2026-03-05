"use client";

import { AppShell } from "@/components/layout/AppShell";
import { Eye } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";

export default function WatchlistPage() {
  return (
    <AppShell>
      <EmptyState
        icon={Eye}
        title="Watchlist coming soon"
        description="Track wallets and tokens you care about — without needing to connect them."
        className="mt-12"
      />
    </AppShell>
  );
}
