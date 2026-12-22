# Pocket — personal expense tracker

A dependency-free, responsive MYR expense tracker built with HTML, CSS and vanilla JavaScript. The card-first mobile layout is inspired by the public [Belanje app tour](https://belanje.aizztech.com/); Pocket is an independent project with its own name, UI implementation and assets.

## What's included

- Home: period cash flow, selectable account cards, quick entry and recent activity.
- Transactions: add, edit, delete, search, account/type filters, month selection and CSV export.
- Accounts: cash flow by payment account (not a bank balance).
- Analytics: spending by category, income, net savings and savings rate.
- Goals & Budgets: manually tracked savings goals and monthly category limits.
- More: light/dark appearance and full transaction CSV export.

**Demo** uses fictional records and plans; **My ledger** is separate. Amounts are positive MYR values. Internal transfers are excluded from income/spending; refunds reduce spending. The v1 transaction storage key and records are unchanged. Plans are stored separately for each mode in the same local ledger.

All data stays in browser localStorage; it is not encrypted, synchronized, or stored in the repository. CSV export covers transactions, not plans. No bank login, third-party scripts, tracking, backend, or bank synchronization. Account cards show recorded net income minus spending, not balances or reconciled transfers.

## Run locally

```sh
python3 -m http.server 8000
```

Open http://localhost:8000 from the repository directory. GitHub Pages source: `main` branch, `/ (root)`.
