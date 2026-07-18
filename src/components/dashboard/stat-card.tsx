import Link from "next/link";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "default",
  href,
  hint,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: "default" | "success" | "warning" | "danger" | "info";
  href?: string;
  hint?: string;
}) {
  const tones: Record<string, string> = {
    default: "bg-primary/10 text-primary",
    success: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
    warning: "bg-amber-500/12 text-amber-600 dark:text-amber-400",
    danger: "bg-rose-500/12 text-rose-600 dark:text-rose-400",
    info: "bg-sky-500/12 text-sky-600 dark:text-sky-400",
  };

  const body = (
    <div
      className={cn(
        "bg-card flex items-center gap-3.5 rounded-xl border p-4 shadow-sm transition-all duration-200",
        href && "hover:-translate-y-0.5 hover:shadow-md"
      )}
    >
      <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-lg", tones[tone])}>
        <Icon className="size-5" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-xl font-semibold tracking-tight tabular-nums">{value}</p>
        <p className="text-muted-foreground truncate text-xs">{label}</p>
        {hint && <p className="text-muted-foreground/70 truncate text-[11px]">{hint}</p>}
      </div>
    </div>
  );

  return href ? <Link href={href}>{body}</Link> : body;
}
