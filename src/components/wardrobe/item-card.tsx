"use client";

import * as React from "react";
import Link from "next/link";
import { HeartIcon, ShirtIcon } from "lucide-react";

import { toggleFavorite } from "@/app/actions/items";
import { LAUNDRY_STATUSES, STATUSES, optionBadge, optionLabel } from "@/lib/constants";
import type { ItemView } from "@/lib/types";
import { cn, formatCurrency, relativeDays } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";

export function ItemCard({
  item,
  selectable = false,
  selected = false,
  onSelectChange,
}: {
  item: ItemView;
  selectable?: boolean;
  selected?: boolean;
  onSelectChange?: (checked: boolean) => void;
}) {
  const [favorite, setFavorite] = React.useState(item.isFavorite);

  async function onToggleFavorite(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setFavorite((f) => !f);
    await toggleFavorite(item.id);
  }

  return (
    <div
      className={cn(
        "group bg-card relative flex flex-col overflow-hidden rounded-xl border shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md",
        selected && "ring-primary ring-2"
      )}
    >
      {selectable && (
        <div className="absolute top-3 left-3 z-10">
          <Checkbox
            checked={selected}
            onCheckedChange={(c) => onSelectChange?.(c === true)}
            className="bg-card size-5 shadow-md"
            aria-label={`Select ${item.name}`}
          />
        </div>
      )}

      <button
        onClick={onToggleFavorite}
        aria-label={favorite ? "Remove from favourites" : "Add to favourites"}
        className={cn(
          "absolute top-2.5 right-2.5 z-10 flex size-8 items-center justify-center rounded-full backdrop-blur-sm transition-all",
          favorite
            ? "bg-rose-500/15 text-rose-500"
            : "bg-black/20 text-white opacity-0 group-hover:opacity-100 hover:bg-black/40"
        )}
      >
        <HeartIcon className={cn("size-4", favorite && "fill-current")} />
      </button>

      <Link href={`/wardrobe/${item.id}`} className="flex flex-1 flex-col">
        <div className="bg-muted relative aspect-[4/3] w-full overflow-hidden">
          {item.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.imageUrl}
              alt={item.name}
              className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="text-muted-foreground/40 flex size-full items-center justify-center">
              <ShirtIcon className="size-12" strokeWidth={1.25} />
            </div>
          )}
          {item.isArchived && (
            <span className="absolute inset-x-0 bottom-0 bg-black/60 py-1 text-center text-[11px] font-medium text-white">
              Archived
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-2 p-3.5">
          <div>
            <p className="line-clamp-1 text-sm font-semibold tracking-tight">{item.name}</p>
            <p className="text-muted-foreground text-xs">
              {item.categoryName}
              {item.brand ? ` · ${item.brand}` : ""}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <Badge variant="soft" className={optionBadge(STATUSES, item.status)}>
              {optionLabel(STATUSES, item.status)}
            </Badge>
            <Badge variant="soft" className={optionBadge(LAUNDRY_STATUSES, item.laundryStatus)}>
              {optionLabel(LAUNDRY_STATUSES, item.laundryStatus)}
            </Badge>
          </div>

          <div className="text-muted-foreground mt-auto flex items-center justify-between pt-1 text-xs">
            <span>
              Worn {item.wearCount}× · {relativeDays(item.lastWornAt)}
            </span>
            <span className="font-medium">{formatCurrency(item.purchasePrice)}</span>
          </div>
        </div>
      </Link>
    </div>
  );
}
