"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";

export type LaundryAction =
  | "TO_BASKET"
  | "WASHING"
  | "WASHED"
  | "DRYING"
  | "FOLDED"
  | "IRONED"
  | "BACK_IN_WARDROBE"
  | "MARK_DIRTY";

/** Item state each laundry action leaves behind. */
const TRANSITIONS: Record<LaundryAction, { laundryStatus: string; storage?: string }> = {
  MARK_DIRTY: { laundryStatus: "DIRTY" },
  TO_BASKET: { laundryStatus: "IN_BASKET", storage: "LAUNDRY_BAG" },
  WASHING: { laundryStatus: "WASHING" },
  WASHED: { laundryStatus: "CLEAN" },
  DRYING: { laundryStatus: "DRYING" },
  FOLDED: { laundryStatus: "CLEAN" },
  IRONED: { laundryStatus: "IRONED" },
  BACK_IN_WARDROBE: { laundryStatus: "CLEAN", storage: "HOSTEL_CUPBOARD" },
};

export async function applyLaundryAction(ids: string[], action: LaundryAction) {
  if (ids.length === 0) return;
  const target = TRANSITIONS[action];
  if (!target) return;

  const data: Record<string, unknown> = { laundryStatus: target.laundryStatus };
  if (target.storage) data.storage = target.storage;
  if (action === "WASHED") {
    data.washCount = { increment: 1 };
    data.lastWashedAt = new Date();
  }

  await prisma.$transaction([
    prisma.clothingItem.updateMany({ where: { id: { in: ids } }, data }),
    // MARK_DIRTY is a wardrobe-side state change, not a laundry event worth logging
    ...(action === "MARK_DIRTY"
      ? []
      : [prisma.laundryLog.createMany({ data: ids.map((itemId) => ({ itemId, action })) })]),
  ]);

  revalidatePath("/", "layout");
}
