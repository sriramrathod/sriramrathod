import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { getStatusOptions } from "@/lib/status-options";
import { toItemView } from "@/lib/types";
import { ItemForm } from "@/components/wardrobe/item-form";

export const metadata: Metadata = { title: "Edit item" };

export default async function EditItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [item, categories, statusOptions] = await Promise.all([
    prisma.clothingItem.findUnique({
      where: { id },
      include: { category: true, images: { orderBy: { createdAt: "asc" } } },
    }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
    getStatusOptions(),
  ]);
  if (!item) notFound();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href={`/wardrobe/${item.id}`}
          className="text-muted-foreground hover:text-foreground flex w-fit items-center gap-1.5 text-sm transition-colors"
        >
          <ArrowLeftIcon className="size-4" />
          Back to item
        </Link>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">Edit “{item.name}”</h1>
      </div>
      <ItemForm
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        statusOptions={statusOptions}
        item={toItemView(item)}
        existingImages={item.images.map((i) => ({ id: i.id, url: i.url }))}
      />
    </div>
  );
}
