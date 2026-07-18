import type { Metadata } from "next";

import { prisma } from "@/lib/prisma";
import { getStatusOptions } from "@/lib/status-options";
import { ItemForm } from "@/components/wardrobe/item-form";

export const metadata: Metadata = { title: "Add Item" };

export default async function NewItemPage() {
  const [categories, statusOptions] = await Promise.all([
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
    getStatusOptions(),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Add a new item</h1>
        <p className="text-muted-foreground text-sm">
          The more you fill in, the smarter your analytics get.
        </p>
      </div>
      <ItemForm
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        statusOptions={statusOptions}
      />
    </div>
  );
}
