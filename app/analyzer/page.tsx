"use client";

import { useMemo } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  FieldGroup,
  NumberField,
  SelectField,
  Toggle,
} from "@/components/InputField";
import { MetricCard } from "@/components/MetricCard";
import { FairnessBadge } from "@/components/FairnessBadge";
import { useDeal } from "@/lib/dealStore";
import { analyzeDeal, fmt } from "@/lib/calculations";

const STATE_OPTIONS = [
  { value: "CA", label: "California" },
  { value: "MN", label: "Minnesota" },
  { value: "MD", label: "Maryland" },
  { value: "NY", label: "New York" },
  { value: "GA", label: "Georgia" },
  { value: "OTHER", label: "Other / Unspecified" },
];

export default function AnalyzerPage() {
  const { deal, meta, update, updateMeta, reset, hydrated } = useDeal();
  const result = useMemo(() => analyzeDeal(deal), [deal]);

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Deal Analyzer
          </h1>
          <p className="text-sm text-ink-600 mt-1">
            Inputs auto-save to your browser. Open compliance or document
            tabs to use the same deal.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <FairnessBadge fairness={result.fairness} />
          <button onClick={reset} className="btn-ghost text-xs">
            Reset to defaults
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* INPUTS */}
        <div className="lg:col-span-5 space-y-4">
          <FieldGroup title="Property & deal terms">
            <SelectField
              id="state"
              label="Deal state"
              value={meta.state}
              options={STATE_OPTIONS}
              onChange={(v) => updateMeta("state", v)}
              hint="Drives the compliance ruleset and document templates."
            />
            <NumberField
              id="marketValue"
              label="Market value (appraised)"
              value={deal.marketValue}
              onChange={(v) => update("marketValue", v)}
              kind="currency"
            />
            <NumberField
              id="purchasePrice"
              label="Purchase price"
              value={deal.purchasePrice}
              onChange={(v) => update("purchasePrice", v)}
              kind="currency"
              hint="Most states presume unconscionability below ~82% of market value."
            />
            <NumberField
              id="mortgagePayoff"
              label="Existing mortgage + liens"
              value={deal.mortgagePayoff}
              onChange={(v) => update("mortgagePayoff", v)}
              kind="currency"
            />
            <NumberField
              id="homeownerClosingCosts"
              label="Homeowner closing costs"
              value={deal.homeownerClosingCosts}
              onChange={(v) => update("homeownerClosingCosts", v)}
              kind="currency"
            />
          </FieldGroup>

          <FieldGroup title="Investor financing">
            <NumberField
              id="downPaymentPct"
              label="Down payment"
              value={deal.downPaymentPct}
              onChange={(v) => update("downPaymentPct", v)}
              kind="percent"
              hint="100% = all cash."
            />
            <NumberField
              id="loanInterestRate"
              label="Loan rate"
              value={deal.loanInterestRate}
              onChange={(v) => update("loanInterestRate", v)}
              kind="percent"
            />
            <NumberField
              id="loanTermYears"
              label="Amortization (yrs)"
              value={deal.loanTermYears}
              onChange={(v) => update("loanTermYears", v)}
            />
            <NumberField
              id="investorClosingCostsPct"
              label="Investor closing costs"
              value={deal.investorClosingCostsPct}
              onChange={(v) => update("investorClosingCostsPct", v)}
              kind="percent"
            />
          </FieldGroup>

          <FieldGroup title="Lease economics">
            <NumberField
              id="monthlyRent"
              label="Initial monthly rent"
              value={deal.monthlyRent}
              onChange={(v) => update("monthlyRent", v)}
              kind="currency"
            />
            <NumberField
              id="marketRentEstimate"
              label="Independently estimated market rent"
              value={deal.marketRentEstimate}
              onChange={(v) => update("marketRentEstimate", v)}
              kind="currency"
              hint="From Rentometer / RentCast / comps. Used for the fairness score."
            />
            <NumberField
              id="annualRentEscalator"
              label="Annual rent escalator"
              value={deal.annualRentEscalator}
              onChange={(v) => update("annualRentEscalator", v)}
              kind="percent"
            />
            <NumberField
              id="operatingExpenseRatio"
              label="OpEx % of rent"
              value={deal.operatingExpenseRatio}
              onChange={(v) => update("operatingExpenseRatio", v)}
              kind="percent"
              hint="Taxes, insurance, vacancy, maintenance, mgmt — typically 30–40%."
            />
          </FieldGroup>

          <FieldGroup title="Hold & exit">
            <NumberField
              id="holdYears"
              label="Hold (years)"
              value={deal.holdYears}
              onChange={(v) => update("holdYears", v)}
            />
            <NumberField
              id="annualAppreciation"
              label="Annual appreciation"
              value={deal.annualAppreciation}
              onChange={(v) => update("annualAppreciation", v)}
              kind="percent"
            />
            <NumberField
              id="saleCostPct"
              label="Exit sale costs"
              value={deal.saleCostPct}
              onChange={(v) => update("saleCostPct", v)}
              kind="percent"
            />
          </FieldGroup>

          <FieldGroup title="Buyback option">
            <Toggle
              id="buybackEnabled"
              label="Grant homeowner a repurchase option"
              value={deal.buybackEnabled}
              onChange={(v) => update("buybackEnabled", v)}
              hint="Improves fairness profile and aligns interests."
            />
            {deal.buybackEnabled && (
              <>
                <NumberField
                  id="buybackYear"
                  label="Option exercise year"
                  value={deal.buybackYear}
                  onChange={(v) => update("buybackYear", v)}
                />
                <NumberField
                  id="buybackPrice"
                  label="Strike price"
                  value={deal.buybackPrice}
                  onChange={(v) => update("buybackPrice", v)}
                  kind="currency"
                />
                <NumberField
                  id="discountRate"
                  label="Discount rate (NPV)"
                  value={deal.discountRate}
                  onChange={(v) => update("discountRate", v)}
                  kind="percent"
                />
              </>
            )}
          </FieldGroup>
        </div>

        {/* OUTPUTS */}
        <div className="lg:col-span-7 space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <MetricCard label="IRR" value={fmt.pct(result.investor.irr)} />
            <MetricCard
              label="Cap rate (yr 1)"
              value={fmt.pct(result.investor.capRate)}
            />
            <MetricCard
              label="Cash-on-cash (yr 1)"
              value={fmt.pct(result.investor.cashOnCashYear1)}
              tone={result.investor.cashOnCashYear1 < 0 ? "warn" : "neutral"}
            />
            <MetricCard
              label="DSCR (yr 1)"
              value={
                Number.isFinite(result.investor.dscrYear1)
                  ? result.investor.dscrYear1.toFixed(2)
                  : "—"
              }
              tone={
                result.investor.dscrYear1 < 1.2
                  ? "warn"
                  : result.investor.dscrYear1 < 1
                  ? "bad"
                  : "good"
              }
            />
            <MetricCard
              label="Cash invested"
              value={fmt.money(result.investor.cashInvested)}
            />
            <MetricCard
              label="Total profit"
              value={fmt.money(result.investor.totalProfit)}
              tone={result.investor.totalProfit < 0 ? "bad" : "good"}
            />
            <MetricCard
              label="Equity multiple"
              value={fmt.ratio(result.investor.equityMultiple)}
            />
            <MetricCard
              label="Monthly debt service"
              value={fmt.money(result.investor.monthlyDebtService)}
            />
          </div>

          <div className="card card-pad">
            <h3 className="font-semibold mb-2">Annual cash flow & equity</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={result.investor.yearByYear}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year" tick={{ fontSize: 12 }} />
                  <YAxis
                    tick={{ fontSize: 12 }}
                    tickFormatter={(v) =>
                      v >= 1000 ? `$${(v / 1000).toFixed(0)}k` : `$${v}`
                    }
                  />
                  <Tooltip
                    formatter={(v: number) => fmt.money(v)}
                    labelFormatter={(l) => `Year ${l}`}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="cashFlow"
                    name="Cash flow"
                    stroke="#2563eb"
                  />
                  <Line
                    type="monotone"
                    dataKey="equityInProperty"
                    name="Equity in property"
                    stroke="#16a34a"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card card-pad">
            <h3 className="font-semibold mb-2">Homeowner outcome</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              <MetricCard
                label="Net cash at closing"
                value={fmt.money(
                  result.homeowner.netCashAtClosing,
                )}
                hint="Purchase price − mortgage payoff − closing costs"
              />
              <MetricCard
                label="vs. open-market sale"
                value={fmt.money(result.homeowner.equityVsMarketSale)}
                tone={
                  result.homeowner.equityVsMarketSale < 0 ? "bad" : "good"
                }
                hint="Negative = they would have netted more selling normally"
              />
              <MetricCard
                label="Total rent over hold"
                value={fmt.money(result.homeowner.totalRentOverHold)}
              />
              <MetricCard
                label="Rent burden vs. market"
                value={fmt.money(result.homeowner.rentBurdenVsMarket)}
                tone={
                  result.homeowner.rentBurdenVsMarket > 0 ? "warn" : "good"
                }
                hint="Positive = paying above-market rent"
              />
              {deal.buybackEnabled && (
                <MetricCard
                  label="Buyback NPV cost"
                  value={fmt.money(result.homeowner.buybackNetCost)}
                />
              )}
            </div>
          </div>

          <div className="card card-pad">
            <h3 className="font-semibold mb-2">Fairness assessment</h3>
            <div className="mb-3">
              <FairnessBadge fairness={result.fairness} />
            </div>
            <ul className="space-y-2">
              {result.fairness.reasons.map((r, i) => {
                const cls =
                  r.severity === "fail"
                    ? "pill-bad"
                    : r.severity === "warn"
                    ? "pill-warn"
                    : "pill-info";
                return (
                  <li
                    key={i}
                    className="text-sm flex items-start gap-2 border-b border-ink-100 pb-2 last:border-0"
                  >
                    <span className={cls + " mt-0.5"}>{r.factor}</span>
                    <span className="text-ink-700">{r.detail}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="card card-pad">
            <h3 className="font-semibold mb-2">Year-by-year projection</h3>
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Year</th>
                    <th>Rent</th>
                    <th>OpEx</th>
                    <th>NOI</th>
                    <th>Debt Service</th>
                    <th>Cash Flow</th>
                    <th>Loan Balance</th>
                    <th>Property Value</th>
                    <th>Equity</th>
                  </tr>
                </thead>
                <tbody>
                  {result.investor.yearByYear.map((r) => (
                    <tr key={r.year}>
                      <td>{r.year}</td>
                      <td>{fmt.money(r.rent)}</td>
                      <td>{fmt.money(r.opEx)}</td>
                      <td>{fmt.money(r.noi)}</td>
                      <td>{fmt.money(r.debtService)}</td>
                      <td
                        className={
                          r.cashFlow < 0 ? "text-rose-700" : "text-emerald-700"
                        }
                      >
                        {fmt.money(r.cashFlow)}
                      </td>
                      <td>{fmt.money(r.loanBalance)}</td>
                      <td>{fmt.money(r.propertyValue)}</td>
                      <td>{fmt.money(r.equityInProperty)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {!hydrated && (
        <p className="text-xs text-ink-400">Loading saved inputs…</p>
      )}
    </div>
  );
}
