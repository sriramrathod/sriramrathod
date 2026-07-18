"use client";

import * as React from "react";
import { ImagePlusIcon, Loader2Icon, XIcon } from "lucide-react";

import { createItem, deleteImage, updateItem } from "@/app/actions/items";
import { DAMAGES, FITS, LAUNDRY_STATUSES, STORAGES } from "@/lib/constants";
import type { ItemView } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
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

type CategoryOption = { id: string; name: string };
type StatusOption = { value: string; label: string };
type ExistingImage = { id: string; url: string };

export function ItemForm({
  categories,
  statusOptions,
  item,
  existingImages = [],
}: {
  categories: CategoryOption[];
  statusOptions: StatusOption[];
  /** When provided, the form edits this item instead of creating a new one. */
  item?: ItemView;
  existingImages?: ExistingImage[];
}) {
  const [pending, setPending] = React.useState(false);
  const [previews, setPreviews] = React.useState<string[]>([]);
  const [images, setImages] = React.useState(existingImages);
  const fileRef = React.useRef<HTMLInputElement>(null);

  function onFilesChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = [...(e.target.files ?? [])];
    previews.forEach((p) => URL.revokeObjectURL(p));
    setPreviews(files.map((f) => URL.createObjectURL(f)));
  }

  async function onRemoveExisting(imageId: string) {
    setImages((imgs) => imgs.filter((i) => i.id !== imageId));
    await deleteImage(imageId);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    const formData = new FormData(e.currentTarget);
    try {
      if (item) await updateItem(item.id, formData);
      else await createItem(formData);
    } finally {
      setPending(false);
    }
  }

  const dateValue = item?.purchaseDate ? item.purchaseDate.slice(0, 10) : "";

  return (
    <form onSubmit={onSubmit} className="grid gap-5 lg:grid-cols-3">
      <div className="flex flex-col gap-5 lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>Basic information</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" required className="sm:col-span-2">
              <Input name="name" required defaultValue={item?.name} placeholder="e.g. White Crew Neck Tee" />
            </Field>
            <Field label="Category" required>
              <Select name="categoryId" defaultValue={item?.categoryId ?? categories[0]?.id} required>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Pick a category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Brand">
              <Input name="brand" defaultValue={item?.brand ?? ""} placeholder="e.g. H&M" />
            </Field>
            <Field label="Color">
              <Input name="color" defaultValue={item?.color ?? ""} placeholder="e.g. Navy" />
            </Field>
            <Field label="Size">
              <Input name="size" defaultValue={item?.size ?? ""} placeholder="e.g. M / 32 / 9" />
            </Field>
            <Field label="Fabric">
              <Input name="fabric" defaultValue={item?.fabric ?? ""} placeholder="e.g. Cotton" />
            </Field>
            <Field label="Store">
              <Input name="store" defaultValue={item?.store ?? ""} placeholder="Where you bought it" />
            </Field>
            <Field label="Purchase date">
              <Input name="purchaseDate" type="date" defaultValue={dateValue} />
            </Field>
            <Field label="Purchase price (₹)">
              <Input name="purchasePrice" type="number" min="0" step="0.01" defaultValue={item?.purchasePrice ?? ""} placeholder="0" />
            </Field>
            <Field label="Notes" className="sm:col-span-2">
              <Textarea name="notes" defaultValue={item?.notes ?? ""} placeholder="Anything worth remembering about this item…" />
            </Field>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Condition &amp; storage</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field label="Status">
              <Select name="status" defaultValue={item?.status ?? "GOOD"}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Fit">
              <Select name="fit" defaultValue={item?.fit ?? "PERFECT"}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FITS.map((f) => (
                    <SelectItem key={f.value} value={f.value}>
                      {f.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Laundry status">
              <Select name="laundryStatus" defaultValue={item?.laundryStatus ?? "CLEAN"}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LAUNDRY_STATUSES.map((l) => (
                    <SelectItem key={l.value} value={l.value}>
                      {l.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Storage">
              <Select name="storage" defaultValue={item?.storage ?? "HOSTEL_CUPBOARD"}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STORAGES.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <div className="sm:col-span-2">
              <Label className="text-muted-foreground mb-2 text-xs uppercase tracking-wide">Damage</Label>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {DAMAGES.map((d) => (
                  <label key={d.value} className="flex cursor-pointer items-center gap-2 text-sm">
                    <Checkbox name="damages" value={d.value} defaultChecked={item?.damages.includes(d.value)} />
                    {d.label}
                  </label>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col gap-5">
        <Card>
          <CardHeader>
            <CardTitle>Photos</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {images.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {images.map((img) => (
                  <div key={img.id} className="group relative aspect-square overflow-hidden rounded-lg border">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img.url} alt="" className="size-full object-cover" />
                    <button
                      type="button"
                      onClick={() => onRemoveExisting(img.id)}
                      className="absolute top-1 right-1 flex size-5 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100"
                      aria-label="Remove photo"
                    >
                      <XIcon className="size-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className={cn(
                "text-muted-foreground hover:border-primary/50 hover:text-primary flex flex-col items-center gap-2 rounded-xl border-2 border-dashed py-8 text-sm transition-colors"
              )}
            >
              <ImagePlusIcon className="size-6" />
              Add photos
            </button>
            <input
              ref={fileRef}
              type="file"
              name="images"
              accept="image/*"
              multiple
              className="hidden"
              onChange={onFilesChange}
            />
            {previews.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {previews.map((src, i) => (
                  <div key={i} className="aspect-square overflow-hidden rounded-lg border">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" className="size-full object-cover" />
                  </div>
                ))}
              </div>
            )}
            <p className="text-muted-foreground text-xs">
              You can upload multiple photos. They are stored locally in <code>public/uploads</code>.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex flex-col gap-3">
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
              <Checkbox name="isFavorite" defaultChecked={item?.isFavorite} />
              Mark as favourite
            </label>
            <Button type="submit" disabled={pending} className="w-full">
              {pending && <Loader2Icon className="size-4 animate-spin" />}
              {item ? "Save changes" : "Add to wardrobe"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </form>
  );
}

function Field({
  label,
  required,
  className,
  children,
}: {
  label: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label className="text-muted-foreground text-xs uppercase tracking-wide">
        {label}
        {required && <span className="text-destructive">*</span>}
      </Label>
      {children}
    </div>
  );
}
