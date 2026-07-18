import type { Metadata } from "next";

import { prisma } from "@/lib/prisma";
import { WishlistManager } from "@/components/wishlist/wishlist-manager";

export const metadata: Metadata = { title: "Wishlist" };

export default async function WishlistPage() {
  const items = await prisma.wishlistItem.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Wishlist</h1>
        <p className="text-muted-foreground text-sm">Plan your next additions before you spend.</p>
      </div>
      <WishlistManager
        items={items.map((i) => ({
          id: i.id,
          name: i.name,
          estimatedPrice: i.estimatedPrice,
          priority: i.priority,
          reason: i.reason,
          purchased: i.purchased,
        }))}
      />
    </div>
  );
}
