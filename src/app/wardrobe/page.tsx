import type { Metadata } from "next";
import Link from "next/link";
import { PlusIcon } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { getStatusOptions } from "@/lib/status-options";
import { toItemView } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { WardrobeBrowser } from "@/components/wardrobe/wardrobe-browser";

export const metadata: Metadata = { title: "Wardrobe" };

export default async function WardrobePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  const [items, categories, statusOptions] = await Promise.all([
    prisma.clothingItem.findMany({
      include: { category: true, images: { take: 1, orderBy: { createdAt: "asc" } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
    getStatusOptions(),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Wardrobe</h1>
          <p className="text-muted-foreground text-sm">
            Every piece you own, in one place.
          </p>
        </div>
        <Button asChild>
          <Link href="/wardrobe/new">
            <PlusIcon className="size-4" />
            Add Item
          </Link>
        </Button>
      </div>

      <WardrobeBrowser
        items={items.map(toItemView)}
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        statusOptions={statusOptions}
        initialQuery={q ?? ""}
      />
    </div>
  );
}
