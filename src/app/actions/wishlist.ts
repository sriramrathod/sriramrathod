"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";

function fields(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const priceRaw = String(formData.get("estimatedPrice") ?? "").trim();
  const price = priceRaw ? Number(priceRaw) : null;
  return {
    name,
    estimatedPrice: price != null && Number.isFinite(price) ? price : null,
    priority: String(formData.get("priority") ?? "MEDIUM"),
    reason: String(formData.get("reason") ?? "").trim() || null,
  };
}

export async function createWishlistItem(formData: FormData) {
  const data = fields(formData);
  if (!data.name) return;
  await prisma.wishlistItem.create({ data });
  revalidatePath("/wishlist");
}

export async function updateWishlistItem(id: string, formData: FormData) {
  const data = fields(formData);
  if (!data.name) return;
  await prisma.wishlistItem.update({ where: { id }, data });
  revalidatePath("/wishlist");
}

export async function toggleWishlistPurchased(id: string) {
  const item = await prisma.wishlistItem.findUniqueOrThrow({ where: { id }, select: { purchased: true } });
  await prisma.wishlistItem.update({ where: { id }, data: { purchased: !item.purchased } });
  revalidatePath("/wishlist");
}

export async function deleteWishlistItem(id: string) {
  await prisma.wishlistItem.delete({ where: { id } });
  revalidatePath("/wishlist");
}
