"use client";

import { ReactNode } from "react";

interface BaseProps {
  label: string;
  hint?: string;
  id: string;
}

interface NumberFieldProps extends BaseProps {
  value: number;
  onChange: (v: number) => void;
  kind?: "currency" | "percent" | "number";
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
}

export function NumberField({
  id,
  label,
  hint,
  value,
  onChange,
  kind = "number",
  min,
  max,
  step,
  suffix,
}: NumberFieldProps) {
  // Percent fields are stored as decimals (0.05) but edited as percentages (5).
  const editValue =
    kind === "percent" ? (value * 100).toFixed(2).replace(/\.?0+$/, "") : value;
  const onInput = (raw: string) => {
    const cleaned = raw.replace(/[^0-9.\-]/g, "");
    const num = cleaned === "" || cleaned === "-" ? 0 : parseFloat(cleaned);
    if (Number.isNaN(num)) return;
    onChange(kind === "percent" ? num / 100 : num);
  };
  return (
    <div>
      <label htmlFor={id} className="label block mb-1">
        {label}
      </label>
      <div className="relative">
        {kind === "currency" && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400 text-sm">
            $
          </span>
        )}
        <input
          id={id}
          type="text"
          inputMode="decimal"
          className={
            "input" +
            (kind === "currency" ? " !pl-7" : "") +
            (kind === "percent" || suffix ? " !pr-7" : "")
          }
          value={String(editValue)}
          min={min}
          max={max}
          step={step}
          onChange={(e) => onInput(e.target.value)}
        />
        {(kind === "percent" || suffix) && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 text-sm">
            {suffix ?? "%"}
          </span>
        )}
      </div>
      {hint && <p className="mt-1 text-xs text-ink-500">{hint}</p>}
    </div>
  );
}

interface SelectFieldProps<T extends string> extends BaseProps {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}

export function SelectField<T extends string>({
  id,
  label,
  hint,
  value,
  options,
  onChange,
}: SelectFieldProps<T>) {
  return (
    <div>
      <label htmlFor={id} className="label block mb-1">
        {label}
      </label>
      <select
        id={id}
        className="input"
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {hint && <p className="mt-1 text-xs text-ink-500">{hint}</p>}
    </div>
  );
}

export function TextField({
  id,
  label,
  hint,
  value,
  onChange,
  placeholder,
}: BaseProps & { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div>
      <label htmlFor={id} className="label block mb-1">
        {label}
      </label>
      <input
        id={id}
        type="text"
        className="input"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
      {hint && <p className="mt-1 text-xs text-ink-500">{hint}</p>}
    </div>
  );
}

export function Toggle({
  id,
  label,
  value,
  onChange,
  hint,
}: BaseProps & { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <label
      htmlFor={id}
      className="flex items-start gap-3 cursor-pointer select-none"
    >
      <input
        id={id}
        type="checkbox"
        className="mt-1 h-4 w-4 rounded border-ink-300 text-accent focus:ring-accent"
        checked={value}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span>
        <span className="text-sm font-medium text-ink-800">{label}</span>
        {hint && <span className="block text-xs text-ink-500">{hint}</span>}
      </span>
    </label>
  );
}

export function FieldGroup({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-accent/40 shadow-sm shadow-accent/10 overflow-hidden">
      <div className="px-5 py-3 border-b border-accent/20 bg-accent/8">
        <p className="text-xs font-semibold uppercase tracking-wide text-accent">{title}</p>
      </div>
      <div className="bg-white p-5 space-y-4">
        {children}
      </div>
    </div>
  );
}
