# LKNZMZD MoneyGuard v0.2.0

A local-first spending review tool: inspect a statement, validate its transactions, review possible duplicates, and identify recurring payments and unusual charges. No account login, external analytics, bank credentials or automated financial actions.

## Run locally

From the repository root, run `python -m http.server 8765 --bind 127.0.0.1` (Python 3), then open http://127.0.0.1:8765. Keep real bank statements outside the served directory and out of Git. Select **Try demo** for a synthetic German-style statement.

## Import workflow

1. Select a UTF-8 CSV or TSV with a header. Supported separators: comma, semicolon, tab; choose explicitly if auto-detection is inconclusive.
2. Confirm mappings for date, merchant/description, and signed amount or separate debit and credit. English, German and Polish common headers are suggested, not guaranteed. Arbitrary names can be mapped manually.
3. Explicitly confirm currency, date order (ISO, DMY or MDY), decimal separator and expense sign. Separate debit/credit amounts are nonnegative magnitudes, with exactly one nonzero value.
4. Map a currency column if present to validate every record. Otherwise the chosen currency is an unverified assumption. There is no conversion or mixed-currency/account reconciliation.
5. Validate and preview. An invalid record blocks analysis; correct the source or mapping instead of silently dropping it. Record numbers count nonblank CSV records (including the header), not physical lines.
6. Review possible duplicate copies. Identical normalized merchant, date and signed amount is only a possible duplicate. All remain included unless the user explicitly excludes a copy. Changing settings clears prior results and exclusions; changing exclusions invalidates prior analysis.
7. Analyze approved rows. Review totals, category suggestions, recurring candidates, estimated dates and unusually high charges.

Limits: UTF-8 files up to 2 MB, 10,000 transaction records, 100 columns, 200-character headers and merchant fields. Dates require four-digit years (1900–9998). Amounts accept up to seven integer digits and two decimals, no grouping separators, currency symbols, exponent notation, or zero-value transactions. Exports with metadata before the header or other encodings must be converted first.

Example German-style synthetic CSV:

```csv
Buchungstag;Empfänger;Betrag;Währung
31.01.2026;Demo Internet;-20,00;EUR
28.02.2026;Demo Internet;-20,00;EUR
31.03.2026;Demo Internet;-20,00;EUR
```

Select DMY, decimal comma, negative expenses and EUR.

## Analysis limitations

Recurring candidates require at least three distinct payments to one normalized merchant with consecutive intervals near weekly/monthly/annual cadence. Month/year patterns must also occupy successive calendar months/years. Estimates use UTC calendar arithmetic, preserving a stable billing day or month-end when observed. Irregular payments may be missed; multiple payments to the same merchant can prevent detection. No confirmed subscription status, contract terms or overdue balances are inferred.

Unusually high charges compare the latest debit to the median of at least three earlier debits (25% and one currency unit minimum). Transfers, credits and refunds are not reconciled; total expenses and credits refer to imported rows, not verified account cashflow or salary. Categories are merchant-keyword suggestions, not verified transaction purposes. Selected annual reductions are hypothetical and omit cancellation costs.

## Privacy

The app holds records in page memory, does not intentionally persist or transmit them, and uses no third-party runtime resources. **Clear data** or reload to discard the current import. This is not a guarantee of secure erasure from the operating system/browser; avoid shared devices and untrusted extensions. Do not commit any real financial records or put them in the web root. No bank connections, cancellations, investment advice or production data storage.

## Tests

`npm test` (Node.js 18+) runs the original analysis engine and new importer/calendar and UI controller tests without installing dependencies.

Optional browser smoke tests: install Playwright separately with `npm install --no-save --no-package-lock playwright`, install its Chromium browser with `npx playwright install chromium`, then run `npm run test:browser` with Python 3 available. Set `CHROMIUM_PATH` to an installed browser executable if needed. The smoke tests use synthetic files only.

## Static deployment

`npm run build` generates an allowlisted `dist/` directory, containing only the runtime web assets and deployment security headers. An optional GitHub-connected static deployment (such as Cloudflare Pages) can use build command `npm run build` and output directory `dist`. No backend or database is required. Hosting and custom DNS are not configured by this repository.

## Roadmap

v0.3: user-confirmed subscriptions, budgets and savings goals. v0.4: opt-in persistence and export after threat modeling. Commercial pricing remains a hypothesis, subject to validation.
