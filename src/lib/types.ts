import type { Category, ClothingItem, ItemImage } from "@prisma/client";

export type ItemWithRelations = ClothingItem & {
  category: Category;
  images: ItemImage[];
};

/** Serializable shape passed from server to client components. */
export type ItemView = {
  id: string;
  name: string;
  categoryId: string;
  categoryName: string;
  brand: string | null;
  color: string | null;
  size: string | null;
  fabric: string | null;
  purchaseDate: string | null;
  purchasePrice: number | null;
  store: string | null;
  notes: string | null;
  status: string;
  fit: string;
  laundryStatus: string;
  storage: string;
  wearCount: number;
  lastWornAt: string | null;
  lastWashedAt: string | null;
  washCount: number;
  damages: string[];
  isFavorite: boolean;
  isArchived: boolean;
  createdAt: string;
  imageUrl: string | null;
};

export function toItemView(item: ItemWithRelations): ItemView {
  return {
    id: item.id,
    name: item.name,
    categoryId: item.categoryId,
    categoryName: item.category.name,
    brand: item.brand,
    color: item.color,
    size: item.size,
    fabric: item.fabric,
    purchaseDate: item.purchaseDate?.toISOString() ?? null,
    purchasePrice: item.purchasePrice,
    store: item.store,
    notes: item.notes,
    status: item.status,
    fit: item.fit,
    laundryStatus: item.laundryStatus,
    storage: item.storage,
    wearCount: item.wearCount,
    lastWornAt: item.lastWornAt?.toISOString() ?? null,
    lastWashedAt: item.lastWashedAt?.toISOString() ?? null,
    washCount: item.washCount,
    damages: safeDamages(item.damages),
    isFavorite: item.isFavorite,
    isArchived: item.isArchived,
    createdAt: item.createdAt.toISOString(),
    imageUrl: item.images[0]?.url ?? null,
  };
}

function safeDamages(json: string): string[] {
  try {
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed.filter((d) => typeof d === "string") : [];
  } catch {
    return [];
  }
}
