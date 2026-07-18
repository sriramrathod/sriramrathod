import { prisma } from "@/lib/prisma";
import { toCsv } from "@/lib/csv";
import { parseDamages } from "@/lib/utils";

export const dynamic = "force-dynamic";

const HEADERS = [
  "name", "category", "brand", "color", "size", "fabric",
  "purchaseDate", "purchasePrice", "store", "notes",
  "status", "fit", "laundryStatus", "storage",
  "wearCount", "washCount", "lastWornAt", "lastWashedAt",
  "damages", "isFavorite", "isArchived",
];

export async function GET() {
  const items = await prisma.clothingItem.findMany({
    include: { category: true },
    orderBy: { createdAt: "asc" },
  });

  const iso = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : "");

  const rows = items.map((i) => [
    i.name, i.category.name, i.brand, i.color, i.size, i.fabric,
    iso(i.purchaseDate), i.purchasePrice, i.store, i.notes,
    i.status, i.fit, i.laundryStatus, i.storage,
    i.wearCount, i.washCount, iso(i.lastWornAt), iso(i.lastWashedAt),
    parseDamages(i.damages).join(";"), i.isFavorite, i.isArchived,
  ]);

  return new Response(toCsv(HEADERS, rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="wardrobe-export-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
