"use server";

import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { parseCsv } from "@/lib/csv";

function revalidateAll() {
  revalidatePath("/", "layout");
}

/** Extracts and normalises clothing-item fields from a form submission. */
function itemDataFromForm(formData: FormData) {
  const str = (key: string) => {
    const v = formData.get(key);
    return typeof v === "string" && v.trim() !== "" ? v.trim() : null;
  };
  const num = (key: string) => {
    const v = str(key);
    if (v == null) return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };
  const date = (key: string) => {
    const v = str(key);
    if (!v) return null;
    const d = new Date(v);
    return Number.isNaN(d.getTime()) ? null : d;
  };

  return {
    name: str("name") ?? "Unnamed item",
    categoryId: str("categoryId")!,
    brand: str("brand"),
    color: str("color"),
    size: str("size"),
    fabric: str("fabric"),
    purchaseDate: date("purchaseDate"),
    purchasePrice: num("purchasePrice"),
    store: str("store"),
    notes: str("notes"),
    status: str("status") ?? "GOOD",
    fit: str("fit") ?? "PERFECT",
    laundryStatus: str("laundryStatus") ?? "CLEAN",
    storage: str("storage") ?? "HOSTEL_CUPBOARD",
    damages: JSON.stringify(formData.getAll("damages").filter((d) => typeof d === "string")),
    isFavorite: formData.get("isFavorite") === "on",
  };
}

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

async function saveImages(itemId: string, formData: FormData) {
  const files = formData.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length === 0) return;

  await mkdir(UPLOAD_DIR, { recursive: true });
  for (const file of files) {
    const ext = path.extname(file.name) || ".jpg";
    const filename = `${itemId}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
    await writeFile(path.join(UPLOAD_DIR, filename), Buffer.from(await file.arrayBuffer()));
    await prisma.itemImage.create({ data: { itemId, url: `/uploads/${filename}` } });
  }
}

export async function createItem(formData: FormData) {
  const data = itemDataFromForm(formData);
  const item = await prisma.clothingItem.create({ data });
  await saveImages(item.id, formData);
  revalidateAll();
  redirect(`/wardrobe/${item.id}`);
}

export async function updateItem(id: string, formData: FormData) {
  const data = itemDataFromForm(formData);
  await prisma.clothingItem.update({ where: { id }, data });
  await saveImages(id, formData);
  revalidateAll();
  redirect(`/wardrobe/${id}`);
}

export async function deleteItem(id: string) {
  await deleteItemImagesFromDisk(id);
  await prisma.clothingItem.delete({ where: { id } });
  revalidateAll();
  redirect("/wardrobe");
}

async function deleteItemImagesFromDisk(itemId: string) {
  const images = await prisma.itemImage.findMany({ where: { itemId } });
  for (const img of images) {
    if (img.url.startsWith("/uploads/")) {
      await unlink(path.join(process.cwd(), "public", img.url)).catch(() => {});
    }
  }
}

export async function deleteImage(imageId: string) {
  const img = await prisma.itemImage.delete({ where: { id: imageId } });
  if (img.url.startsWith("/uploads/")) {
    await unlink(path.join(process.cwd(), "public", img.url)).catch(() => {});
  }
  revalidateAll();
}

export async function duplicateItem(id: string) {
  const item = await prisma.clothingItem.findUniqueOrThrow({ where: { id } });
  const copy = await prisma.clothingItem.create({
    data: {
      name: `${item.name} (copy)`,
      categoryId: item.categoryId,
      brand: item.brand,
      color: item.color,
      size: item.size,
      fabric: item.fabric,
      purchaseDate: item.purchaseDate,
      purchasePrice: item.purchasePrice,
      store: item.store,
      notes: item.notes,
      status: item.status,
      fit: item.fit,
      storage: item.storage,
      damages: item.damages,
    },
  });
  revalidateAll();
  redirect(`/wardrobe/${copy.id}`);
}

export async function toggleFavorite(id: string) {
  const item = await prisma.clothingItem.findUniqueOrThrow({ where: { id }, select: { isFavorite: true } });
  await prisma.clothingItem.update({ where: { id }, data: { isFavorite: !item.isFavorite } });
  revalidateAll();
}

export async function toggleArchive(id: string) {
  const item = await prisma.clothingItem.findUniqueOrThrow({ where: { id }, select: { isArchived: true } });
  await prisma.clothingItem.update({ where: { id }, data: { isArchived: !item.isArchived } });
  revalidateAll();
}

/** Records a wear: bumps count, sets last worn, logs for analytics. */
export async function markWorn(id: string) {
  await prisma.$transaction([
    prisma.clothingItem.update({
      where: { id },
      data: { wearCount: { increment: 1 }, lastWornAt: new Date() },
    }),
    prisma.wearLog.create({ data: { itemId: id } }),
  ]);
  revalidateAll();
}

export async function bulkUpdateItems(
  ids: string[],
  patch: { status?: string; laundryStatus?: string; storage?: string; categoryId?: string; isArchived?: boolean }
) {
  if (ids.length === 0) return;
  const data: Record<string, unknown> = {};
  if (patch.status) data.status = patch.status;
  if (patch.laundryStatus) data.laundryStatus = patch.laundryStatus;
  if (patch.storage) data.storage = patch.storage;
  if (patch.categoryId) data.categoryId = patch.categoryId;
  if (patch.isArchived !== undefined) data.isArchived = patch.isArchived;
  await prisma.clothingItem.updateMany({ where: { id: { in: ids } }, data });
  revalidateAll();
}

export async function bulkDeleteItems(ids: string[]) {
  if (ids.length === 0) return;
  for (const id of ids) await deleteItemImagesFromDisk(id);
  await prisma.clothingItem.deleteMany({ where: { id: { in: ids } } });
  revalidateAll();
}

/**
 * Imports items from a CSV exported by this app (see /api/export).
 * Unknown categories are created on the fly.
 */
export async function importCsv(formData: FormData): Promise<{ imported: number; error?: string }> {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { imported: 0, error: "No file selected." };

  const rows = parseCsv(await file.text());
  if (rows.length < 2) return { imported: 0, error: "CSV has no data rows." };

  const header = rows[0].map((h) => h.trim());
  const idx = (name: string) => header.indexOf(name);
  if (idx("name") === -1 || idx("category") === -1) {
    return { imported: 0, error: 'CSV must include "name" and "category" columns.' };
  }

  const get = (row: string[], name: string): string | null => {
    const i = idx(name);
    const v = i >= 0 ? row[i]?.trim() : "";
    return v ? v : null;
  };

  let imported = 0;
  for (const row of rows.slice(1)) {
    const name = get(row, "name");
    const categoryName = get(row, "category") ?? "Accessories";
    if (!name) continue;

    const category = await prisma.category.upsert({
      where: { name: categoryName },
      update: {},
      create: { name: categoryName },
    });

    const numOrNull = (v: string | null) => {
      if (v == null) return null;
      const n = Number(v);
      return Number.isFinite(n) ? n : null;
    };
    const dateOrNull = (v: string | null) => {
      if (!v) return null;
      const d = new Date(v);
      return Number.isNaN(d.getTime()) ? null : d;
    };

    await prisma.clothingItem.create({
      data: {
        name,
        categoryId: category.id,
        brand: get(row, "brand"),
        color: get(row, "color"),
        size: get(row, "size"),
        fabric: get(row, "fabric"),
        purchaseDate: dateOrNull(get(row, "purchaseDate")),
        purchasePrice: numOrNull(get(row, "purchasePrice")),
        store: get(row, "store"),
        notes: get(row, "notes"),
        status: get(row, "status") ?? "GOOD",
        fit: get(row, "fit") ?? "PERFECT",
        laundryStatus: get(row, "laundryStatus") ?? "CLEAN",
        storage: get(row, "storage") ?? "HOSTEL_CUPBOARD",
        wearCount: numOrNull(get(row, "wearCount")) ?? 0,
        washCount: numOrNull(get(row, "washCount")) ?? 0,
        lastWornAt: dateOrNull(get(row, "lastWornAt")),
        lastWashedAt: dateOrNull(get(row, "lastWashedAt")),
        damages: JSON.stringify((get(row, "damages") ?? "").split(";").map((d) => d.trim()).filter(Boolean)),
        isFavorite: get(row, "isFavorite") === "true",
        isArchived: get(row, "isArchived") === "true",
      },
    });
    imported++;
  }

  revalidateAll();
  return { imported };
}
