# Aayra Fashion and Beauty Studio — POS & Billing

PWA point-of-sale for **Aayra Fashion and Beauty Studio** (Tamilarasi), No. 5/5, Golden Complex, Kumaran Nagar Main Road, Near Bishop College, Trichy – 620017.

Billing (GST / non-GST), advance orders, WhatsApp receipts, inventory and stock ledger, expenses, coupons, birthdays, staff attendance, work allocation and tailoring **Measurements**.

## Setup
1. `npm install`
2. Create a new Supabase project used only for this shop.
3. Run `supabase_NEW_PROJECT_SETUP.sql` once in its SQL Editor.
4. Copy `.env.example` to `.env.local` and fill it in.
5. `npm run dev`

Theme: maroon and gold. Shop details are editable in Store Settings.

## Changing the logo
The shop logo ships as files in `public/`. A logo uploaded in **Settings → Shop Profile** replaces it on the login screen, sidebar, invoices and coupons; **Use default** there goes back to `public/logo.png`.

The browser tab and installed-app icons, and a separate wide logo for invoices, come only from files. To change them, replace the files below, then raise the number in `CACHE_NAME` in `public/sw.js` so installed apps fetch them. No code change is needed.

| File | Size | Used for |
| --- | --- | --- |
| `public/logo.png` | 640 × 640 | Login screen, default shop logo |
| `public/logo-print.png` (optional, not added) | about 950 × 330, dark on white | A4/A5 invoice and advance receipt, sidebar wordmark |
| `public/link-preview.jpg` | 1200 × 630, under 300 KB | Picture above bill, coupon and payment links in WhatsApp |
| `public/icon.png` and `app/icon.png` | 512 × 512 | Browser tab, installed app, and sidebar or coupon if no logo is uploaded |
| `public/icon-maskable.png` | 512 × 512, with margin | Installed app on Android |
| `public/apple-touch-icon.png` | 180 × 180 | Installed app on iPhone and iPad |
