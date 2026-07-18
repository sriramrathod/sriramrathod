"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3Icon,
  HeartIcon,
  LayoutDashboardIcon,
  SettingsIcon,
  ShirtIcon,
  WashingMachineIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboardIcon },
  { href: "/wardrobe", label: "Wardrobe", icon: ShirtIcon },
  { href: "/laundry", label: "Laundry", icon: WashingMachineIcon },
  { href: "/analytics", label: "Analytics", icon: BarChart3Icon },
  { href: "/wishlist", label: "Wishlist", icon: HeartIcon },
  { href: "/settings", label: "Settings", icon: SettingsIcon },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}

/** Desktop sidebar — hidden on small screens. */
export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="bg-sidebar text-sidebar-foreground fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r md:flex">
      <Link href="/" className="flex items-center gap-2.5 px-5 py-5">
        <span className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-lg shadow-sm">
          <ShirtIcon className="size-4.5" />
        </span>
        <div className="leading-tight">
          <div className="text-sm font-semibold tracking-tight">Wardrobe</div>
          <div className="text-muted-foreground text-xs">Personal manager</div>
        </div>
      </Link>

      <nav className="flex flex-1 flex-col gap-1 px-3 py-2">
        {NAV_ITEMS.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              <item.icon className="size-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="text-muted-foreground border-t px-5 py-4 text-xs">
        Hostel wardrobe, organised.
      </div>
    </aside>
  );
}

/** Bottom tab bar — mobile only. */
export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="bg-card/95 fixed inset-x-0 bottom-0 z-40 flex items-stretch justify-around border-t backdrop-blur-md md:hidden">
      {NAV_ITEMS.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-medium transition-colors",
              active ? "text-primary" : "text-muted-foreground"
            )}
          >
            <item.icon className="size-5" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
