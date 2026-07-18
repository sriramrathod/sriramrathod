import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon, ShirtIcon } from "lucide-react";

import {
  DAMAGES,
  FITS,
  LAUNDRY_ACTIONS,
  LAUNDRY_STATUSES,
  STATUSES,
  STORAGES,
  optionBadge,
  optionLabel,
} from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { toItemView } from "@/lib/types";
import { formatCurrency, formatDate, parseDamages, relativeDays } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ItemActions } from "@/components/wardrobe/item-actions";

export const metadata: Metadata = { title: "Item details" };

export default async function ItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = await prisma.clothingItem.findUnique({
    where: { id },
    include: {
      category: true,
      images: { orderBy: { createdAt: "asc" } },
      laundryLogs: { orderBy: { createdAt: "desc" }, take: 10 },
    },
  });
  if (!item) notFound();

  const damages = parseDamages(item.damages);
  const view = toItemView(item);

  const facts: { label: string; value: string }[] = [
    { label: "Category", value: item.category.name },
    { label: "Brand", value: item.brand ?? "—" },
    { label: "Color", value: item.color ?? "—" },
    { label: "Size", value: item.size ?? "—" },
    { label: "Fabric", value: item.fabric ?? "—" },
    { label: "Fit", value: optionLabel(FITS, item.fit) },
    { label: "Storage", value: optionLabel(STORAGES, item.storage) },
    { label: "Store", value: item.store ?? "—" },
    { label: "Purchased", value: formatDate(item.purchaseDate) },
    { label: "Price", value: formatCurrency(item.purchasePrice) },
  ];

  const stats: { label: string; value: string }[] = [
    { label: "Times worn", value: String(item.wearCount) },
    { label: "Last worn", value: relativeDays(item.lastWornAt) },
    { label: "Washes", value: String(item.washCount) },
    { label: "Last washed", value: relativeDays(item.lastWashedAt) },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <Link
          href="/wardrobe"
          className="text-muted-foreground hover:text-foreground flex w-fit items-center gap-1.5 text-sm transition-colors"
        >
          <ArrowLeftIcon className="size-4" />
          Back to wardrobe
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{item.name}</h1>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Badge variant="soft" className={optionBadge(STATUSES, item.status)}>
                {optionLabel(STATUSES, item.status)}
              </Badge>
              <Badge variant="soft" className={optionBadge(LAUNDRY_STATUSES, item.laundryStatus)}>
                {optionLabel(LAUNDRY_STATUSES, item.laundryStatus)}
              </Badge>
              {item.isArchived && <Badge variant="secondary">Archived</Badge>}
              {damages.map((d) => (
                <Badge key={d} variant="soft" className={optionBadge(DAMAGES, d)}>
                  {optionLabel(DAMAGES, d)}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        <ItemActions item={view} />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardContent>
            {item.images.length > 0 ? (
              <div className="flex flex-col gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.images[0].url}
                  alt={item.name}
                  className="aspect-square w-full rounded-xl border object-cover"
                />
                {item.images.length > 1 && (
                  <div className="grid grid-cols-4 gap-2">
                    {item.images.slice(1).map((img) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={img.id}
                        src={img.url}
                        alt=""
                        className="aspect-square w-full rounded-lg border object-cover"
                      />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-muted text-muted-foreground/40 flex aspect-square w-full items-center justify-center rounded-xl">
                <ShirtIcon className="size-16" strokeWidth={1} />
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex flex-col gap-5 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Wear &amp; care</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label} className="bg-muted/50 rounded-xl p-3.5">
                  <p className="text-lg font-semibold tracking-tight">{s.value}</p>
                  <p className="text-muted-foreground text-xs">{s.label}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
                {facts.map((f) => (
                  <div key={f.label}>
                    <dt className="text-muted-foreground text-xs">{f.label}</dt>
                    <dd className="text-sm font-medium">{f.value}</dd>
                  </div>
                ))}
              </dl>
              {item.notes && (
                <>
                  <Separator className="my-4" />
                  <p className="text-muted-foreground text-xs">Notes</p>
                  <p className="mt-1 text-sm whitespace-pre-wrap">{item.notes}</p>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Laundry history</CardTitle>
            </CardHeader>
            <CardContent>
              {item.laundryLogs.length === 0 ? (
                <p className="text-muted-foreground text-sm">No laundry activity yet.</p>
              ) : (
                <ul className="flex flex-col gap-2.5">
                  {item.laundryLogs.map((log) => (
                    <li key={log.id} className="flex items-center justify-between text-sm">
                      <span>{LAUNDRY_ACTIONS[log.action] ?? log.action}</span>
                      <span className="text-muted-foreground text-xs">{formatDate(log.createdAt)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
