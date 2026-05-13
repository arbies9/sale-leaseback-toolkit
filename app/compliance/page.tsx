"use client";

import { useMemo, useState } from "react";
import { SelectField, Toggle } from "@/components/InputField";
import { useDeal } from "@/lib/dealStore";
import { getStateRules, STATE_RULES } from "@/lib/states";

const STATE_OPTIONS = STATE_RULES.map((s) => ({
  value: s.state,
  label: `${s.name}`,
}));

export default function CompliancePage() {
  const { meta, updateMeta } = useDeal();
  const state = useMemo(() => getStateRules(meta.state), [meta.state]);

  const applicableRules = state.rules.filter(
    (r) =>
      r.trigger === "always" ||
      (r.trigger === "default_or_foreclosure" && meta.sellerInDefault),
  );

  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const totalRules = applicableRules.length;
  const doneRules = applicableRules.filter((r) => checked[r.id]).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Compliance Checklist
          </h1>
          <p className="text-sm text-ink-600 mt-1">
            State-by-state pre-closing requirements. Toggle the seller&apos;s
            default status to see which rules apply.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="pill-info">
            {doneRules}/{totalRules} complete
          </span>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <SelectField
          id="cstate"
          label="Deal state"
          value={meta.state}
          options={STATE_OPTIONS}
          onChange={(v) => updateMeta("state", v)}
        />
        <div className="flex items-end">
          <Toggle
            id="default"
            label="Seller is in default / foreclosure"
            value={meta.sellerInDefault}
            onChange={(v) => updateMeta("sellerInDefault", v)}
            hint="Triggers the state equity-purchaser statute when on."
          />
        </div>
      </div>

      <div className="card card-pad">
        <div className="flex items-baseline justify-between flex-wrap gap-2">
          <div>
            <h2 className="font-semibold">{state.statute}</h2>
            <p className="text-xs text-ink-500 mt-0.5">{state.citation}</p>
          </div>
          {state.cancellationDays > 0 && (
            <span className="pill-info">
              {state.cancellationDays}-business-day rescission
            </span>
          )}
        </div>
        <p className="mt-3 text-sm text-ink-700">
          <strong>Triggers when:</strong> {state.triggersWhen}
        </p>
        {state.notes?.map((n, i) => (
          <p key={i} className="mt-2 text-xs text-ink-500 italic">
            {n}
          </p>
        ))}
      </div>

      <div className="card card-pad">
        <h3 className="font-semibold mb-3">Pre-closing checklist</h3>
        <ul className="space-y-2">
          {applicableRules.map((rule) => (
            <li
              key={rule.id}
              className="flex items-start gap-3 py-2 border-b border-ink-100 last:border-0"
            >
              <input
                id={rule.id}
                type="checkbox"
                className="mt-1 h-4 w-4 rounded border-ink-300 text-accent focus:ring-accent"
                checked={!!checked[rule.id]}
                onChange={(e) =>
                  setChecked((c) => ({ ...c, [rule.id]: e.target.checked }))
                }
              />
              <label htmlFor={rule.id} className="flex-1 cursor-pointer">
                <div className="text-sm text-ink-800">{rule.text}</div>
                {rule.citation && (
                  <div className="text-xs text-ink-500 mt-0.5">
                    {rule.citation}
                  </div>
                )}
              </label>
            </li>
          ))}
          {applicableRules.length === 0 && (
            <li className="text-sm text-ink-500">
              No rules apply with the current trigger settings.
            </li>
          )}
        </ul>
      </div>

      <div className="card card-pad text-xs text-ink-600">
        <strong>Disclaimer.</strong> The encoded rules are a structured
        summary of statutory requirements last reviewed in 2025 and do not
        substitute for current statute text or attorney advice. All 50 U.S.
        states are modeled; states without a dedicated equity-purchaser statute
        show the federal MARS Rule baseline. Confirm all requirements with
        licensed counsel in the deal state before closing.
      </div>
    </div>
  );
}
