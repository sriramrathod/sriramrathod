"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BellIcon, PlusIcon, SearchIcon, ShirtIcon, SparklesIcon, WrenchIcon, WashingMachineIcon } from "lucide-react";

import type { Reminder } from "@/lib/reminders";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/layout/theme-toggle";

const REMINDER_ICONS: Record<Reminder["type"], React.ElementType> = {
  wash: WashingMachineIcon,
  repair: WrenchIcon,
  unworn: SparklesIcon,
  laundry: WashingMachineIcon,
};

export function Header({ reminders }: { reminders: Reminder[] }) {
  const router = useRouter();
  const [query, setQuery] = React.useState("");

  function onSearch(e: React.FormEvent) {
    e.preventDefault();
    router.push(query.trim() ? `/wardrobe?q=${encodeURIComponent(query.trim())}` : "/wardrobe");
  }

  return (
    <header className="bg-background/85 sticky top-0 z-30 flex items-center gap-3 border-b px-4 py-3 backdrop-blur-md md:px-8">
      <Link href="/" className="flex items-center gap-2 md:hidden">
        <span className="bg-primary text-primary-foreground flex size-7 items-center justify-center rounded-md">
          <ShirtIcon className="size-4" />
        </span>
      </Link>

      <form onSubmit={onSearch} className="relative max-w-md flex-1">
        <SearchIcon className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search your wardrobe…"
          className="bg-card pl-9"
        />
      </form>

      <div className="ml-auto flex items-center gap-1.5">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Notifications" className="relative">
              <BellIcon className="size-4" />
              {reminders.length > 0 && (
                <span className="bg-destructive absolute top-1.5 right-1.5 size-2 rounded-full" />
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80 p-0">
            <div className="px-4 py-3">
              <p className="text-sm font-semibold">Reminders</p>
              <p className="text-muted-foreground text-xs">
                {reminders.length === 0 ? "You're all caught up." : `${reminders.length} thing${reminders.length > 1 ? "s" : ""} need attention`}
              </p>
            </div>
            <Separator />
            <div className="max-h-80 overflow-y-auto p-1.5">
              {reminders.length === 0 ? (
                <p className="text-muted-foreground px-3 py-6 text-center text-sm">
                  Nothing needs attention right now.
                </p>
              ) : (
                reminders.map((r) => {
                  const Icon = REMINDER_ICONS[r.type];
                  return (
                    <Link
                      key={r.id}
                      href={r.href}
                      className="hover:bg-accent flex items-start gap-3 rounded-lg px-3 py-2.5 transition-colors"
                    >
                      <span className="bg-muted text-muted-foreground mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md">
                        <Icon className="size-3.5" />
                      </span>
                      <span>
                        <span className="block text-sm font-medium leading-snug">{r.title}</span>
                        <span className="text-muted-foreground block text-xs leading-snug">{r.detail}</span>
                      </span>
                    </Link>
                  );
                })
              )}
            </div>
          </PopoverContent>
        </Popover>

        <ThemeToggle />

        <Button asChild size="sm" className="ml-1 hidden sm:inline-flex">
          <Link href="/wardrobe/new">
            <PlusIcon className="size-4" />
            Add Item
          </Link>
        </Button>
        <Button asChild size="icon" className="ml-1 sm:hidden" aria-label="Add item">
          <Link href="/wardrobe/new">
            <PlusIcon className="size-4" />
          </Link>
        </Button>
      </div>
    </header>
  );
}
