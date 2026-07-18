"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowRightIcon,
  CheckCircle2Icon,
  ShirtIcon,
  ShoppingBasketIcon,
  SunIcon,
  WashingMachineIcon,
} from "lucide-react";

import { applyLaundryAction, type LaundryAction } from "@/app/actions/laundry";
import type { ItemView } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";

type Stage = {
  key: string;
  title: string;
  description: string;
  icon: React.ElementType;
  accent: string;
  statuses: string[];
  actions: { action: LaundryAction; label: string; primary?: boolean }[];
};

const STAGES: Stage[] = [
  {
    key: "dirty",
    title: "Dirty",
    description: "Worn and waiting",
    icon: ShirtIcon,
    accent: "text-rose-500",
    statuses: ["DIRTY"],
    actions: [{ action: "TO_BASKET", label: "Move to basket", primary: true }],
  },
  {
    key: "basket",
    title: "Laundry basket",
    description: "Ready for a wash cycle",
    icon: ShoppingBasketIcon,
    accent: "text-orange-500",
    statuses: ["IN_BASKET"],
    actions: [{ action: "WASHING", label: "Start washing", primary: true }],
  },
  {
    key: "washing",
    title: "Washing",
    description: "In the machine",
    icon: WashingMachineIcon,
    accent: "text-sky-500",
    statuses: ["WASHING"],
    actions: [
      { action: "WASHED", label: "Mark washed", primary: true },
      { action: "DRYING", label: "Drying" },
    ],
  },
  {
    key: "drying",
    title: "Drying",
    description: "On the line",
    icon: SunIcon,
    accent: "text-amber-500",
    statuses: ["DRYING"],
    actions: [
      { action: "FOLDED", label: "Mark folded", primary: true },
      { action: "IRONED", label: "Ironed" },
      { action: "BACK_IN_WARDROBE", label: "Back in wardrobe" },
    ],
  },
];

export function LaundryBoard({ items }: { items: ItemView[] }) {
  const router = useRouter();
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [pending, setPending] = React.useState(false);

  function toggle(id: string, checked: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  async function run(ids: string[], action: LaundryAction, label: string) {
    if (ids.length === 0) return;
    setPending(true);
    await applyLaundryAction(ids, action);
    setPending(false);
    setSelected((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => next.delete(id));
      return next;
    });
    toast.success(`${label}: ${ids.length} item${ids.length > 1 ? "s" : ""}`);
    router.refresh();
  }

  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
      {STAGES.map((stage) => {
        const stageItems = items.filter((i) => stage.statuses.includes(i.laundryStatus));
        const stageSelected = stageItems.filter((i) => selected.has(i.id)).map((i) => i.id);
        const targets = stageSelected.length > 0 ? stageSelected : stageItems.map((i) => i.id);

        return (
          <Card key={stage.key} className="gap-3">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <stage.icon className={cn("size-4.5", stage.accent)} />
                {stage.title}
                <span className="text-muted-foreground ml-auto text-sm font-normal tabular-nums">
                  {stageItems.length}
                </span>
              </CardTitle>
              <CardDescription>{stage.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col gap-3">
              {stageItems.length === 0 ? (
                <div className="text-muted-foreground/60 flex flex-1 flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed py-8 text-center text-xs">
                  <CheckCircle2Icon className="size-5" />
                  Nothing here
                </div>
              ) : (
                <ul className="flex flex-col gap-1">
                  {stageItems.map((item) => (
                    <li key={item.id}>
                      <label className="hover:bg-accent flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 transition-colors">
                        <Checkbox
                          checked={selected.has(item.id)}
                          onCheckedChange={(c) => toggle(item.id, c === true)}
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">{item.name}</span>
                          <span className="text-muted-foreground block text-xs">{item.categoryName}</span>
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
              )}

              {stageItems.length > 0 && (
                <div className="mt-auto flex flex-col gap-1.5">
                  {stage.actions.map((a) => (
                    <Button
                      key={a.action}
                      size="sm"
                      variant={a.primary ? "default" : "outline"}
                      disabled={pending}
                      onClick={() => run(targets, a.action, a.label)}
                      className="justify-between"
                    >
                      {a.label}
                      <ArrowRightIcon className="size-3.5" />
                    </Button>
                  ))}
                  <p className="text-muted-foreground text-center text-[11px]">
                    {stageSelected.length > 0
                      ? `Applies to ${stageSelected.length} selected`
                      : `Applies to all ${stageItems.length}`}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
