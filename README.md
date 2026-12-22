# Pocket — personal expense tracker

Pocket is a static, browser-local MYR expense tracker built with HTML, CSS and JavaScript. The layout takes inspiration from the public [Belanje app tour](https://belanje.aizztech.com/). Pocket is independent and uses its own interface and assets.

## Run

Serve the repository root with `python3 -m http.server 8000 --bind 127.0.0.1` and open http://localhost:8000. GitHub Pages serves the root of main. Use a current browser with Web Locks and Web Crypto over HTTPS or localhost. Opening the HTML file directly is unsupported.

## Using Pocket

- **Home** shows the selected period's cash flow, wallet cards and recent transactions. The recorded balance summary uses the latest manually entered values regardless of period.
- **Accounts** keeps regular and investment accounts in separate sections. Click a card to edit its signed balance or market value and as-of date, or view transactions. Use negative amounts for money owed. Zero is a known value. Blank clears a value. Partial totals show the count of unset accounts. The investment inclusion switch is independent for Demo and My ledger and starts off.
- **Archive** hides an account with transactions or a recorded value and excludes it from totals. History is still available. Restore brings the value back. Removing an unused account requires confirmation.
- **Transactions** supports adding, editing, deleting, searching, filtering and CSV export. Enter a positive MYR amount and select its type. Income adds to income, expenses add to spending and refunds reduce spending in the selected category. Mark each leg of an internal transfer as Transfer to exclude it from income and spending. Manual valuations never create transactions.
- **Analytics and plans** show net spending by category, savings, monthly category limits and manually tracked goals. All time uses the current month for budgets.
- **More** includes theme settings, import, transaction export and full backup and restore.

## Storage, recovery and privacy

The existing `pocket-expense-tracker-v1` key holds both ledgers, plans, accounts and preferences. Old accounts start with unset balances. Older theme settings are read on migration. No bank login, backend, analytics or cloud sync is used. Browser storage and backup files are **unencrypted**. Other scripts on the same origin may have access. Avoid shared devices and keep backups private. Browser data can be cleared or lost.

Reload all open Pocket tabs after updating. New writers use an exclusive Web Lock and compare the full saved snapshot before replacing it. If another tab has changed the ledger, copy any unsaved input, choose **Reload latest data**, and repeat the intended edit. Older pages loaded before this update cannot participate in locking. If storage is full or unavailable, a failed save leaves stored records unchanged. Download a backup before clearing any data.

In **More → Backup & restore**, download the JSON file to private storage. It includes both ledgers, transactions, accounts, archived accounts, recorded values and dates, budgets, goals, theme and investment preferences. To restore, select a Pocket version 1 backup (up to 32 MiB), review the counts and timestamp, download the current backup and verify it was saved. Confirm to replace both ledgers together. Cancel to keep the current data. The SHA-256 checksum detects accidental data changes. It provides no authentication or encryption. Restore only your own trusted files. The app cannot verify that the browser completed a download.

CSV is for transaction interchange. It omits plans, account definitions, manual values and preferences. New exports use a format marker to preserve text through formula escaping. Import into a ledger with matching accounts or map unknown accounts manually.

## Statement import

Use **Import statement** from Home, Transactions or More. Select an account and statement year, then choose a CSV, TXT or selectable-text PDF or paste text. Typical CSV headings are Date, Description, Debit, Credit or Date, Description, Amount, Type. Ambiguous signs, balance-only PDF rows, unknown accounts, archived accounts and duplicate candidates require manual review. Correct incomplete rows and explicitly select the rows to keep. Every import requires final confirmation. The duplicate index groups by account, date, transaction type and sen, then compares normalized descriptions.

Review every amount, direction, date, skipped row, duplicate warning and category against the original. Statement layouts vary. Automatic extraction cannot guarantee completeness or reconcile bank balances. Scans require OCR elsewhere. Limits are 20 MiB per file, 120 PDF pages and 1,500 imported rows per batch. Files and passwords are processed locally. The self-hosted [PDF.js 6.5.438 compatibility build](https://github.com/mozilla/pdf.js/releases/tag/v6.5.438) is distributed under Apache-2.0 in vendor. No CDN is required.

## Verification

Use Node 22+ and run the following from the repository root.

- `node --test regression.test.js` runs dependency-free checks for storage conflicts, rollback, backup integrity, totals, CSV, PDF columns and duplicate indexing.
- `node browser-check.cjs` runs isolated Chrome checks with an existing Playwright installation and Chrome. Set `POCKET_PLAYWRIGHT` to the absolute path of the local Playwright package if it is outside Node's module search path. The test serves only the listed local files through request interception and uses fictional records, a generated PDF and a fresh browser context.

The runtime requires no npm packages. The application scripts are served locally under a same-origin script policy.
