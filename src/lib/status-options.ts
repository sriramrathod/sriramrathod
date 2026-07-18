import { prisma } from "@/lib/prisma";
import { STATUSES, optionLabel } from "@/lib/constants";

/** Built-in statuses plus any custom ones added in Settings. */
export async function getStatusOptions(): Promise<{ value: string; label: string }[]> {
  const setting = await prisma.setting.findUnique({ where: { key: "customStatuses" } });
  let custom: string[] = [];
  if (setting) {
    try {
      const parsed = JSON.parse(setting.value);
      custom = Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === "string") : [];
    } catch {
      custom = [];
    }
  }
  return [
    ...STATUSES.map((s) => ({ value: s.value, label: s.label })),
    ...custom.map((value) => ({ value, label: optionLabel(STATUSES, value) })),
  ];
}
