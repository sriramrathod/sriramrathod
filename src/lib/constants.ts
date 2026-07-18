// Central definitions for every string-backed enum in the app.
// Items store the raw value; labels/colors here drive the UI, so
// custom values added in Settings degrade gracefully (fallback label).

export type OptionDef = {
  value: string;
  label: string;
  /** Tailwind classes for the badge (bg + text) */
  badge: string;
  /** Hex color used in charts */
  hex: string;
};

export const STATUSES: OptionDef[] = [
  { value: "NEW", label: "New", badge: "bg-sky-500/15 text-sky-600 dark:text-sky-400", hex: "#0ea5e9" },
  { value: "EXCELLENT", label: "Excellent", badge: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400", hex: "#10b981" },
  { value: "GOOD", label: "Good", badge: "bg-teal-500/15 text-teal-600 dark:text-teal-400", hex: "#14b8a6" },
  { value: "DAILY_WEAR", label: "Daily Wear", badge: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400", hex: "#6366f1" },
  { value: "OLD", label: "Old", badge: "bg-zinc-500/15 text-zinc-600 dark:text-zinc-400", hex: "#71717a" },
  { value: "NEEDS_REPAIR", label: "Needs Repair", badge: "bg-amber-500/15 text-amber-600 dark:text-amber-400", hex: "#f59e0b" },
  { value: "DONATE", label: "Donate", badge: "bg-violet-500/15 text-violet-600 dark:text-violet-400", hex: "#8b5cf6" },
  { value: "DISCARD", label: "Discard", badge: "bg-rose-500/15 text-rose-600 dark:text-rose-400", hex: "#f43f5e" },
];

export const FITS: OptionDef[] = [
  { value: "PERFECT", label: "Perfect", badge: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400", hex: "#10b981" },
  { value: "SLIGHTLY_TIGHT", label: "Slightly Tight", badge: "bg-amber-500/15 text-amber-600 dark:text-amber-400", hex: "#f59e0b" },
  { value: "TIGHT", label: "Tight", badge: "bg-orange-500/15 text-orange-600 dark:text-orange-400", hex: "#f97316" },
  { value: "LOOSE", label: "Loose", badge: "bg-sky-500/15 text-sky-600 dark:text-sky-400", hex: "#0ea5e9" },
  { value: "OVERSIZED", label: "Oversized", badge: "bg-violet-500/15 text-violet-600 dark:text-violet-400", hex: "#8b5cf6" },
];

export const LAUNDRY_STATUSES: OptionDef[] = [
  { value: "CLEAN", label: "Clean", badge: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400", hex: "#10b981" },
  { value: "DIRTY", label: "Dirty", badge: "bg-rose-500/15 text-rose-600 dark:text-rose-400", hex: "#f43f5e" },
  { value: "IN_BASKET", label: "In Basket", badge: "bg-orange-500/15 text-orange-600 dark:text-orange-400", hex: "#f97316" },
  { value: "WASHING", label: "Washing", badge: "bg-sky-500/15 text-sky-600 dark:text-sky-400", hex: "#0ea5e9" },
  { value: "DRYING", label: "Drying", badge: "bg-amber-500/15 text-amber-600 dark:text-amber-400", hex: "#f59e0b" },
  { value: "IRONED", label: "Ironed", badge: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400", hex: "#6366f1" },
];

export const STORAGES: OptionDef[] = [
  { value: "HOSTEL_CUPBOARD", label: "Hostel Cupboard", badge: "bg-zinc-500/15 text-zinc-600 dark:text-zinc-400", hex: "#71717a" },
  { value: "SUITCASE", label: "Suitcase", badge: "bg-sky-500/15 text-sky-600 dark:text-sky-400", hex: "#0ea5e9" },
  { value: "HOME", label: "Home", badge: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400", hex: "#10b981" },
  { value: "LAUNDRY_BAG", label: "Laundry Bag", badge: "bg-orange-500/15 text-orange-600 dark:text-orange-400", hex: "#f97316" },
];

export const DAMAGES: OptionDef[] = [
  { value: "STAINS", label: "Stains", badge: "bg-amber-500/15 text-amber-600 dark:text-amber-400", hex: "#f59e0b" },
  { value: "SMALL_TEAR", label: "Small Tear", badge: "bg-orange-500/15 text-orange-600 dark:text-orange-400", hex: "#f97316" },
  { value: "LARGE_TEAR", label: "Large Tear", badge: "bg-rose-500/15 text-rose-600 dark:text-rose-400", hex: "#f43f5e" },
  { value: "MISSING_BUTTON", label: "Missing Button", badge: "bg-sky-500/15 text-sky-600 dark:text-sky-400", hex: "#0ea5e9" },
  { value: "FADED", label: "Faded", badge: "bg-zinc-500/15 text-zinc-600 dark:text-zinc-400", hex: "#71717a" },
  { value: "SHRUNK", label: "Shrunk", badge: "bg-violet-500/15 text-violet-600 dark:text-violet-400", hex: "#8b5cf6" },
  { value: "OTHER", label: "Other", badge: "bg-slate-500/15 text-slate-600 dark:text-slate-400", hex: "#64748b" },
];

export const PRIORITIES: OptionDef[] = [
  { value: "HIGH", label: "High", badge: "bg-rose-500/15 text-rose-600 dark:text-rose-400", hex: "#f43f5e" },
  { value: "MEDIUM", label: "Medium", badge: "bg-amber-500/15 text-amber-600 dark:text-amber-400", hex: "#f59e0b" },
  { value: "LOW", label: "Low", badge: "bg-sky-500/15 text-sky-600 dark:text-sky-400", hex: "#0ea5e9" },
];

export const LAUNDRY_ACTIONS: Record<string, string> = {
  TO_BASKET: "Moved to basket",
  WASHING: "Started washing",
  WASHED: "Washed",
  DRYING: "Drying",
  FOLDED: "Folded",
  IRONED: "Ironed",
  BACK_IN_WARDROBE: "Back in wardrobe",
};

export const DEFAULT_CATEGORIES: { name: string; icon: string }[] = [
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

// Palette used when charting arbitrary lists (e.g. categories)
export const CHART_COLORS = [
  "#6366f1", "#0ea5e9", "#10b981", "#f59e0b", "#f43f5e",
  "#8b5cf6", "#14b8a6", "#f97316", "#ec4899", "#84cc16",
  "#06b6d4", "#a855f7", "#eab308", "#ef4444", "#22c55e",
];

export function optionLabel(options: OptionDef[], value: string): string {
  const found = options.find((o) => o.value === value);
  if (found) return found.label;
  // Custom values (added via Settings) fall back to a title-cased label
  return value
    .toLowerCase()
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function optionBadge(options: OptionDef[], value: string): string {
  return options.find((o) => o.value === value)?.badge ?? "bg-zinc-500/15 text-zinc-600 dark:text-zinc-400";
}

export function optionHex(options: OptionDef[], value: string): string {
  return options.find((o) => o.value === value)?.hex ?? "#71717a";
}
