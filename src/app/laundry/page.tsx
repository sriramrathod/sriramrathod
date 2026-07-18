import type { Metadata } from "next";
import Link from "next/link";
import { HistoryIcon } from "lucide-react";

import { LAUNDRY_ACTIONS } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { toItemView } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LaundryBoard } from "@/components/laundry/laundry-board";

export const metadata: Metadata = { title: "Laundry" };

export default async function LaundryPage() {
  const [pipelineItems, history] = await Promise.all([
    prisma.clothingItem.findMany({
      where: {
        isArchived: false,
        laundryStatus: { in: ["DIRTY", "IN_BASKET", "WASHING", "DRYING"] },
      },
      include: { category: true, images: { take: 1 } },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.laundryLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 25,
      include: { item: { select: { id: true, name: true } } },
    }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Laundry</h1>
        <p className="text-muted-foreground text-sm">
          Move clothes through the wash cycle — dirty, basket, washing, drying, and back home.
        </p>
      </div>

      <LaundryBoard items={pipelineItems.map(toItemView)} />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HistoryIcon className="size-4.5" />
            Laundry history
          </CardTitle>
          <CardDescription>The last 25 laundry events</CardDescription>
        </CardHeader>
        <CardContent>
          {history.length === 0 ? (
            <p className="text-muted-foreground py-4 text-sm">No laundry events recorded yet.</p>
          ) : (
            <ul className="flex flex-col">
              {history.map((log) => (
                <li
                  key={log.id}
                  className="flex items-center justify-between gap-3 border-b py-2.5 text-sm last:border-b-0"
                >
                  <span className="min-w-0">
                    <Link href={`/wardrobe/${log.item.id}`} className="font-medium hover:underline">
                      {log.item.name}
                    </Link>
                    <span className="text-muted-foreground"> — {LAUNDRY_ACTIONS[log.action] ?? log.action}</span>
                  </span>
                  <span className="text-muted-foreground shrink-0 text-xs">{formatDate(log.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
