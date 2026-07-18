"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArchiveIcon,
  ArchiveRestoreIcon,
  CopyIcon,
  HeartIcon,
  MoreHorizontalIcon,
  PencilIcon,
  ShirtIcon,
  Trash2Icon,
  WashingMachineIcon,
} from "lucide-react";

import { deleteItem, duplicateItem, markWorn, toggleArchive, toggleFavorite } from "@/app/actions/items";
import { applyLaundryAction } from "@/app/actions/laundry";
import type { ItemView } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function ItemActions({ item }: { item: ItemView }) {
  const router = useRouter();
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const [pending, setPending] = React.useState(false);

  async function run(fn: () => Promise<unknown>, message?: string) {
    setPending(true);
    try {
      await fn();
      if (message) toast.success(message);
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  const inLaundryFlow = ["DIRTY", "IN_BASKET", "WASHING", "DRYING"].includes(item.laundryStatus);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button disabled={pending} onClick={() => run(() => markWorn(item.id), "Wear recorded")}>
        <ShirtIcon className="size-4" />
        Wear today
      </Button>

      {inLaundryFlow ? (
        <Button
          variant="secondary"
          disabled={pending}
          onClick={() => run(() => applyLaundryAction([item.id], "TO_BASKET"), "Moved to laundry basket")}
        >
          <WashingMachineIcon className="size-4" />
          To basket
        </Button>
      ) : (
        <Button
          variant="secondary"
          disabled={pending}
          onClick={() => run(() => applyLaundryAction([item.id], "MARK_DIRTY"), "Marked as dirty")}
        >
          <WashingMachineIcon className="size-4" />
          Mark dirty
        </Button>
      )}

      <Button
        variant="outline"
        disabled={pending}
        onClick={() => run(() => toggleFavorite(item.id))}
        className={cn(item.isFavorite && "text-rose-500")}
      >
        <HeartIcon className={cn("size-4", item.isFavorite && "fill-current")} />
        {item.isFavorite ? "Favourited" : "Favourite"}
      </Button>

      <Button asChild variant="outline">
        <Link href={`/wardrobe/${item.id}/edit`}>
          <PencilIcon className="size-4" />
          Edit
        </Link>
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon" aria-label="More actions">
            <MoreHorizontalIcon className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => run(() => duplicateItem(item.id))}>
            <CopyIcon />
            Duplicate item
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() =>
              run(() => toggleArchive(item.id), item.isArchived ? "Restored from archive" : "Archived")
            }
          >
            {item.isArchived ? <ArchiveRestoreIcon /> : <ArchiveIcon />}
            {item.isArchived ? "Restore from archive" : "Archive item"}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onClick={() => setConfirmDelete(true)}>
            <Trash2Icon />
            Delete item
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete “{item.name}”?</DialogTitle>
            <DialogDescription>
              This permanently removes the item, its photos, and its history. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDelete(false)}>
              Cancel
            </Button>
            <Button variant="destructive" disabled={pending} onClick={() => run(() => deleteItem(item.id))}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
