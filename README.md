# Pocket — personal expense tracker

A responsive MYR expense tracker built with HTML, CSS and vanilla JavaScript. Statement import uses a self-hosted PDF.js reader. The card-first mobile layout is inspired by the public [Belanje app tour](https://belanje.aizztech.com/); Pocket is an independent project with its own name, UI implementation and assets.

## What's included

- Home: period cash flow, selectable account cards, quick entry and recent activity.
- Transactions: add, edit, delete, search, account/type filters, month selection and CSV export.
- Statement import: local CSV, text-based PDF (including password protection), and pasted transaction text; editable review, duplicate warnings, category suggestions, manual rows, and explicit confirmation.
- Accounts: cash flow by payment account (not a bank balance).
- Analytics: spending by category, income, net savings and savings rate.
- Goals & Budgets: manually tracked savings goals and monthly category limits.
- More: light/dark appearance and full transaction CSV export.

**Demo** uses fictional records and plans; **My ledger** is separate. Amounts are positive MYR values. Internal transfers are excluded from income/spending; refunds reduce spending. The v1 transaction storage key and records are unchanged. Plans are stored separately for each mode in the same local ledger.

All data stays in browser localStorage; it is not encrypted, synchronized, or stored in the repository. CSV export covers transactions, not plans. No bank login, tracking, backend, or bank synchronization. The only third-party code is the self-hosted [PDF.js 6.5.438](https://github.com/mozilla/pdf.js/releases/tag/v6.5.438) compatibility build (Apache-2.0, see `vendor/LICENSE`); no external script/CDN requests are required. Account cards show recorded net income minus spending, not balances or reconciled transfers.

## Importing bank statements

Open Home → Import statement, or Transactions → Import statement. Select the account, statement year, and a file. PDF passwords are used only in memory; no statement file or password is stored. Review all extracted rows before importing. CSV headers can be Date, Description, Debit, Credit or Date, Description, Amount, Type; use CSV for layouts the PDF parser cannot recognize. For ambiguous amounts or dates, edit the row manually. Duplicate candidates are unselected by default; account/date/type/amount and description are compared. Suggested categories and transfer classifications require review.

PDF parsing is best-effort for selectable-text statements; scanned PDFs require OCR elsewhere or CSV/text. It does not reconcile opening/closing balances or guarantee that every transaction is extracted. Compare count and debit/credit totals to the original; bank-specific layouts require verification. A maximum of 20 MB, 120 PDF pages and 1,500 rows per import is supported.

## Run locally

```sh
python3 -m http.server 8000
```

Open http://localhost:8000 from the repository directory. GitHub Pages source: `main` branch, `/ (root)`.
