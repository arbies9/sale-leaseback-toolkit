"use client";

import { useMemo, useState } from "react";
import {
  FieldGroup,
  NumberField,
  TextField,
} from "@/components/InputField";
import { useDeal } from "@/lib/dealStore";
import { DOCUMENTS, DocumentContext } from "@/lib/templates";
import { getStateRules } from "@/lib/states";

function addBusinessDays(isoDate: string, days: number): string {
  if (days <= 0) return isoDate;
  const d = new Date(isoDate + "T00:00:00");
  let added = 0;
  while (added < days) {
    d.setDate(d.getDate() + 1);
    const day = d.getDay();
    if (day !== 0 && day !== 6) added++;
  }
  return d.toISOString().slice(0, 10);
}

export default function DocumentsPage() {
  const { deal, meta, updateMeta } = useDeal();
  const [activeId, setActiveId] = useState("epa");
  const [securityDeposit, setSecurityDeposit] = useState(deal.monthlyRent);
  const [leaseTermMonths, setLeaseTermMonths] = useState(deal.holdYears * 12);

  const state = getStateRules(meta.state);
  const rescissionDeadline = useMemo(
    () => addBusinessDays(meta.closingDate, state.cancellationDays),
    [meta.closingDate, state.cancellationDays],
  );

  const ctx: DocumentContext = {
    sellerName: meta.sellerName,
    buyerName: meta.buyerName,
    buyerEntity: meta.buyerEntity || undefined,
    propertyAddress: meta.propertyAddress,
    propertyCity: meta.propertyCity,
    propertyState: meta.state,
    propertyZip: meta.propertyZip,
    apn: meta.apn || undefined,
    purchasePrice: deal.purchasePrice,
    mortgagePayoff: deal.mortgagePayoff,
    homeownerNetProceeds:
      deal.purchasePrice - deal.mortgagePayoff - deal.homeownerClosingCosts,
    monthlyRent: deal.monthlyRent,
    securityDeposit,
    leaseTermMonths,
    rentEscalator: deal.annualRentEscalator,
    buybackEnabled: deal.buybackEnabled,
    buybackPrice: deal.buybackPrice,
    buybackYear: deal.buybackYear,
    effectiveDate: meta.effectiveDate,
    closingDate: meta.closingDate,
    rescissionDeadline,
  };

  const active = DOCUMENTS.find((d) => d.id === activeId) ?? DOCUMENTS[0];
  const rendered = useMemo(() => active.render(ctx), [active, ctx]);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(rendered);
    } catch {
      /* ignore */
    }
  };

  const download = () => {
    const blob = new Blob([rendered], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${active.id}-${meta.state}-${meta.effectiveDate}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Documents</h1>
        <p className="text-sm text-ink-600 mt-1">
          Auto-filled starter templates. Review with a licensed attorney
          before signing.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-4">
          <FieldGroup title="Parties">
            <TextField
              id="sellerName"
              label="Seller name"
              value={meta.sellerName}
              onChange={(v) => updateMeta("sellerName", v)}
            />
            <TextField
              id="buyerName"
              label="Buyer (signatory) name"
              value={meta.buyerName}
              onChange={(v) => updateMeta("buyerName", v)}
            />
            <TextField
              id="buyerEntity"
              label="Buyer entity (LLC, if any)"
              value={meta.buyerEntity}
              onChange={(v) => updateMeta("buyerEntity", v)}
              placeholder="e.g., Acme Residential Partners LLC"
            />
          </FieldGroup>

          <FieldGroup title="Property">
            <TextField
              id="addr"
              label="Street address"
              value={meta.propertyAddress}
              onChange={(v) => updateMeta("propertyAddress", v)}
            />
            <TextField
              id="city"
              label="City"
              value={meta.propertyCity}
              onChange={(v) => updateMeta("propertyCity", v)}
            />
            <TextField
              id="zip"
              label="ZIP"
              value={meta.propertyZip}
              onChange={(v) => updateMeta("propertyZip", v)}
            />
            <TextField
              id="apn"
              label="APN / Parcel ID (optional)"
              value={meta.apn}
              onChange={(v) => updateMeta("apn", v)}
            />
          </FieldGroup>

          <FieldGroup title="Dates">
            <div>
              <label htmlFor="effectiveDate" className="label block mb-1">
                Effective date
              </label>
              <input
                id="effectiveDate"
                type="date"
                className="input"
                value={meta.effectiveDate}
                onChange={(e) => updateMeta("effectiveDate", e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="closingDate" className="label block mb-1">
                Closing date
              </label>
              <input
                id="closingDate"
                type="date"
                className="input"
                value={meta.closingDate}
                onChange={(e) => updateMeta("closingDate", e.target.value)}
              />
              <p className="mt-1 text-xs text-ink-500">
                Rescission deadline (auto): {rescissionDeadline}{" "}
                {state.cancellationDays > 0
                  ? `(${state.cancellationDays} business days)`
                  : "(no statutory cancellation in this state)"}
              </p>
            </div>
          </FieldGroup>

          <FieldGroup title="Lease specifics">
            <NumberField
              id="lease-term"
              label="Lease term (months)"
              value={leaseTermMonths}
              onChange={setLeaseTermMonths}
            />
            <NumberField
              id="sec-dep"
              label="Security deposit"
              value={securityDeposit}
              onChange={setSecurityDeposit}
              kind="currency"
            />
          </FieldGroup>
        </div>

        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap gap-2">
            {DOCUMENTS.map((d) => (
              <button
                key={d.id}
                className={
                  "px-3 py-1.5 rounded-md text-sm font-medium border " +
                  (d.id === activeId
                    ? "bg-accent text-white border-accent"
                    : "bg-white text-ink-700 border-ink-200 hover:bg-ink-50")
                }
                onClick={() => setActiveId(d.id)}
              >
                {d.title}
              </button>
            ))}
          </div>
          <div className="card card-pad">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h3 className="font-semibold">{active.title}</h3>
                <p className="text-xs text-ink-500 mt-0.5">
                  {active.description}
                </p>
              </div>
              <div className="flex gap-2">
                <button onClick={copyToClipboard} className="btn-ghost text-xs">
                  Copy
                </button>
                <button onClick={download} className="btn-ghost text-xs">
                  Download .txt
                </button>
              </div>
            </div>
            <pre className="doc-pre mt-3">{rendered}</pre>
          </div>
        </div>
      </div>

      <div className="card card-pad text-xs text-ink-600">
        <strong>Important.</strong> These templates are general-purpose and
        do not substitute for jurisdiction-specific contracts. A licensed
        real estate attorney must review every document before execution.
        In particular: the statutory notice formatting (point size, bold,
        placement) varies by state and must match the statute exactly to
        preserve enforceability.
      </div>
    </div>
  );
}
