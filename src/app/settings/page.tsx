import type { Metadata } from "next";

import { prisma } from "@/lib/prisma";
import {
  BackupPanel,
  CategoriesPanel,
  StatusesPanel,
  ThemePanel,
} from "@/components/settings/settings-panels";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const [categories, customStatusesSetting] = await Promise.all([
    prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { items: true } } },
    }),
    prisma.setting.findUnique({ where: { key: "customStatuses" } }),
  ]);

  let customStatuses: string[] = [];
  if (customStatusesSetting) {
    try {
      const parsed = JSON.parse(customStatusesSetting.value);
      customStatuses = Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === "string") : [];
    } catch {
      customStatuses = [];
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-muted-foreground text-sm">Make the app yours.</p>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className="flex flex-col gap-5">
          <ThemePanel />
          <StatusesPanel customStatuses={customStatuses} />
          <BackupPanel />
        </div>
        <CategoriesPanel
          categories={categories.map((c) => ({
            id: c.id,
            name: c.name,
            isDefault: c.isDefault,
            itemCount: c._count.items,
          }))}
        />
      </div>
    </div>
  );
}
