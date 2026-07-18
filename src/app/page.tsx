import Link from "next/link";
import {
  ArchiveIcon,
  IndianRupeeIcon,
  ShirtIcon,
  ShoppingBasketIcon,
  SparklesIcon,
  Trash2Icon,
  WashingMachineIcon,
  WrenchIcon,
} from "lucide-react";

import { CHART_COLORS, STATUSES, optionHex } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { formatCurrency, relativeDays } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  CategoryBarChart,
  DonutChart,
  MonthlyPurchasesChart,
  WearFrequencyChart,
} from "@/components/dashboard/charts";
import { StatCard } from "@/components/dashboard/stat-card";

export default async function DashboardPage() {
  const [items, categories, wearLogs, recentWashLogs] = await Promise.all([
    prisma.clothingItem.findMany({ include: { category: true } }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.wearLog.findMany({
      where: { wornAt: { gte: new Date(Date.now() - 12 * 7 * 24 * 60 * 60 * 1000) } },
      select: { wornAt: true },
    }),
    prisma.laundryLog.findMany({
      where: { action: "WASHED" },
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { item: true },
    }),
  ]);

  const active = items.filter((i) => !i.isArchived);

  // Headline stats
  const clean = active.filter((i) => ["CLEAN", "IRONED"].includes(i.laundryStatus)).length;
  const dirty = active.filter((i) => i.laundryStatus === "DIRTY").length;
  const basket = active.filter((i) => ["IN_BASKET", "WASHING", "DRYING"].includes(i.laundryStatus)).length;
  const needsRepair = active.filter((i) => i.status === "NEEDS_REPAIR").length;
  const toDiscard = active.filter((i) => ["DISCARD", "DONATE"].includes(i.status)).length;
  const totalValue = active.reduce((sum, i) => sum + (i.purchasePrice ?? 0), 0);

  // Chart: items per category
  const byCategory = categories
    .map((c, idx) => ({
      name: c.name,
      count: active.filter((i) => i.categoryId === c.id).length,
      fill: CHART_COLORS[idx % CHART_COLORS.length],
    }))
    .filter((c) => c.count > 0);

  // Chart: condition distribution
  const byCondition = STATUSES.map((s) => ({
    name: s.label,
    value: active.filter((i) => i.status === s.value).length,
    fill: optionHex(STATUSES, s.value),
  })).filter((s) => s.value > 0);

  // Chart: purchases per month (last 12 months)
  const months: { month: string; count: number; spend: number }[] = [];
  const now = new Date();
  for (let m = 11; m >= 0; m--) {
    const d = new Date(now.getFullYear(), now.getMonth() - m, 1);
    const next = new Date(now.getFullYear(), now.getMonth() - m + 1, 1);
    const inMonth = items.filter(
      (i) => i.purchaseDate && i.purchaseDate >= d && i.purchaseDate < next
    );
    months.push({
      month: d.toLocaleDateString("en-IN", { month: "short" }),
      count: inMonth.length,
      spend: inMonth.reduce((s, i) => s + (i.purchasePrice ?? 0), 0),
    });
  }

  // Chart: wear frequency per week (last 12 weeks)
  const WEEK = 7 * 24 * 60 * 60 * 1000;
  const weeks: { label: string; wears: number }[] = [];
  for (let w = 11; w >= 0; w--) {
    const start = Date.now() - (w + 1) * WEEK;
    const end = Date.now() - w * WEEK;
    weeks.push({
      label: w === 0 ? "This wk" : `${w}w ago`,
      wears: wearLogs.filter((l) => l.wornAt.getTime() >= start && l.wornAt.getTime() < end).length,
    });
  }

  const recentlyAdded = [...items]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 8);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground text-sm">Your wardrobe at a glance.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-7">
        <StatCard label="Total items" value={active.length} icon={ShirtIcon} href="/wardrobe" />
        <StatCard label="Clean" value={clean} icon={SparklesIcon} tone="success" href="/wardrobe" />
        <StatCard label="Dirty" value={dirty} icon={WashingMachineIcon} tone="danger" href="/laundry" />
        <StatCard label="In laundry" value={basket} icon={ShoppingBasketIcon} tone="warning" href="/laundry" hint="basket + washing + drying" />
        <StatCard label="Needs repair" value={needsRepair} icon={WrenchIcon} tone="warning" href="/analytics" />
        <StatCard label="To discard" value={toDiscard} icon={Trash2Icon} tone="danger" href="/analytics" hint="incl. donate" />
        <StatCard
          label="Wardrobe value"
          value={formatCurrency(totalValue)}
          icon={IndianRupeeIcon}
          tone="info"
          href="/analytics"
        />
      </div>

      {/* Charts */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Clothing by category</CardTitle>
            <CardDescription>How your wardrobe is distributed</CardDescription>
          </CardHeader>
          <CardContent>
            <CategoryBarChart data={byCategory} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Clothing by condition</CardTitle>
            <CardDescription>Status of your items</CardDescription>
          </CardHeader>
          <CardContent>
            <DonutChart data={byCondition} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Monthly purchases</CardTitle>
            <CardDescription>Spending over the last 12 months</CardDescription>
          </CardHeader>
          <CardContent>
            <MonthlyPurchasesChart data={months} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Wear frequency</CardTitle>
            <CardDescription>Wears logged per week</CardDescription>
          </CardHeader>
          <CardContent>
            <WearFrequencyChart data={weeks} />
          </CardContent>
        </Card>
      </div>

      {/* Recent lists */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recently added</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col">
              {recentlyAdded.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/wardrobe/${item.id}`}
                    className="hover:bg-accent -mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-2 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{item.name}</p>
                      <p className="text-muted-foreground text-xs">
                        {item.category.name} · added {relativeDays(item.createdAt)}
                      </p>
                    </div>
                    <span className="text-muted-foreground shrink-0 text-xs font-medium">
                      {formatCurrency(item.purchasePrice)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recently washed</CardTitle>
          </CardHeader>
          <CardContent>
            {recentWashLogs.length === 0 ? (
              <p className="text-muted-foreground py-4 text-sm">No wash history yet.</p>
            ) : (
              <ul className="flex flex-col">
                {recentWashLogs.map((log) => (
                  <li key={log.id}>
                    <Link
                      href={`/wardrobe/${log.itemId}`}
                      className="hover:bg-accent -mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-2 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{log.item.name}</p>
                        <p className="text-muted-foreground text-xs">washed {relativeDays(log.createdAt)}</p>
                      </div>
                      <ArchiveIcon className="text-muted-foreground/40 size-4 shrink-0" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
