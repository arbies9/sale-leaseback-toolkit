# Sale-Leaseback Toolkit

An investor-side workflow for structuring **residential sale-leaseback** transactions: model the economics, run a state-aware compliance checklist, and generate starter contract templates.

> ⚠️ **Not legal, financial, or tax advice.** This is software for analysis and document drafting. Every output must be reviewed by a licensed real estate attorney in the deal's jurisdiction before being relied upon.

---

## What it does

Three integrated modules sharing one persisted deal record:

1. **Deal Analyzer** — full financial projection over a configurable hold period.
   - Investor side: cap rate, year-1 cash-on-cash, DSCR, IRR, equity multiple, total profit, year-by-year P&L
   - Homeowner side: net cash at closing, equity gap vs. an open-market sale, total rent obligation vs. market, buyback option NPV
   - Fairness score (0–100) calibrated against published equity-purchaser cases — flags below-market purchase price, above-market rent, excessive escalators, weak equity capture, and short-sale arm's-length conflicts

2. **Compliance Engine** — encoded ruleset by state:
   - **California** — Home Equity Sales Contract Act (Cal. Civ. Code §§1695–1695.17)
   - **Minnesota** — Foreclosure Reconveyance Act (Minn. Stat. §§325N.01–325N.18)
   - **Maryland** — Protection of Homeowners in Foreclosure Act (PHIFA)
   - **New York** — Home Equity Theft Prevention Act §265-a
   - **Georgia** — FBPA foreclosure-rescue protections
   - **Federal floor** — MARS Rule (12 CFR §1015, Regulation O)

   Triggers are conditional on whether the seller is in default / foreclosure; the checklist re-filters automatically.

3. **Document Generator** — auto-filled starter templates rendered from the same deal record:
   - Equity Purchase Agreement (with state-specific Notice of Right to Cancel)
   - Stand-alone Notice of Cancellation
   - Residential Lease (concurrent leaseback)
   - Option to Repurchase
   - Required Disclosure Statement (plain-language)
   - Hardship Letter (short-sale lender package)

   Each document is downloadable as `.txt` or copy-paste ready.

---

## Tech stack

| Layer        | Choice                                  |
|--------------|-----------------------------------------|
| Framework    | Next.js 14 (App Router)                 |
| Language     | TypeScript (strict mode)                |
| Styling      | Tailwind CSS                            |
| Charts       | Recharts                                |
| Persistence  | Browser `localStorage` (no backend)     |
| Tests        | Node built-in test runner (`node --test`) |

All deal data stays in the user's browser. No backend, no database, no telemetry — drop it on Vercel / Netlify / Cloudflare Pages as a static SPA.

---

## Project layout

```
sale-leaseback-toolkit/
├── app/
│   ├── analyzer/page.tsx        # Deal analyzer screen
│   ├── compliance/page.tsx      # State-aware checklist
│   ├── documents/page.tsx       # Template generator
│   ├── globals.css              # Tailwind + small design tokens
│   ├── layout.tsx               # Root layout + nav + disclaimer
│   └── page.tsx                 # Landing / dashboard
├── components/
│   ├── FairnessBadge.tsx
│   ├── InputField.tsx           # Currency / percent / select / toggle inputs
│   ├── MetricCard.tsx
│   └── Nav.tsx
├── lib/
│   ├── calculations.ts          # IRR, NPV, amortization, fairness scoring
│   ├── dealStore.ts             # useDeal() hook + localStorage persistence
│   ├── states.ts                # Encoded state compliance ruleset
│   ├── templates.ts             # Contract templates
│   ├── types.ts                 # Shared TypeScript types
│   └── __tests__/
│       └── calculations.test.mjs # Pure-JS unit tests (node --test)
├── next.config.js
├── package.json
├── postcss.config.js
├── tailwind.config.ts
└── tsconfig.json
```

---

## Getting started

```bash
# 1. Install
npm install

# 2. Dev server
npm run dev          # http://localhost:3000

# 3. Type-check
npm run typecheck

# 4. Unit tests (verifies financial math)
npm test

# 5. Production build
npm run build
npm start
```

Node 18.17+ required.

---

## How the math works

All calculations live in `lib/calculations.ts` and are pure functions over a single `DealInputs` record.

- **Amortization** — standard fixed-rate monthly payment formula. `loanBalanceAfter(...)` returns the principal balance at any point in the schedule.
- **IRR** — Newton-Raphson with bisection fallback, runs against an annual cash-flow series (negative cash invested in year 0, operating cash flow in years 1..n-1, operating cash flow plus net sale proceeds in the exit year).
- **Cap rate** — year-1 NOI / purchase price.
- **Cash-on-cash** — year-1 cash flow / cash invested (down payment + closing costs).
- **DSCR** — year-1 NOI / annual debt service.
- **Equity multiple** — total cash returned (operating + exit) / cash invested.
- **Homeowner equity gap** — what they net here vs. an open-market sale at appraised value less ~6% costs.
- **Fairness scoring** — additive penalties for (1) purchase price below thresholds of market value, (2) rent above market, (3) high escalators, (4) absence or pricing of buyback option, (5) low equity capture ratio, (6) short-sale conflicts.

Tests in `lib/__tests__/calculations.test.mjs` verify these against known textbook values (e.g., a $300k / 30yr / 7% loan has a $1,995.91 monthly payment; a 5-year doubling yields a 14.87% IRR).

---

## Adding a new state

1. Open `lib/states.ts`.
2. Add an entry to `STATE_RULES` with the statute citation, cancellation window, trigger description, and a list of `ComplianceRule` objects.
3. Add the state code to the `STATE_OPTIONS` array in `app/analyzer/page.tsx` (the compliance page picks them up automatically).
4. Templates in `lib/templates.ts` will automatically reference the new state's statute name and rescission window.

Currently modeled: CA, MN, MD, NY, GA, OTHER. Variants not yet modeled but on the roadmap: NC, NV, IL, RI, MA, WA.

---

## Roadmap

Out of scope for this MVP, candidate v0.2+ features:

- AVM and rent-comp pulls (HouseCanary / Quantarium / RentCast wrappers)
- Pre-foreclosure / NOD lead-list ingestion
- DOCX / PDF document export (currently plain text)
- E-signature integration (DocuSign, Dropbox Sign)
- LLC entity selection, asset-protection notes
- Tax-side modeling (depreciation, 1031 eligibility, COD income on short-sale shortfall)
- Buyback option valuation as a real option (Black-Scholes / binomial), not just NPV
- Optional multi-tenant backend with attorney-review workflow

---

## Caveats and known limits

- **Vacancy is folded into the operating-expense ratio** for MVP simplicity. If you want to model vacancy separately, split it out in `projectInvestor()`.
- **Rent escalator is uncapped.** Many state rent-control regimes (e.g., CA AB 1482, NY ETPA, OR SB 608) cap annual increases; the model does not enforce these. Confirm separately.
- **Buyback valuation is naive NPV** of the fixed strike. A real-options valuation (volatility of housing prices, time value) would price the option more accurately and is a deliberate v0.2 item.
- **Statutory notice formatting** (font size, bold, exact wording) is summarized in the templates but **must** be matched character-for-character to the statute by counsel — courts have voided contracts for typographical noncompliance.
- **No federal income tax modeling.** Depreciation, passive activity rules, and (on the short-sale side) cancellation-of-debt income exclusions are out of scope.

---

## License

Choose one before publishing. Suggested: MIT for permissive, AGPL-3.0 if you want to keep downstream forks open. Drop a `LICENSE` file in the repo root.

---

## Final word

The strongest predator-prevention features of state equity-purchaser statutes are the **fairness presumptions** (CA §1695.13, MN §325N.17, NY §265-a 82%) and the **mandatory rescission window**. The whole point of this toolkit is to make those defaults easy to honor: if your deal scores in the "fair" band and your compliance checklist is green, you're operating in the part of the market the laws were written to protect, not the part they were written to punish.
