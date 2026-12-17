# LKNZMZD MoneyGuard v0.1.0

Local-first spending review from manual CSV records. No accounts, bank credentials, external libraries, analytics, network API or automatic financial actions.

## Run

With Python 3 installed, run `python -m http.server 8765 --bind 127.0.0.1` from the repository root and open http://127.0.0.1:8765. Do not place bank statements in this directory (the local server exposes files in it). Choose a CSV from a separate private folder or load the synthetic demo. With Node.js installed, run `node tests/engine.test.mjs`.

CSV header: `date,merchant,amount`. Dates YYYY-MM-DD, decimal point, negative expenses / positive credits, one selected currency for all rows, maximum 10,000 records / 2 MB. No currency conversion. Exact normalized merchant grouping; no automatic deduplication. Possible duplicates are retained and flagged. Transfers/refunds are not reconciled; totals describe imports, not verified account cashflow.

Recurring candidates require at least three distinct payments, all intervals within weekly/monthly/annual tolerance. Next date uses fixed approximate intervals; overdue estimates are not proof of cancellation. Unusual amounts compare latest debit to the median of at least three earlier debits (25% and one currency unit minimum). Selected annual reduction is hypothetical, not guaranteed. Unused subscriptions cannot be inferred from payments alone.

## Privacy and limitations

Records are held in browser memory, never deliberately persisted or transmitted by this app; reload or clear to discard. Do not use shared/untrusted devices or browser extensions. No authentication or production hosting configured. Keep real records outside Git and the local web root. No automated cancellations or payments. Not a banking service.

## Roadmap

v0.2: configurable statement mappings and reviewable duplicate detection, calendar-aware renewal estimates, data quality indicators. v0.3: user-confirmed subscriptions, budgets and savings goals. v0.4: opt-in secure persistence and export after threat modeling. Commercial pricing remains a hypothesis, subject to validation.
