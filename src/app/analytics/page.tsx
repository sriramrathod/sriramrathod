import type { Metadata } from "next";
import Link from "next/link";
import {
  CalendarOffIcon,
  HourglassIcon,
  IndianRupeeIcon,
  TrendingDownIcon,
  TrendingUpIcon,
  Trash2Icon,
  WalletIcon,
  WrenchIcon,
} from "lucide-react";

import { STATUSES, optionBadge, optionLabel } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { daysAgo, formatCurrency, relativeDays } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/dashboard/stat-card";

export const metadata: Metadata = { title: "Analytics" };

type Row = {
  id: string;
  name: string;
  categoryName: string;
  right: string;
  badge?: { label: string; className: string };
};

function ItemList({ title, description, icon: Icon, rows, empty }: {
  title: string;
  description: string;
  icon: React.ElementType;
  rows: Row[];
  empty: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Icon className="size-4.5" />
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <p className="text-muted-foreground py-4 text-sm">{empty}</p>
        ) : (
          <ul className="flex flex-col">
            {rows.map((row) => (
              <li key={row.id}>
                <Link
                  href={`/wardrobe/${row.id}`}
                  className="hover:bg-accent -mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-2 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{row.name}</p>
                    <p className="text-muted-foreground text-xs">{row.categoryName}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {row.badge && (
                      <Badge variant="soft" className={row.badge.className}>
                        {row.badge.label}
                      </Badge>
                    )}
                    <span className="text-muted-foreground text-xs font-medium tabular-nums">{row.right}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

export default async function AnalyticsPage() {
  const items = await prisma.clothingItem.findMany({ include: { category: true } });
  const active = items.filter((i) => !i.isArchived);

  const totalSpent = items.reduce((s, i) => s + (i.purchasePrice ?? 0), 0);

  // Average lifespan: mean age (purchase → today) of everything you own
  const withDates = items.filter((i) => i.purchaseDate);
  const avgAgeDays =
    withDates.length > 0
      ? withDates.reduce((s, i) => s + (daysAgo(i.purchaseDate) ?? 0), 0) / withDates.length
      : 0;
  const avgLifespan =
    avgAgeDays >= 365
      ? `${(avgAgeDays / 365).toFixed(1)} yrs`
      : `${Math.round(avgAgeDays / 30)} mo`;

  // Average cost per wear across priced, worn items
  const costPerWearItems = active.filter((i) => i.purchasePrice && i.wearCount > 0);
  const avgCostPerWear =
    costPerWearItems.length > 0
      ? costPerWearItems.reduce((s, i) => s + i.purchasePrice! / i.wearCount, 0) / costPerWearItems.length
      : 0;

  const byWear = [...active].sort((a, b) => b.wearCount - a.wearCount);
  const mostWorn = byWear.slice(0, 6);
  const leastWorn = [...byWear].reverse().slice(0, 6);

  const notWorn90 = active
    .filter((i) => {
      const d = daysAgo(i.lastWornAt);
      return d !== null && d > 90;
    })
    .sort((a, b) => (daysAgo(b.lastWornAt) ?? 0) - (daysAgo(a.lastWornAt) ?? 0));

  const toDiscard = active.filter((i) => ["DISCARD", "DONATE"].includes(i.status));
  const toRepair = active.filter((i) => i.status === "NEEDS_REPAIR");

  const statusBadge = (status: string) => ({
    label: optionLabel(STATUSES, status),
    className: optionBadge(STATUSES, status),
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground text-sm">What your wardrobe is really telling you.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total money spent" value={formatCurrency(totalSpent)} icon={WalletIcon} tone="info" />
        <StatCard label="Average item age" value={avgLifespan} icon={HourglassIcon} />
        <StatCard label="Avg cost per wear" value={formatCurrency(Math.round(avgCostPerWear))} icon={IndianRupeeIcon} tone="success" />
        <StatCard label="Not worn in 90 days" value={notWorn90.length} icon={CalendarOffIcon} tone="warning" />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <ItemList
          title="Most worn"
          description="Your workhorses — money well spent"
          icon={TrendingUpIcon}
          empty="No wear data yet."
          rows={mostWorn.map((i) => ({
            id: i.id,
            name: i.name,
            categoryName: i.category.name,
            right: `${i.wearCount}× worn`,
          }))}
        />
        <ItemList
          title="Least worn"
          description="Barely touched — wear them or let them go"
          icon={TrendingDownIcon}
          empty="No wear data yet."
          rows={leastWorn.map((i) => ({
            id: i.id,
            name: i.name,
            categoryName: i.category.name,
            right: `${i.wearCount}× worn`,
          }))}
        />
        <ItemList
          title="Not worn in 90+ days"
          description="Out of sight, out of rotation"
          icon={CalendarOffIcon}
          empty="Everything has been worn recently. Nice."
          rows={notWorn90.map((i) => ({
            id: i.id,
            name: i.name,
            categoryName: i.category.name,
            right: `worn ${relativeDays(i.lastWornAt)}`,
          }))}
        />
        <ItemList
          title="Needs repair"
          description="Fix these before they get worse"
          icon={WrenchIcon}
          empty="Nothing needs repair."
          rows={toRepair.map((i) => ({
            id: i.id,
            name: i.name,
            categoryName: i.category.name,
            right: formatCurrency(i.purchasePrice),
            badge: statusBadge(i.status),
          }))}
        />
        <ItemList
          title="Discard or donate"
          description="Items you've flagged to let go"
          icon={Trash2Icon}
          empty="Nothing flagged for discard or donation."
          rows={toDiscard.map((i) => ({
            id: i.id,
            name: i.name,
            categoryName: i.category.name,
            right: formatCurrency(i.purchasePrice),
            badge: statusBadge(i.status),
          }))}
        />
      </div>
    </div>
  );
}
