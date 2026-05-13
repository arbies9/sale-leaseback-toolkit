import type { FairnessScore } from "@/lib/types";

export function FairnessBadge({ fairness }: { fairness: FairnessScore }) {
  const cls =
    fairness.band === "fair"
      ? "pill-good"
      : fairness.band === "borderline"
      ? "pill-warn"
      : "pill-bad";
  const labelText =
    fairness.band === "fair"
      ? "Fair to homeowner"
      : fairness.band === "borderline"
      ? "Borderline — review carefully"
      : "Predatory pattern — high risk";
  return (
    <span className={cls}>
      {labelText} · {fairness.score}/100
    </span>
  );
}
