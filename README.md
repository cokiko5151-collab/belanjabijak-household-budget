[![make.fun bounty](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/c/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/cokiko5151-collab/belanjabijak-household-budget/rank.svg)](https://make.fun/c/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/cokiko5151-collab/belanjabijak-household-budget/reward.svg)](https://make.fun/c/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

# BelanjaBijak — Household Budget Site

An entry for the [make.fun](https://make.fun) bounty **Best Household Budget Site**.

BelanjaBijak is a complete household budget site in Bahasa Indonesia for the Mahesa family. It runs entirely from static files — no build step, no network requests — and every control on every page works:

- **Dashboard** — November 2026 income vs expenses, remaining budget, per-category budget bars with amber/red warnings past 80%/100%, spending pie, recent transactions.
- **Transaksi** — full transaction list, a working add-transaction form with keyword auto-category (e.g. "grab" → Transportasi, "indomaret" → Belanja), delete, and CSV export.
- **Anggaran** — editable monthly budget limit per category; edits update the dashboard immediately.
- **Grafik** — hand-rolled SVG charts: expenses per category (pie and bar) and a 6-month income vs expense trend.
- **Tujuan** — savings goals (emergency fund, family holiday, house deposit) with progress bars and a working add-to-goal control.

Data is preloaded with a realistic sample month (salary, groceries, transport, utilities, school fees, eating out) and persists in localStorage.

## Run it

```sh
node serve.ts        # serves app/ at http://localhost:8080
```

or open `app/index.html` in a browser.

## Hand-in

```sh
node main.ts         # copies app/ + screenshots/ to the output dir and writes dossier.json
```

Built with an AI coding agent; transcripts are bundled with the make.fun submission.
