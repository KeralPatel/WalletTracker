"use client";

import { AppShell } from "@/components/layout/AppShell";
import { BarChart3 } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";

export default function AnalyticsPage() {
  return (
    <AppShell>
      <EmptyState
        icon={BarChart3}
        title="Analytics coming soon"
        description="Portfolio performance, gas spend analysis, and on-chain activity breakdown."
        className="mt-12"
      />
    </AppShell>
  );
}
