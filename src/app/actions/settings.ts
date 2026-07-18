"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";

function revalidateAll() {
  revalidatePath("/", "layout");
}

// ---- Categories -----------------------------------------------------------

export async function createCategory(formData: FormData): Promise<{ error?: string }> {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return { error: "Category name is required." };
  const existing = await prisma.category.findUnique({ where: { name } });
  if (existing) return { error: "A category with this name already exists." };
  const max = await prisma.category.aggregate({ _max: { sortOrder: true } });
  await prisma.category.create({ data: { name, sortOrder: (max._max.sortOrder ?? 0) + 1 } });
  revalidateAll();
  return {};
}

export async function renameCategory(id: string, name: string): Promise<{ error?: string }> {
  const trimmed = name.trim();
  if (!trimmed) return { error: "Category name is required." };
  const clash = await prisma.category.findUnique({ where: { name: trimmed } });
  if (clash && clash.id !== id) return { error: "A category with this name already exists." };
  await prisma.category.update({ where: { id }, data: { name: trimmed } });
  revalidateAll();
  return {};
}

export async function deleteCategory(id: string): Promise<{ error?: string }> {
  const count = await prisma.clothingItem.count({ where: { categoryId: id } });
  if (count > 0) {
    return { error: `This category still has ${count} item${count > 1 ? "s" : ""}. Move them first.` };
  }
  await prisma.category.delete({ where: { id } });
  revalidateAll();
  return {};
}

// ---- Custom status values -------------------------------------------------

const CUSTOM_STATUSES_KEY = "customStatuses";

export async function getCustomStatuses(): Promise<string[]> {
  const setting = await prisma.setting.findUnique({ where: { key: CUSTOM_STATUSES_KEY } });
  if (!setting) return [];
  try {
    const parsed = JSON.parse(setting.value);
    return Array.isArray(parsed) ? parsed.filter((s) => typeof s === "string") : [];
  } catch {
    return [];
  }
}

export async function addCustomStatus(formData: FormData): Promise<{ error?: string }> {
  const label = String(formData.get("name") ?? "").trim();
  if (!label) return { error: "Status name is required." };
  const value = label.toUpperCase().replace(/[^A-Z0-9]+/g, "_").replace(/^_|_$/g, "");
  if (!value) return { error: "Status name must contain letters or numbers." };

  const current = await getCustomStatuses();
  if (current.includes(value)) return { error: "This status already exists." };

  await prisma.setting.upsert({
    where: { key: CUSTOM_STATUSES_KEY },
    update: { value: JSON.stringify([...current, value]) },
    create: { key: CUSTOM_STATUSES_KEY, value: JSON.stringify([value]) },
  });
  revalidateAll();
  return {};
}

export async function removeCustomStatus(value: string): Promise<{ error?: string }> {
  const inUse = await prisma.clothingItem.count({ where: { status: value } });
  if (inUse > 0) return { error: `${inUse} item${inUse > 1 ? "s" : ""} still use this status.` };
  const current = await getCustomStatuses();
  await prisma.setting.upsert({
    where: { key: CUSTOM_STATUSES_KEY },
    update: { value: JSON.stringify(current.filter((s) => s !== value)) },
    create: { key: CUSTOM_STATUSES_KEY, value: "[]" },
  });
  revalidateAll();
  return {};
}
