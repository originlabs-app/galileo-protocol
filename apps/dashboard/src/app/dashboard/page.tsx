"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Activity } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { api, ApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface StatsResponse {
  success: true;
  data: {
    byStatus: Record<string, number>;
    verificationCount: number;
    recentEvents: Array<{
      id: string;
      type: string;
      createdAt: string;
      product: {
        name: string;
        gtin: string;
      };
    }>;
    trends?: {
      productsCreated: number[];
      verifications: number[];
    };
  };
}

function Sparkline({ data }: { data: number[] }) {
  if (data.length < 2 || data.every((v) => v === 0)) return null;

  const max = Math.max(...data, 1);
  const W = 64;
  const H = 24;
  const points = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * W;
      const y = H - (v / max) * H;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      className="overflow-visible opacity-70"
      aria-hidden
    >
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

const EVENT_LABELS: Record<string, string> = {
  CREATED: "Product created",
  UPDATED: "Product updated",
  MINTED: "Passport minted",
  TRANSFERRED: "Product transferred",
  VERIFIED: "Verification recorded",
  RECALLED: "Product recalled",
};

function formatRelativeTime(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [byStatus, setByStatus] = useState<Record<string, number>>({});
  const [verificationCount, setVerificationCount] = useState(0);
  const [recentEvents, setRecentEvents] = useState<
    StatsResponse["data"]["recentEvents"]
  >([]);
  const [trends, setTrends] = useState<StatsResponse["data"]["trends"]>();
  const [isLoading, setIsLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    try {
      const res = await api<StatsResponse>("/products/stats");
      setByStatus(res.data.byStatus);
      setVerificationCount(res.data.verificationCount);
      setRecentEvents(res.data.recentEvents);
      setTrends(res.data.trends);
    } catch (err) {
      // Silently fail -- show zeros if stats unavailable
      if (!(err instanceof ApiError)) {
        console.error("Failed to load stats", err);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const displayName = user?.email ?? "there";

  const totalProducts =
    (byStatus.DRAFT ?? 0) +
    (byStatus.ACTIVE ?? 0) +
    (byStatus.TRANSFERRED ?? 0) +
    (byStatus.RECALLED ?? 0) +
    (byStatus.MINTING ?? 0);

  const stats = [
    {
      label: "Total Products",
      value: totalProducts,
      trend: trends?.productsCreated,
    },
    {
      label: "Active Passports",
      value: byStatus.ACTIVE ?? 0,
      trend: undefined,
    },
    {
      label: "Transferred",
      value: byStatus.TRANSFERRED ?? 0,
      trend: undefined,
    },
    {
      label: "Verifications",
      value: verificationCount,
      trend: trends?.verifications,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <section className="ocean-hero overflow-hidden rounded-lg border border-white/10 px-6 py-10 sm:px-10 sm:py-14">
        <p className="inline-flex items-center gap-3 rounded-full border border-white/20 bg-white/5 px-4 py-1.5 text-[0.6875rem] uppercase tracking-[0.22em] text-white/80">
          <span className="size-1.5 rounded-full bg-emerald-400" />
          Galileo Protocol
        </p>
        <h1 className="mt-7 text-5xl font-extralight leading-none tracking-[-0.04em] text-white sm:text-7xl">
          Welcome back,{" "}
          <span className="mt-4 block break-words text-base font-light leading-6 tracking-normal text-white/80 sm:text-lg">
            {displayName}
          </span>
        </h1>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/dashboard/products/new">New product</Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="border-white/30 bg-white/5 text-white dark:border-white/30 dark:bg-white/5"
          >
            <Link href="/dashboard/products">View products</Link>
          </Button>
        </div>
      </section>

      {/* Key figures */}
      <dl className="dashboard-panel grid grid-cols-2 rounded-lg lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="px-6 py-7">
            <dt className="text-sm text-white/60">{stat.label}</dt>
            <dd className="mt-3 flex items-end justify-between gap-2">
              <span className="text-5xl font-extralight tracking-tight text-foreground">
                {isLoading ? "\u2014" : stat.value}
              </span>
              {!isLoading && stat.trend && (
                <span className="text-cyan-200">
                  <Sparkline data={stat.trend} />
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>

      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle className="text-lg font-normal">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          ) : recentEvents.length > 0 ? (
            <ul className="divide-y divide-border">
              {recentEvents.map((event) => (
                <li
                  key={event.id}
                  className="flex items-center justify-between gap-4 py-4"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="size-2 shrink-0 rounded-full bg-cyan-200" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">
                        {EVENT_LABELS[event.type] ?? event.type}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {event.product.name} ({event.product.gtin})
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {formatRelativeTime(event.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Activity className="mb-3 size-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                No recent activity
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
