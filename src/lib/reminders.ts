import { prisma } from "@/lib/prisma";

export type Reminder = {
  id: string;
  type: "wash" | "repair" | "unworn" | "laundry";
  title: string;
  detail: string;
  href: string;
};

const DAY = 24 * 60 * 60 * 1000;

/**
 * Computes reminder notifications from current wardrobe state:
 *  - items sitting dirty / in the basket
 *  - worn items that haven't been washed in 30+ days
 *  - items flagged as needing repair
 *  - items not worn in 90+ days
 */
export async function getReminders(): Promise<Reminder[]> {
  const now = Date.now();
  const items = await prisma.clothingItem.findMany({
    where: { isArchived: false },
    select: {
      id: true,
      name: true,
      status: true,
      laundryStatus: true,
      wearCount: true,
      lastWornAt: true,
      lastWashedAt: true,
      washCount: true,
    },
  });

  const reminders: Reminder[] = [];

  const dirty = items.filter((i) => i.laundryStatus === "DIRTY" || i.laundryStatus === "IN_BASKET");
  if (dirty.length >= 5) {
    reminders.push({
      id: "laundry-pileup",
      type: "laundry",
      title: `${dirty.length} items waiting for laundry`,
      detail: "The basket is filling up — time for a wash cycle.",
      href: "/laundry",
    });
  }

  for (const item of items) {
    const wornRecently = item.lastWornAt && now - item.lastWornAt.getTime() < 30 * DAY;
    const notWashedLong = item.lastWashedAt && now - item.lastWashedAt.getTime() > 30 * DAY;
    if (item.laundryStatus === "CLEAN" && wornRecently && notWashedLong && item.washCount !== 0) {
      reminders.push({
        id: `wash-${item.id}`,
        type: "wash",
        title: `${item.name} hasn't been washed in a while`,
        detail: `Last washed ${Math.floor((now - item.lastWashedAt!.getTime()) / DAY)} days ago but worn recently.`,
        href: `/wardrobe/${item.id}`,
      });
    }
  }

  for (const item of items.filter((i) => i.status === "NEEDS_REPAIR")) {
    reminders.push({
      id: `repair-${item.id}`,
      type: "repair",
      title: `${item.name} needs repair`,
      detail: "Get it fixed before it gets worse.",
      href: `/wardrobe/${item.id}`,
    });
  }

  const unworn = items.filter(
    (i) => i.lastWornAt && now - i.lastWornAt.getTime() > 90 * DAY && !["DONATE", "DISCARD"].includes(i.status)
  );
  if (unworn.length > 0) {
    reminders.push({
      id: "unworn-90",
      type: "unworn",
      title: `${unworn.length} item${unworn.length > 1 ? "s" : ""} not worn in 90+ days`,
      detail: "Consider wearing, donating, or archiving them.",
      href: "/analytics",
    });
  }

  return reminders.slice(0, 12);
}
