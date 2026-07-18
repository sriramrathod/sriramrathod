/**
 * Seed script — populates the database with the default categories and a
 * realistic sample wardrobe so every screen has data on first run.
 *
 * Run with: npm run db:seed
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const DEFAULT_CATEGORIES: { name: string; icon: string }[] = [
  { name: "T-Shirts", icon: "Shirt" },
  { name: "Shirts", icon: "Shirt" },
  { name: "Polo Shirts", icon: "Shirt" },
  { name: "Jeans", icon: "Scissors" },
  { name: "Trousers", icon: "Scissors" },
  { name: "Shorts", icon: "Scissors" },
  { name: "Track Pants", icon: "Activity" },
  { name: "Hoodies", icon: "Cloud" },
  { name: "Jackets", icon: "CloudSnow" },
  { name: "Innerwear", icon: "Layers" },
  { name: "Socks", icon: "Footprints" },
  { name: "Shoes", icon: "Footprints" },
  { name: "Slippers", icon: "Footprints" },
  { name: "Ethnic Wear", icon: "Sparkles" },
  { name: "Accessories", icon: "Watch" },
];

const daysBack = (n: number) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

type SeedItem = {
  name: string;
  category: string;
  brand?: string;
  color?: string;
  size?: string;
  fabric?: string;
  purchaseDaysAgo?: number;
  purchasePrice?: number;
  store?: string;
  notes?: string;
  status?: string;
  fit?: string;
  laundryStatus?: string;
  storage?: string;
  wearCount?: number;
  lastWornDaysAgo?: number;
  lastWashedDaysAgo?: number;
  washCount?: number;
  damages?: string[];
  isFavorite?: boolean;
  isArchived?: boolean;
};

const ITEMS: SeedItem[] = [
  { name: "White Crew Neck Tee", category: "T-Shirts", brand: "H&M", color: "White", size: "M", fabric: "Cotton", purchaseDaysAgo: 120, purchasePrice: 499, store: "H&M Store", status: "DAILY_WEAR", laundryStatus: "CLEAN", wearCount: 42, lastWornDaysAgo: 2, lastWashedDaysAgo: 3, washCount: 20, isFavorite: true },
  { name: "Black Graphic Tee", category: "T-Shirts", brand: "Bewakoof", color: "Black", size: "M", fabric: "Cotton", purchaseDaysAgo: 200, purchasePrice: 399, store: "Bewakoof Online", status: "GOOD", laundryStatus: "DIRTY", wearCount: 30, lastWornDaysAgo: 1, lastWashedDaysAgo: 8, washCount: 15 },
  { name: "Navy Striped Tee", category: "T-Shirts", brand: "Uniqlo", color: "Navy", size: "M", fabric: "Cotton", purchaseDaysAgo: 90, purchasePrice: 799, store: "Uniqlo", status: "EXCELLENT", laundryStatus: "CLEAN", wearCount: 12, lastWornDaysAgo: 6, lastWashedDaysAgo: 7, washCount: 6 },
  { name: "Olive Green Tee", category: "T-Shirts", brand: "Decathlon", color: "Olive", size: "M", fabric: "Polyester", purchaseDaysAgo: 300, purchasePrice: 299, store: "Decathlon", status: "OLD", laundryStatus: "CLEAN", wearCount: 55, lastWornDaysAgo: 40, lastWashedDaysAgo: 40, washCount: 28, damages: ["FADED"] },
  { name: "Oxford Blue Shirt", category: "Shirts", brand: "Arrow", color: "Blue", size: "39", fabric: "Cotton", purchaseDaysAgo: 150, purchasePrice: 1799, store: "Lifestyle", notes: "For presentations and formal events", status: "EXCELLENT", laundryStatus: "IRONED", wearCount: 8, lastWornDaysAgo: 12, lastWashedDaysAgo: 12, washCount: 5, isFavorite: true },
  { name: "White Formal Shirt", category: "Shirts", brand: "Van Heusen", color: "White", size: "39", fabric: "Cotton Blend", purchaseDaysAgo: 400, purchasePrice: 1499, store: "Van Heusen Store", status: "GOOD", laundryStatus: "CLEAN", wearCount: 15, lastWornDaysAgo: 95, lastWashedDaysAgo: 95, washCount: 9, notes: "Slightly yellowed at collar" },
  { name: "Checked Casual Shirt", category: "Shirts", brand: "Roadster", color: "Red/Black", size: "M", fabric: "Cotton", purchaseDaysAgo: 250, purchasePrice: 899, store: "Myntra", status: "NEEDS_REPAIR", laundryStatus: "CLEAN", wearCount: 22, lastWornDaysAgo: 30, lastWashedDaysAgo: 30, washCount: 12, damages: ["MISSING_BUTTON"] },
  { name: "Black Polo", category: "Polo Shirts", brand: "U.S. Polo Assn.", color: "Black", size: "M", fabric: "Pique Cotton", purchaseDaysAgo: 60, purchasePrice: 1299, store: "USPA Store", status: "NEW", laundryStatus: "CLEAN", wearCount: 4, lastWornDaysAgo: 10, lastWashedDaysAgo: 11, washCount: 2 },
  { name: "White Polo", category: "Polo Shirts", brand: "Fahrenheit", color: "White", size: "M", fabric: "Pique Cotton", purchaseDaysAgo: 320, purchasePrice: 699, store: "Amazon", status: "GOOD", laundryStatus: "IN_BASKET", wearCount: 18, lastWornDaysAgo: 3, lastWashedDaysAgo: 15, washCount: 10, damages: ["STAINS"] },
  { name: "Dark Blue Slim Jeans", category: "Jeans", brand: "Levi's", color: "Dark Blue", size: "32", fabric: "Denim", purchaseDaysAgo: 365, purchasePrice: 2999, store: "Levi's Store", status: "DAILY_WEAR", laundryStatus: "CLEAN", wearCount: 80, lastWornDaysAgo: 1, lastWashedDaysAgo: 14, washCount: 18, isFavorite: true },
  { name: "Black Jeans", category: "Jeans", brand: "Spykar", color: "Black", size: "32", fabric: "Denim", purchaseDaysAgo: 500, purchasePrice: 1899, store: "Spykar Store", status: "OLD", laundryStatus: "DIRTY", wearCount: 95, lastWornDaysAgo: 5, lastWashedDaysAgo: 20, washCount: 25, damages: ["FADED", "SMALL_TEAR"] },
  { name: "Light Wash Jeans", category: "Jeans", brand: "H&M", color: "Light Blue", size: "32", fabric: "Denim", purchaseDaysAgo: 45, purchasePrice: 2299, store: "H&M Store", status: "NEW", laundryStatus: "CLEAN", wearCount: 3, lastWornDaysAgo: 8, lastWashedDaysAgo: 9, washCount: 1 },
  { name: "Beige Chinos", category: "Trousers", brand: "Allen Solly", color: "Beige", size: "32", fabric: "Cotton", purchaseDaysAgo: 180, purchasePrice: 1599, store: "Allen Solly Store", status: "GOOD", laundryStatus: "CLEAN", wearCount: 14, lastWornDaysAgo: 9, lastWashedDaysAgo: 10, washCount: 7 },
  { name: "Grey Formal Trousers", category: "Trousers", brand: "Peter England", color: "Grey", size: "32", fabric: "Poly Viscose", purchaseDaysAgo: 420, purchasePrice: 1299, store: "Peter England", status: "GOOD", laundryStatus: "CLEAN", wearCount: 10, lastWornDaysAgo: 120, lastWashedDaysAgo: 120, washCount: 6, fit: "LOOSE" },
  { name: "Navy Cotton Shorts", category: "Shorts", brand: "Jockey", color: "Navy", size: "M", fabric: "Cotton", purchaseDaysAgo: 220, purchasePrice: 599, store: "Jockey Store", status: "DAILY_WEAR", laundryStatus: "DIRTY", wearCount: 60, lastWornDaysAgo: 2, lastWashedDaysAgo: 6, washCount: 30 },
  { name: "Black Running Shorts", category: "Shorts", brand: "Decathlon", color: "Black", size: "M", fabric: "Polyester", purchaseDaysAgo: 100, purchasePrice: 399, store: "Decathlon", status: "GOOD", laundryStatus: "WASHING", wearCount: 25, lastWornDaysAgo: 1, lastWashedDaysAgo: 4, washCount: 14 },
  { name: "Grey Track Pants", category: "Track Pants", brand: "Nike", color: "Grey", size: "M", fabric: "Polyester", purchaseDaysAgo: 260, purchasePrice: 1799, store: "Nike Store", status: "DAILY_WEAR", laundryStatus: "CLEAN", wearCount: 70, lastWornDaysAgo: 1, lastWashedDaysAgo: 5, washCount: 32, isFavorite: true },
  { name: "Black Joggers", category: "Track Pants", brand: "HRX", color: "Black", size: "M", fabric: "Cotton Blend", purchaseDaysAgo: 150, purchasePrice: 999, store: "Myntra", status: "GOOD", laundryStatus: "DRYING", wearCount: 35, lastWornDaysAgo: 2, lastWashedDaysAgo: 1, washCount: 16 },
  { name: "Charcoal Hoodie", category: "Hoodies", brand: "H&M", color: "Charcoal", size: "L", fabric: "Fleece", purchaseDaysAgo: 240, purchasePrice: 1499, store: "H&M Store", status: "GOOD", laundryStatus: "CLEAN", wearCount: 28, lastWornDaysAgo: 60, lastWashedDaysAgo: 62, washCount: 8, isFavorite: true, fit: "OVERSIZED" },
  { name: "Navy Zip Hoodie", category: "Hoodies", brand: "Decathlon", color: "Navy", size: "L", fabric: "Cotton Blend", purchaseDaysAgo: 380, purchasePrice: 1099, store: "Decathlon", status: "OLD", laundryStatus: "CLEAN", wearCount: 45, lastWornDaysAgo: 100, lastWashedDaysAgo: 102, washCount: 12, damages: ["SHRUNK"] },
  { name: "Black Bomber Jacket", category: "Jackets", brand: "Zara", color: "Black", size: "M", fabric: "Polyester", purchaseDaysAgo: 300, purchasePrice: 3499, store: "Zara", notes: "Winter favourite", status: "EXCELLENT", laundryStatus: "CLEAN", wearCount: 20, lastWornDaysAgo: 150, lastWashedDaysAgo: 160, washCount: 3, isFavorite: true },
  { name: "Denim Jacket", category: "Jackets", brand: "Roadster", color: "Blue", size: "M", fabric: "Denim", purchaseDaysAgo: 600, purchasePrice: 1999, store: "Myntra", status: "DONATE", laundryStatus: "CLEAN", wearCount: 15, lastWornDaysAgo: 200, lastWashedDaysAgo: 210, washCount: 5, fit: "TIGHT", notes: "Too tight now — donate" },
  { name: "Cotton Vest Pack", category: "Innerwear", brand: "Jockey", color: "White", size: "M", fabric: "Cotton", purchaseDaysAgo: 80, purchasePrice: 549, store: "Jockey Store", status: "GOOD", laundryStatus: "CLEAN", wearCount: 40, lastWornDaysAgo: 1, lastWashedDaysAgo: 2, washCount: 25 },
  { name: "Boxer Briefs Set", category: "Innerwear", brand: "Jockey", color: "Assorted", size: "M", fabric: "Cotton", purchaseDaysAgo: 80, purchasePrice: 699, store: "Jockey Store", status: "GOOD", laundryStatus: "DIRTY", wearCount: 45, lastWornDaysAgo: 1, lastWashedDaysAgo: 3, washCount: 26 },
  { name: "White Ankle Socks (3 pk)", category: "Socks", brand: "Nike", color: "White", size: "Free", fabric: "Cotton Blend", purchaseDaysAgo: 130, purchasePrice: 499, store: "Nike Store", status: "GOOD", laundryStatus: "IN_BASKET", wearCount: 50, lastWornDaysAgo: 1, lastWashedDaysAgo: 5, washCount: 28 },
  { name: "Black Crew Socks", category: "Socks", brand: "Puma", color: "Black", size: "Free", fabric: "Cotton Blend", purchaseDaysAgo: 350, purchasePrice: 399, store: "Puma Store", status: "DISCARD", laundryStatus: "CLEAN", wearCount: 90, lastWornDaysAgo: 20, lastWashedDaysAgo: 22, washCount: 45, damages: ["LARGE_TEAR"], notes: "Holes in both heels" },
  { name: "White Sneakers", category: "Shoes", brand: "Adidas", color: "White", size: "9", fabric: "Leather/Mesh", purchaseDaysAgo: 200, purchasePrice: 4999, store: "Adidas Store", status: "DAILY_WEAR", laundryStatus: "CLEAN", wearCount: 85, lastWornDaysAgo: 1, lastWashedDaysAgo: 25, washCount: 4, isFavorite: true },
  { name: "Running Shoes", category: "Shoes", brand: "Asics", color: "Blue/Orange", size: "9", fabric: "Mesh", purchaseDaysAgo: 140, purchasePrice: 5999, store: "Asics Store", status: "GOOD", laundryStatus: "CLEAN", wearCount: 40, lastWornDaysAgo: 2, lastWashedDaysAgo: 35, washCount: 2 },
  { name: "Formal Black Shoes", category: "Shoes", brand: "Bata", color: "Black", size: "9", fabric: "Leather", purchaseDaysAgo: 450, purchasePrice: 2499, store: "Bata Store", status: "GOOD", laundryStatus: "CLEAN", wearCount: 12, lastWornDaysAgo: 95, washCount: 0 },
  { name: "Blue Flip-Flops", category: "Slippers", brand: "Crocs", color: "Blue", size: "9", fabric: "Croslite", purchaseDaysAgo: 170, purchasePrice: 1299, store: "Crocs Store", status: "DAILY_WEAR", laundryStatus: "CLEAN", wearCount: 120, lastWornDaysAgo: 0, lastWashedDaysAgo: 30, washCount: 6 },
  { name: "Navy Kurta", category: "Ethnic Wear", brand: "Manyavar", color: "Navy", size: "40", fabric: "Silk Blend", purchaseDaysAgo: 280, purchasePrice: 2999, store: "Manyavar", notes: "For festivals and weddings", status: "EXCELLENT", laundryStatus: "CLEAN", wearCount: 4, lastWornDaysAgo: 110, lastWashedDaysAgo: 112, washCount: 3 },
  { name: "White Kurta Pajama", category: "Ethnic Wear", brand: "FabIndia", color: "White", size: "40", fabric: "Cotton", purchaseDaysAgo: 550, purchasePrice: 2499, store: "FabIndia", status: "GOOD", laundryStatus: "CLEAN", wearCount: 6, lastWornDaysAgo: 180, lastWashedDaysAgo: 182, washCount: 5 },
  { name: "Black Leather Belt", category: "Accessories", brand: "Titan", color: "Black", size: "34", fabric: "Leather", purchaseDaysAgo: 330, purchasePrice: 999, store: "Titan World", status: "GOOD", laundryStatus: "CLEAN", wearCount: 30, lastWornDaysAgo: 12, washCount: 0 },
  { name: "Analog Watch", category: "Accessories", brand: "Fossil", color: "Brown", size: "Free", fabric: "Leather Strap", purchaseDaysAgo: 700, purchasePrice: 8999, store: "Fossil Store", status: "EXCELLENT", laundryStatus: "CLEAN", wearCount: 150, lastWornDaysAgo: 1, washCount: 0, isFavorite: true },
  { name: "Old College Tee", category: "T-Shirts", brand: "Local", color: "Grey", size: "M", fabric: "Cotton", purchaseDaysAgo: 900, purchasePrice: 250, store: "College Fest", status: "OLD", laundryStatus: "CLEAN", wearCount: 110, lastWornDaysAgo: 300, lastWashedDaysAgo: 300, washCount: 60, damages: ["FADED", "STAINS"], isArchived: true, notes: "Keeping for memories" },
];

const WISHLIST: { name: string; estimatedPrice: number; priority: string; reason: string; purchased?: boolean }[] = [
  { name: "White Linen Shirt", estimatedPrice: 1999, priority: "HIGH", reason: "Summer is coming and I have no breathable formals" },
  { name: "Black Chelsea Boots", estimatedPrice: 4500, priority: "MEDIUM", reason: "Would pair well with jeans and chinos" },
  { name: "Rain Jacket", estimatedPrice: 2500, priority: "HIGH", reason: "Monsoon essential for the hostel commute" },
  { name: "Grey Sweatpants", estimatedPrice: 1200, priority: "LOW", reason: "Extra pair for laundry days" },
  { name: "Blue Oxford Shirt", estimatedPrice: 1800, priority: "MEDIUM", reason: "Wardrobe lacks light formal colours", purchased: true },
];

async function main() {
  console.log("Seeding database…");

  // Categories
  const categoryIds = new Map<string, string>();
  for (const [i, cat] of DEFAULT_CATEGORIES.entries()) {
    const created = await prisma.category.upsert({
      where: { name: cat.name },
      update: { icon: cat.icon, isDefault: true, sortOrder: i },
      create: { name: cat.name, icon: cat.icon, isDefault: true, sortOrder: i },
    });
    categoryIds.set(cat.name, created.id);
  }

  const existingItems = await prisma.clothingItem.count();
  if (existingItems > 0) {
    console.log(`Skipping item seed — ${existingItems} items already exist.`);
    return;
  }

  for (const item of ITEMS) {
    const created = await prisma.clothingItem.create({
      data: {
        name: item.name,
        categoryId: categoryIds.get(item.category)!,
        brand: item.brand,
        color: item.color,
        size: item.size,
        fabric: item.fabric,
        purchaseDate: item.purchaseDaysAgo != null ? daysBack(item.purchaseDaysAgo) : null,
        purchasePrice: item.purchasePrice,
        store: item.store,
        notes: item.notes,
        status: item.status ?? "GOOD",
        fit: item.fit ?? "PERFECT",
        laundryStatus: item.laundryStatus ?? "CLEAN",
        storage: item.storage ?? "HOSTEL_CUPBOARD",
        wearCount: item.wearCount ?? 0,
        lastWornAt: item.lastWornDaysAgo != null ? daysBack(item.lastWornDaysAgo) : null,
        lastWashedAt: item.lastWashedDaysAgo != null ? daysBack(item.lastWashedDaysAgo) : null,
        washCount: item.washCount ?? 0,
        damages: JSON.stringify(item.damages ?? []),
        isFavorite: item.isFavorite ?? false,
        isArchived: item.isArchived ?? false,
        createdAt: item.purchaseDaysAgo != null ? daysBack(item.purchaseDaysAgo) : new Date(),
      },
    });

    // Recent wear logs so wear-frequency charts have data
    const wears = Math.min(item.wearCount ?? 0, 12);
    const lastWorn = item.lastWornDaysAgo ?? 30;
    for (let w = 0; w < wears; w++) {
      await prisma.wearLog.create({
        data: { itemId: created.id, wornAt: daysBack(lastWorn + w * 7) },
      });
    }

    // Wash history for laundry page
    const washes = Math.min(item.washCount ?? 0, 5);
    const lastWashed = item.lastWashedDaysAgo ?? 30;
    for (let w = 0; w < washes; w++) {
      await prisma.laundryLog.create({
        data: { itemId: created.id, action: "WASHED", createdAt: daysBack(lastWashed + w * 10) },
      });
    }
    if (item.laundryStatus === "IN_BASKET") {
      await prisma.laundryLog.create({ data: { itemId: created.id, action: "TO_BASKET", createdAt: daysBack(1) } });
    }
    if (item.laundryStatus === "WASHING") {
      await prisma.laundryLog.create({ data: { itemId: created.id, action: "WASHING", createdAt: daysBack(0) } });
    }
    if (item.laundryStatus === "DRYING") {
      await prisma.laundryLog.create({ data: { itemId: created.id, action: "DRYING", createdAt: daysBack(0) } });
    }
  }

  for (const w of WISHLIST) {
    await prisma.wishlistItem.create({ data: w });
  }

  console.log(`Seeded ${ITEMS.length} items, ${DEFAULT_CATEGORIES.length} categories, ${WISHLIST.length} wishlist entries.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
