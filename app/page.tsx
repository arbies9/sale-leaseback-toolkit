import Link from "next/link";

export default function HomePage() {
  return (
    <div className="space-y-8">
      <section className="card card-pad">
        <h1 className="text-2xl font-semibold tracking-tight">
          Sale-Leaseback Toolkit
        </h1>
        <p className="mt-2 text-ink-600 max-w-3xl">
          An investor-side workflow for structuring residential sale-leaseback
          deals. Model both sides of the economics, run a state-aware
          compliance checklist, and generate starter contract templates — all
          in one place.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/analyzer" className="btn-primary">
            Open Deal Analyzer
          </Link>
          <Link href="/compliance" className="btn-ghost">
            Compliance Checklist
          </Link>
          <Link href="/documents" className="btn-ghost">
            Generate Documents
          </Link>
        </div>
      </section>

      <section className="grid md:grid-cols-3 gap-4">
        <FeatureCard
          title="Deal Analyzer"
          body="Inputs for purchase price, financing, lease terms, and exit. Outputs cap rate, cash-on-cash, DSCR, IRR, equity multiple, and a homeowner-side fairness score grounded in state equity-purchaser statutes."
        />
        <FeatureCard
          title="Compliance Engine"
          body="Encoded ruleset for California (§§1695), Minnesota (§§325N), Maryland (PHIFA), New York (HETPA), Georgia (FBPA), plus the federal MARS rule. Generates a state-specific pre-closing checklist."
        />
        <FeatureCard
          title="Document Templates"
          body="Equity Purchase Agreement, Notice of Cancellation, Residential Lease, Option to Repurchase, Required Disclosure, and Hardship Letter — auto-filled from your deal inputs."
        />
      </section>

      <section className="card card-pad">
        <h2 className="text-lg font-semibold">Important caveats</h2>
        <ul className="mt-3 list-disc list-inside text-sm text-ink-700 space-y-1">
          <li>
            This is software, not legal advice. Every output should be
            reviewed by a licensed real estate attorney in the deal&apos;s
            jurisdiction.
          </li>
          <li>
            Short-sale + leaseback combinations almost always violate the
            lender&apos;s arm&apos;s-length affidavit. The analyzer flags
            this when purchase price is below mortgage payoff.
          </li>
          <li>
            The fairness score is a heuristic calibrated against published
            equity-purchaser cases; it is a starting point for diligence,
            not a legal opinion.
          </li>
        </ul>
      </section>
    </div>
  );
}

function FeatureCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="card card-pad">
      <h3 className="font-semibold text-ink-900">{title}</h3>
      <p className="mt-2 text-sm text-ink-600">{body}</p>
    </div>
  );
}
