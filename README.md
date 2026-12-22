# Pocket — personal expense tracker

A dependency-free, responsive MYR expense dashboard, built with HTML, CSS and vanilla JavaScript. Includes income, spending (net of refunds), savings, category breakdown, month/account/type filters, add/edit/delete, and CSV export.

## Usage

Open the GitHub Pages URL. **Demo** is an isolated fictional ledger, while **My ledger** starts empty. Amounts are positive MYR values. Internal transfers (including card repayments or wallet top-ups) do not count as spending or income. Refunds reduce spending. Data is stored in the current browser's localStorage, not in this repository or on a server. It is not encrypted or synced across devices; export CSV to keep a copy. No banking credentials, analytics, external scripts, or financial APIs are used.

## Run locally

```sh
python3 -m http.server 8000
```

Open http://localhost:8000 from the repository directory. GitHub Pages publishing source: `main` branch and `/ (root)`.

## Scope

Prototype only: manual entry and isolated demo data. No account balance reconciliation, user login, bank sync, backend, or automatic importing.
