"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";

import {
  createWishlistItem,
  deleteWishlistItem,
  toggleWishlistPurchased,
  updateWishlistItem,
} from "@/app/actions/wishlist";
import { PRIORITIES, optionBadge, optionLabel } from "@/lib/constants";
import { cn, formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export type WishlistView = {
  id: string;
  name: string;
  estimatedPrice: number | null;
  priority: string;
  reason: string | null;
  purchased: boolean;
};

const PRIORITY_ORDER = ["HIGH", "MEDIUM", "LOW"];

export function WishlistManager({ items }: { items: WishlistView[] }) {
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<WishlistView | null>(null);
  const [pending, setPending] = React.useState(false);

  const sorted = [...items].sort((a, b) => {
    if (a.purchased !== b.purchased) return a.purchased ? 1 : -1;
    return PRIORITY_ORDER.indexOf(a.priority) - PRIORITY_ORDER.indexOf(b.priority);
  });

  const planned = items.filter((i) => !i.purchased);
  const totalPlanned = planned.reduce((s, i) => s + (i.estimatedPrice ?? 0), 0);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    const formData = new FormData(e.currentTarget);
    if (editing) await updateWishlistItem(editing.id, formData);
    else await createWishlistItem(formData);
    setPending(false);
    setDialogOpen(false);
    setEditing(null);
    toast.success(editing ? "Wishlist item updated" : "Added to wishlist");
    router.refresh();
  }

  async function onTogglePurchased(id: string) {
    await toggleWishlistPurchased(id);
    router.refresh();
  }

  async function onDelete(id: string) {
    await deleteWishlistItem(id);
    toast.success("Removed from wishlist");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground text-sm">
          {planned.length} planned · about <span className="text-foreground font-medium">{formatCurrency(totalPlanned)}</span> to save for
        </p>
        <Button
          onClick={() => {
            setEditing(null);
            setDialogOpen(true);
          }}
        >
          <PlusIcon className="size-4" />
          Add wish
        </Button>
      </div>

      {sorted.length === 0 ? (
        <div className="text-muted-foreground flex flex-col items-center gap-2 rounded-xl border border-dashed py-16 text-center">
          <PlusIcon className="size-8 opacity-40" />
          <p className="text-sm font-medium">Your wishlist is empty</p>
          <p className="text-xs">Add things you're planning to buy.</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sorted.map((item) => (
            <Card
              key={item.id}
              className={cn("gap-0 py-4 transition-opacity", item.purchased && "opacity-55")}
            >
              <CardContent className="flex flex-col gap-3 px-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <Checkbox
                      checked={item.purchased}
                      onCheckedChange={() => onTogglePurchased(item.id)}
                      className="mt-0.5"
                      aria-label="Mark purchased"
                    />
                    <div>
                      <p className={cn("text-sm font-semibold", item.purchased && "line-through")}>
                        {item.name}
                      </p>
                      <p className="text-muted-foreground text-xs">
                        {item.estimatedPrice != null ? `~${formatCurrency(item.estimatedPrice)}` : "Price unknown"}
                      </p>
                    </div>
                  </div>
                  <Badge variant="soft" className={optionBadge(PRIORITIES, item.priority)}>
                    {optionLabel(PRIORITIES, item.priority)}
                  </Badge>
                </div>

                {item.reason && (
                  <p className="text-muted-foreground text-xs leading-relaxed">{item.reason}</p>
                )}

                <div className="flex items-center gap-1 self-end">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Edit"
                    onClick={() => {
                      setEditing(item);
                      setDialogOpen(true);
                    }}
                  >
                    <PencilIcon className="size-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Delete"
                    className="text-destructive hover:text-destructive"
                    onClick={() => onDelete(item.id)}
                  >
                    <Trash2Icon className="size-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={dialogOpen}
        onOpenChange={(o) => {
          setDialogOpen(o);
          if (!o) setEditing(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit wish" : "Add to wishlist"}</DialogTitle>
            <DialogDescription>
              {editing ? "Update the details of this wish." : "Something you're planning to buy."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={onSubmit} className="flex flex-col gap-4" key={editing?.id ?? "new"}>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="wish-name">Name</Label>
              <Input id="wish-name" name="name" required defaultValue={editing?.name} placeholder="e.g. White Linen Shirt" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="wish-price">Estimated price (₹)</Label>
                <Input
                  id="wish-price"
                  name="estimatedPrice"
                  type="number"
                  min="0"
                  step="0.01"
                  defaultValue={editing?.estimatedPrice ?? ""}
                  placeholder="0"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Priority</Label>
                <Select name="priority" defaultValue={editing?.priority ?? "MEDIUM"}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PRIORITIES.map((p) => (
                      <SelectItem key={p.value} value={p.value}>
                        {p.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="wish-reason">Reason</Label>
              <Textarea id="wish-reason" name="reason" defaultValue={editing?.reason ?? ""} placeholder="Why do you want it?" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={pending}>
                {editing ? "Save changes" : "Add wish"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
