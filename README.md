# 👕 Wardrobe — Personal Wardrobe Manager

A modern, premium-quality web app for managing every clothing item you own — built for hostel life. Track condition, laundry state, wear frequency, damage, storage location, spending, and more, with a clean Apple/Notion/Linear-inspired interface.

## Features

- **Dashboard** — total items, clean/dirty/laundry counts, repair & discard flags, wardrobe value, recently added & washed, plus charts for category distribution, condition, monthly spending, and wear frequency.
- **Wardrobe** — card-based item grid with photos, search-by-anything, advanced filters (category, status, laundry state, storage, fit), sorting (condition, wear count, last washed, purchase date, price), favourites, archive, duplicate, bulk edit, and bulk delete.
- **Item tracking** — brand, colour, size, fabric, purchase details, status (New → Discard), fit, laundry status, storage location, wear/wash counters, damage tags, notes, and multiple photos per item.
- **Laundry module** — a pipeline board (Dirty → Basket → Washing → Drying → back in wardrobe) with one-tap stage transitions, per-item or bulk, and a full laundry history.
- **Analytics** — most/least worn, not worn in 90+ days, repair & discard lists, total spend, average item age, and average cost per wear.
- **Wishlist** — planned purchases with estimated price, priority, reason, and a purchased checkbox.
- **Settings** — custom categories, custom status values, light/dark/system theme, CSV export & import.
- **Reminders** — notification bell surfaces clothes overdue for a wash, items needing repair, and things you haven't worn in months.

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org) (App Router, Server Components, Server Actions, Turbopack) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 + shadcn/ui-style components (Radix primitives) |
| Database | Prisma ORM + SQLite (drop-in switch to PostgreSQL) |
| Charts | Recharts |
| Icons / toasts / themes | lucide-react · sonner · next-themes |

## Getting started

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env        # DATABASE_URL="file:./dev.db"

# 3. Create the database and generate the Prisma client
npx prisma generate
npm run db:push

# 4. Seed with sample data (15 categories, 35 items, wishlist, history)
npm run db:seed

# 5. Run it
npm run dev                  # http://localhost:3000
```

Production: `npm run build && npm start`.

### Useful scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run db:push` | Sync the Prisma schema to the database |
| `npm run db:seed` | Seed sample data (safe to re-run; skips if items exist) |
| `npm run db:studio` | Browse the database in Prisma Studio |
| `npm run lint` | ESLint |

## Switching to PostgreSQL

1. In `prisma/schema.prisma`, change the datasource `provider` to `"postgresql"`.
2. Set `DATABASE_URL` in `.env` to your Postgres connection string.
3. Run `npm run db:push` (or set up migrations with `prisma migrate dev`).

The schema is provider-agnostic — enums are string-backed and no SQLite-specific types are used.

## Project structure

```
prisma/
  schema.prisma        # Category, ClothingItem, ItemImage, LaundryLog, WearLog, WishlistItem, Setting
  seed.ts              # Sample data
src/
  app/
    page.tsx           # Dashboard
    wardrobe/          # List, new, [id] detail, [id]/edit
    laundry/           # Laundry pipeline board + history
    analytics/         # Insights & lists
    wishlist/          # Planned purchases
    settings/          # Categories, statuses, theme, backup
    actions/           # Server actions (items, laundry, wishlist, settings)
    api/export/        # CSV export route
  components/
    ui/                # shadcn-style primitives (button, card, dialog, select, …)
    layout/            # Sidebar, header, mobile nav, theme toggle
    dashboard/ wardrobe/ laundry/ wishlist/ settings/
  lib/                 # prisma client, constants, csv, reminders, types, utils
public/uploads/        # Item photos (gitignored)
```

## Architecture notes (future-ready)

- **String-backed enums** — statuses, fits, laundry states, and damage tags are plain strings validated at the UI layer, so custom values (added in Settings) need no migration. 
- **Event logs** — `WearLog` and `LaundryLog` record every wear/wash event, ready for richer analytics, AI outfit recommendations, or expense tracking.
- **Server actions + server components** — all data access lives on the server; the client only receives serialised view models (`ItemView`), keeping a clean seam for a future mobile app or cloud sync API.
- **Isolated upload handling** — images are stored on disk behind a single helper, easy to swap for S3/cloud storage.
- **CSV import/export** — doubles as the backup/restore and data-migration path.

Planned extension points: barcode/QR scanning, AI image recognition, multiple wardrobes, and cloud sync can all be added without schema rewrites.
