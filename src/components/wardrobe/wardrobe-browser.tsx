"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArchiveIcon,
  CheckSquareIcon,
  FilterIcon,
  SearchIcon,
  SquareIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react";

import { bulkDeleteItems, bulkUpdateItems } from "@/app/actions/items";
import { ItemCard } from "@/components/wardrobe/item-card";
import {
  FITS,
  LAUNDRY_STATUSES,
  STATUSES,
  STORAGES,
  optionLabel,
} from "@/lib/constants";
import type { ItemView } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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

type CategoryOption = { id: string; name: string };
type StatusOption = { value: string; label: string };

const SORTS: { value: string; label: string }[] = [
  { value: "newest", label: "Recently added" },
  { value: "name", label: "Name (A–Z)" },
  { value: "condition", label: "Condition" },
  { value: "wear-desc", label: "Most worn" },
  { value: "wear-asc", label: "Least worn" },
  { value: "washed", label: "Last washed" },
  { value: "purchase", label: "Purchase date" },
  { value: "price-desc", label: "Price (high → low)" },
];

const STATUS_ORDER = ["NEW", "EXCELLENT", "GOOD", "DAILY_WEAR", "OLD", "NEEDS_REPAIR", "DONATE", "DISCARD"];

const ALL = "__all__";

export function WardrobeBrowser({
  items,
  categories,
  statusOptions,
  initialQuery = "",
}: {
  items: ItemView[];
  categories: CategoryOption[];
  statusOptions: StatusOption[];
  initialQuery?: string;
}) {
  const router = useRouter();
  const [query, setQuery] = React.useState(initialQuery);
  const [category, setCategory] = React.useState(ALL);
  const [status, setStatus] = React.useState(ALL);
  const [laundry, setLaundry] = React.useState(ALL);
  const [storage, setStorage] = React.useState(ALL);
  const [fit, setFit] = React.useState(ALL);
  const [view, setView] = React.useState<"active" | "favorites" | "archived">("active");
  const [sort, setSort] = React.useState("newest");
  const [showFilters, setShowFilters] = React.useState(false);

  const [selectMode, setSelectMode] = React.useState(false);
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [bulkOpen, setBulkOpen] = React.useState(false);
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const [pending, setPending] = React.useState(false);

  React.useEffect(() => setQuery(initialQuery), [initialQuery]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    let result = items.filter((item) => {
      if (view === "archived") {
        if (!item.isArchived) return false;
      } else {
        if (item.isArchived) return false;
        if (view === "favorites" && !item.isFavorite) return false;
      }
      if (category !== ALL && item.categoryId !== category) return false;
      if (status !== ALL && item.status !== status) return false;
      if (laundry !== ALL && item.laundryStatus !== laundry) return false;
      if (storage !== ALL && item.storage !== storage) return false;
      if (fit !== ALL && item.fit !== fit) return false;
      if (q) {
        const haystack = [
          item.name, item.categoryName, item.brand, item.color, item.size,
          item.fabric, item.store, item.notes, item.status, item.laundryStatus,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const time = (d: string | null) => (d ? new Date(d).getTime() : 0);
    result = [...result];
    switch (sort) {
      case "name":
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "condition":
        result.sort((a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status));
        break;
      case "wear-desc":
        result.sort((a, b) => b.wearCount - a.wearCount);
        break;
      case "wear-asc":
        result.sort((a, b) => a.wearCount - b.wearCount);
        break;
      case "washed":
        result.sort((a, b) => time(b.lastWashedAt) - time(a.lastWashedAt));
        break;
      case "purchase":
        result.sort((a, b) => time(b.purchaseDate) - time(a.purchaseDate));
        break;
      case "price-desc":
        result.sort((a, b) => (b.purchasePrice ?? 0) - (a.purchasePrice ?? 0));
        break;
      default:
        result.sort((a, b) => time(b.createdAt) - time(a.createdAt));
    }
    return result;
  }, [items, query, category, status, laundry, storage, fit, view, sort]);

  const activeFilterCount = [category, status, laundry, storage, fit].filter((f) => f !== ALL).length;

  function toggleSelected(id: string, checked: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function exitSelectMode() {
    setSelectMode(false);
    setSelected(new Set());
  }

  async function runBulk(patch: Parameters<typeof bulkUpdateItems>[1]) {
    setPending(true);
    await bulkUpdateItems([...selected], patch);
    setPending(false);
    setBulkOpen(false);
    exitSelectMode();
    toast.success(`Updated ${selected.size} item${selected.size > 1 ? "s" : ""}`);
    router.refresh();
  }

  async function runBulkDelete() {
    setPending(true);
    await bulkDeleteItems([...selected]);
    setPending(false);
    setConfirmDelete(false);
    exitSelectMode();
    toast.success("Items deleted");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-52 flex-1">
          <SearchIcon className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, brand, color, fabric…"
            className="bg-card pl-9"
          />
        </div>

        <Select value={sort} onValueChange={setSort}>
          <SelectTrigger className="bg-card w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORTS.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          variant="outline"
          onClick={() => setShowFilters((s) => !s)}
          className={cn(activeFilterCount > 0 && "border-primary/50 text-primary")}
        >
          <FilterIcon className="size-4" />
          Filters
          {activeFilterCount > 0 && (
            <Badge className="ml-0.5 size-5 justify-center rounded-full p-0 text-[10px]">
              {activeFilterCount}
            </Badge>
          )}
        </Button>

        <Button
          variant={selectMode ? "secondary" : "outline"}
          onClick={() => (selectMode ? exitSelectMode() : setSelectMode(true))}
        >
          {selectMode ? <XIcon className="size-4" /> : <CheckSquareIcon className="size-4" />}
          {selectMode ? "Done" : "Select"}
        </Button>
      </div>

      {/* View tabs */}
      <div className="flex items-center gap-1.5">
        {(
          [
            { key: "active", label: "All" },
            { key: "favorites", label: "Favourites" },
            { key: "archived", label: "Archived" },
          ] as const
        ).map((v) => (
          <button
            key={v.key}
            onClick={() => setView(v.key)}
            className={cn(
              "rounded-full px-3 py-1 text-sm font-medium transition-colors",
              view === v.key
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            )}
          >
            {v.label}
          </button>
        ))}
        <span className="text-muted-foreground ml-auto text-sm">
          {filtered.length} item{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Filter panel */}
      {showFilters && (
        <div className="bg-card grid grid-cols-2 gap-3 rounded-xl border p-4 shadow-sm sm:grid-cols-3 lg:grid-cols-5">
          <FilterSelect label="Category" value={category} onChange={setCategory} options={[{ value: ALL, label: "All categories" }, ...categories.map((c) => ({ value: c.id, label: c.name }))]} />
          <FilterSelect label="Status" value={status} onChange={setStatus} options={[{ value: ALL, label: "All statuses" }, ...statusOptions]} />
          <FilterSelect label="Laundry" value={laundry} onChange={setLaundry} options={[{ value: ALL, label: "Any laundry state" }, ...LAUNDRY_STATUSES.map((o) => ({ value: o.value, label: o.label }))]} />
          <FilterSelect label="Storage" value={storage} onChange={setStorage} options={[{ value: ALL, label: "Anywhere" }, ...STORAGES.map((o) => ({ value: o.value, label: o.label }))]} />
          <FilterSelect label="Fit" value={fit} onChange={setFit} options={[{ value: ALL, label: "Any fit" }, ...FITS.map((o) => ({ value: o.value, label: o.label }))]} />
        </div>
      )}

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="text-muted-foreground flex flex-col items-center gap-2 rounded-xl border border-dashed py-16 text-center">
          <SearchIcon className="size-8 opacity-40" />
          <p className="text-sm font-medium">No items match</p>
          <p className="text-xs">Try adjusting your search or filters.</p>
        </div>
      ) : (
        <ItemGrid
          items={filtered}
          selectMode={selectMode}
          selected={selected}
          onSelectChange={toggleSelected}
        />
      )}

      {/* Bulk action bar */}
      {selectMode && selected.size > 0 && (
        <div className="bg-card fixed inset-x-4 bottom-20 z-40 mx-auto flex max-w-xl items-center gap-2 rounded-xl border p-2.5 shadow-2xl md:bottom-6">
          <span className="px-2 text-sm font-medium">{selected.size} selected</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              const all = new Set(filtered.map((i) => i.id));
              setSelected(selected.size === filtered.length ? new Set() : all);
            }}
          >
            <SquareIcon className="size-3.5" />
            {selected.size === filtered.length ? "Clear" : "Select all"}
          </Button>
          <div className="ml-auto flex items-center gap-1.5">
            <Button size="sm" variant="secondary" onClick={() => setBulkOpen(true)}>
              Bulk edit
            </Button>
            <Button size="sm" variant="secondary" disabled={pending} onClick={() => runBulk({ isArchived: true })}>
              <ArchiveIcon className="size-3.5" />
              Archive
            </Button>
            <Button size="sm" variant="destructive" onClick={() => setConfirmDelete(true)}>
              <Trash2Icon className="size-3.5" />
              Delete
            </Button>
          </div>
        </div>
      )}

      {/* Bulk edit dialog */}
      <BulkEditDialog
        open={bulkOpen}
        onOpenChange={setBulkOpen}
        categories={categories}
        statusOptions={statusOptions}
        pending={pending}
        count={selected.size}
        onApply={runBulk}
      />

      {/* Delete confirm */}
      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete {selected.size} item{selected.size > 1 ? "s" : ""}?</DialogTitle>
            <DialogDescription>
              This permanently removes the items, their photos, and history. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDelete(false)}>
              Cancel
            </Button>
            <Button variant="destructive" disabled={pending} onClick={runBulkDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-muted-foreground text-xs">{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function BulkEditDialog({
  open,
  onOpenChange,
  categories,
  statusOptions,
  pending,
  count,
  onApply,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  categories: CategoryOption[];
  statusOptions: StatusOption[];
  pending: boolean;
  count: number;
  onApply: (patch: { status?: string; laundryStatus?: string; storage?: string; categoryId?: string }) => void;
}) {
  const KEEP = "__keep__";
  const [status, setStatus] = React.useState(KEEP);
  const [laundry, setLaundry] = React.useState(KEEP);
  const [storage, setStorage] = React.useState(KEEP);
  const [categoryId, setCategoryId] = React.useState(KEEP);

  function apply() {
    const patch: Record<string, string> = {};
    if (status !== KEEP) patch.status = status;
    if (laundry !== KEEP) patch.laundryStatus = laundry;
    if (storage !== KEEP) patch.storage = storage;
    if (categoryId !== KEEP) patch.categoryId = categoryId;
    if (Object.keys(patch).length === 0) {
      onOpenChange(false);
      return;
    }
    onApply(patch);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Bulk edit {count} item{count > 1 ? "s" : ""}</DialogTitle>
          <DialogDescription>Only the fields you change are applied; everything else is kept.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          <FilterSelect label="Status" value={status} onChange={setStatus} options={[{ value: KEEP, label: "Keep as is" }, ...statusOptions]} />
          <FilterSelect label="Laundry" value={laundry} onChange={setLaundry} options={[{ value: KEEP, label: "Keep as is" }, ...LAUNDRY_STATUSES.map((o) => ({ value: o.value, label: o.label }))]} />
          <FilterSelect label="Storage" value={storage} onChange={setStorage} options={[{ value: KEEP, label: "Keep as is" }, ...STORAGES.map((o) => ({ value: o.value, label: o.label }))]} />
          <FilterSelect label="Category" value={categoryId} onChange={setCategoryId} options={[{ value: KEEP, label: "Keep as is" }, ...categories.map((c) => ({ value: c.id, label: c.name }))]} />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button disabled={pending} onClick={apply}>
            Apply changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ItemGrid({
  items,
  selectMode,
  selected,
  onSelectChange,
}: {
  items: ItemView[];
  selectMode: boolean;
  selected: Set<string>;
  onSelectChange: (id: string, checked: boolean) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4">
      {items.map((item) => (
        <ItemCard
          key={item.id}
          item={item}
          selectable={selectMode}
          selected={selected.has(item.id)}
          onSelectChange={(c) => onSelectChange(item.id, c)}
        />
      ))}
    </div>
  );
}
