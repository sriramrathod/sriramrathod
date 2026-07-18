"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import {
  CheckIcon,
  DownloadIcon,
  LaptopIcon,
  MoonIcon,
  PencilIcon,
  PlusIcon,
  SunIcon,
  Trash2Icon,
  UploadIcon,
  XIcon,
} from "lucide-react";

import { importCsv } from "@/app/actions/items";
import {
  addCustomStatus,
  createCategory,
  deleteCategory,
  removeCustomStatus,
  renameCategory,
} from "@/app/actions/settings";
import { STATUSES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

// ---- Theme ----------------------------------------------------------------

export function ThemePanel() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const options = [
    { value: "light", label: "Light", icon: SunIcon },
    { value: "dark", label: "Dark", icon: MoonIcon },
    { value: "system", label: "System", icon: LaptopIcon },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Appearance</CardTitle>
        <CardDescription>Choose how the app looks.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-2.5">
          {options.map((o) => {
            const selected = mounted && theme === o.value;
            return (
              <button
                key={o.value}
                onClick={() => setTheme(o.value)}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-xl border p-4 text-sm font-medium transition-all",
                  selected
                    ? "border-primary bg-primary/5 text-primary shadow-sm"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
              >
                <o.icon className="size-5" />
                {o.label}
                {selected && <CheckIcon className="size-3.5" />}
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

// ---- Categories -----------------------------------------------------------

export function CategoriesPanel({
  categories,
}: {
  categories: { id: string; name: string; isDefault: boolean; itemCount: number }[];
}) {
  const router = useRouter();
  const [adding, setAdding] = React.useState("");
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editName, setEditName] = React.useState("");
  const [pending, setPending] = React.useState(false);

  async function onAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!adding.trim()) return;
    setPending(true);
    const formData = new FormData();
    formData.set("name", adding);
    const result = await createCategory(formData);
    setPending(false);
    if (result.error) toast.error(result.error);
    else {
      toast.success(`Category "${adding.trim()}" added`);
      setAdding("");
      router.refresh();
    }
  }

  async function onRename(id: string) {
    setPending(true);
    const result = await renameCategory(id, editName);
    setPending(false);
    if (result.error) toast.error(result.error);
    else {
      setEditingId(null);
      router.refresh();
    }
  }

  async function onDelete(id: string, name: string) {
    setPending(true);
    const result = await deleteCategory(id);
    setPending(false);
    if (result.error) toast.error(result.error);
    else {
      toast.success(`Category "${name}" deleted`);
      router.refresh();
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Categories</CardTitle>
        <CardDescription>
          Add your own categories or rename existing ones. Categories with items can't be deleted.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <form onSubmit={onAdd} className="flex gap-2">
          <Input
            value={adding}
            onChange={(e) => setAdding(e.target.value)}
            placeholder="New category name…"
          />
          <Button type="submit" disabled={pending || !adding.trim()}>
            <PlusIcon className="size-4" />
            Add
          </Button>
        </form>

        <ul className="flex flex-col">
          {categories.map((cat) => (
            <li
              key={cat.id}
              className="flex items-center gap-2 border-b py-2 last:border-b-0"
            >
              {editingId === cat.id ? (
                <>
                  <Input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="h-8"
                    autoFocus
                  />
                  <Button size="icon-sm" variant="secondary" disabled={pending} onClick={() => onRename(cat.id)} aria-label="Save">
                    <CheckIcon className="size-3.5" />
                  </Button>
                  <Button size="icon-sm" variant="ghost" onClick={() => setEditingId(null)} aria-label="Cancel">
                    <XIcon className="size-3.5" />
                  </Button>
                </>
              ) : (
                <>
                  <span className="flex-1 text-sm font-medium">{cat.name}</span>
                  <Badge variant="secondary" className="tabular-nums">
                    {cat.itemCount} item{cat.itemCount !== 1 ? "s" : ""}
                  </Badge>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Rename ${cat.name}`}
                    onClick={() => {
                      setEditingId(cat.id);
                      setEditName(cat.name);
                    }}
                  >
                    <PencilIcon className="size-3.5" />
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Delete ${cat.name}`}
                    className="text-destructive hover:text-destructive"
                    disabled={cat.itemCount > 0 || pending}
                    onClick={() => onDelete(cat.id, cat.name)}
                  >
                    <Trash2Icon className="size-3.5" />
                  </Button>
                </>
              )}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

// ---- Status values --------------------------------------------------------

export function StatusesPanel({ customStatuses }: { customStatuses: string[] }) {
  const router = useRouter();
  const [name, setName] = React.useState("");
  const [pending, setPending] = React.useState(false);

  async function onAdd(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    const formData = new FormData();
    formData.set("name", name);
    const result = await addCustomStatus(formData);
    setPending(false);
    if (result.error) toast.error(result.error);
    else {
      toast.success("Status added");
      setName("");
      router.refresh();
    }
  }

  async function onRemove(value: string) {
    setPending(true);
    const result = await removeCustomStatus(value);
    setPending(false);
    if (result.error) toast.error(result.error);
    else {
      toast.success("Status removed");
      router.refresh();
    }
  }

  const pretty = (v: string) =>
    v.toLowerCase().split("_").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

  return (
    <Card>
      <CardHeader>
        <CardTitle>Status values</CardTitle>
        <CardDescription>
          Built-in statuses are always available; add custom ones for your own workflow.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-1.5">
          {STATUSES.map((s) => (
            <Badge key={s.value} variant="soft" className={s.badge}>
              {s.label}
            </Badge>
          ))}
          {customStatuses.map((s) => (
            <Badge key={s} variant="secondary" className="gap-1 pr-1">
              {pretty(s)}
              <button
                onClick={() => onRemove(s)}
                disabled={pending}
                aria-label={`Remove ${pretty(s)}`}
                className="hover:bg-foreground/10 rounded-full p-0.5 transition-colors"
              >
                <XIcon className="size-3" />
              </button>
            </Badge>
          ))}
        </div>
        <form onSubmit={onAdd} className="flex gap-2">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="New status, e.g. Lent Out"
          />
          <Button type="submit" disabled={pending || !name.trim()}>
            <PlusIcon className="size-4" />
            Add
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

// ---- Backup & restore -----------------------------------------------------

export function BackupPanel() {
  const router = useRouter();
  const fileRef = React.useRef<HTMLInputElement>(null);
  const [importing, setImporting] = React.useState(false);

  async function onImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    const formData = new FormData();
    formData.set("file", file);
    const result = await importCsv(formData);
    setImporting(false);
    e.target.value = "";
    if (result.error) toast.error(result.error);
    else {
      toast.success(`Imported ${result.imported} item${result.imported !== 1 ? "s" : ""}`);
      router.refresh();
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Backup &amp; restore</CardTitle>
        <CardDescription>
          Export your whole wardrobe as CSV, or import items from a previous export.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2.5">
        <Button asChild variant="outline">
          <a href="/api/export" download>
            <DownloadIcon className="size-4" />
            Export CSV
          </a>
        </Button>
        <Button variant="outline" disabled={importing} onClick={() => fileRef.current?.click()}>
          <UploadIcon className="size-4" />
          {importing ? "Importing…" : "Import CSV"}
        </Button>
        <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" onChange={onImport} />
        <p className="text-muted-foreground w-full text-xs">
          Imports add items — they never overwrite existing ones. Unknown categories are created automatically.
        </p>
      </CardContent>
    </Card>
  );
}
