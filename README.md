# Tally: business revenue tracker

Next.js 14 (App Router) revenue, expense and profit tracker. No backend or database needed: data is stored in the browser (localStorage).

## Run it

    npm install
    npm run dev

Open http://localhost:3000. Requires Node 18.17 or newer.

Production build: `npm run build && npm start`

## What's inside

- Dashboard: revenue, expenses, net profit and margin with period comparison, monthly chart, category breakdown, top clients, outstanding invoices.
- Transactions: add, edit, delete, search, filter, sort, paginate, export to CSV.
- Settings: business name, currency, JSON backup and restore, reset.

## Structure

    app/            pages (dashboard, transactions, settings) and global styles
    components/     UI pieces and the data provider (StoreProvider)
    lib/analytics   all the calculations
    lib/storage     the ONLY file that reads/writes data
    lib/data        categories and demo-data generator

## Adding a real backend later

Replace `loadData` and `saveData` in `lib/storage.js` with `fetch` calls to Next.js route handlers (`app/api/transactions/route.js`) backed by a database such as Postgres or SQLite via Prisma, and add authentication (for example Auth.js). The rest of the app does not need to change.
