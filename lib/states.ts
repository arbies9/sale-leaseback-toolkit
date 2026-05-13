/**
 * State-by-state equity-purchaser compliance ruleset.
 *
 * IMPORTANT: This file encodes a structured *summary* of statutory
 * requirements as of the date last reviewed. It is NOT legal advice.
 * Always confirm current statute text with a licensed real estate
 * attorney in the relevant jurisdiction before relying on a deal.
 *
 * Last reviewed: 2025 statutory revisions.
 */

export interface ComplianceRule {
  id: string;
  text: string;
  citation?: string;
  // "always" — applies regardless of homeowner status
  // "default_or_foreclosure" — applies when seller is in default or in
  //    foreclosure (most state equity-purchaser acts trigger off this)
  trigger: "always" | "default_or_foreclosure";
}

export interface StateRules {
  state: string;          // ISO state code
  name: string;           // Human-readable
  statute: string;        // Short name
  citation: string;       // Statutory citation
  cancellationDays: number; // Required rescission window in business days, 0 if none
  triggersWhen: string;   // Plain-English trigger description
  rules: ComplianceRule[];
  notes?: string[];
}

const FEDERAL_MARS: ComplianceRule[] = [
  {
    id: "mars-disclosures",
    text: "Provide federally-required MARS disclosures if marketing the transaction as foreclosure or mortgage relief assistance.",
    citation: "12 CFR §1015 (Reg O)",
    trigger: "default_or_foreclosure",
  },
  {
    id: "mars-no-upfront-fees",
    text: "Do not collect any fee until the consumer has signed a written agreement they obtained from the lender.",
    citation: "12 CFR §1015.5",
    trigger: "default_or_foreclosure",
  },
  {
    id: "mars-no-discourage-attorney",
    text: "Do not discourage the homeowner from consulting an attorney, housing counselor, or the lender directly.",
    citation: "12 CFR §1015.3",
    trigger: "default_or_foreclosure",
  },
];

export const STATE_RULES: StateRules[] = [
  {
    state: "CA",
    name: "California",
    statute: "Home Equity Sales Contract Act",
    citation: "Cal. Civ. Code §§1695–1695.17",
    cancellationDays: 5,
    triggersWhen:
      "Seller-occupant is in default on a recorded mortgage / a Notice of Default has been recorded against the residence.",
    rules: [
      ...FEDERAL_MARS,
      {
        id: "ca-written-contract",
        text: "Use a written contract in the same language principally used to negotiate; signed by both parties.",
        citation: "Cal. Civ. Code §1695.2–1695.3",
        trigger: "default_or_foreclosure",
      },
      {
        id: "ca-statutory-notice",
        text: "Contract must contain the statutory notice of right to cancel in 14-point boldface, immediately above the seller's signature line.",
        citation: "Cal. Civ. Code §1695.5",
        trigger: "default_or_foreclosure",
      },
      {
        id: "ca-cancellation-5-days",
        text: "Provide a 5-business-day right of rescission; the cancellation form must be attached and conspicuous.",
        citation: "Cal. Civ. Code §1695.4–1695.5",
        trigger: "default_or_foreclosure",
      },
      {
        id: "ca-no-recording-before-rescission",
        text: "Do not record the deed or transfer encumbrances until the rescission period has lapsed.",
        citation: "Cal. Civ. Code §1695.6(b)",
        trigger: "default_or_foreclosure",
      },
      {
        id: "ca-unconscionability",
        text: "Avoid grossly inadequate consideration — the court can void a transaction as unconscionable.",
        citation: "Cal. Civ. Code §1695.13",
        trigger: "default_or_foreclosure",
      },
      {
        id: "ca-no-misrepresentation",
        text: "Do not misrepresent the value of the property, the seller's rights, or the nature of the transaction.",
        citation: "Cal. Civ. Code §1695.6(d)",
        trigger: "default_or_foreclosure",
      },
    ],
  },
  {
    state: "MN",
    name: "Minnesota",
    statute: "Minnesota Home Equity Conveyance / Foreclosure Reconveyance Act",
    citation: "Minn. Stat. §§325N.01–325N.18",
    cancellationDays: 5,
    triggersWhen:
      "A 'foreclosure reconveyance' — seller in default/foreclosure conveys to a purchaser who reconveys an interest (lease, option) back.",
    rules: [
      ...FEDERAL_MARS,
      {
        id: "mn-written-contract",
        text: "Use a written contract containing all statutory disclosures; provide a copy to the seller at signing.",
        citation: "Minn. Stat. §325N.10",
        trigger: "default_or_foreclosure",
      },
      {
        id: "mn-cancel-5-days",
        text: "Provide a 5-business-day rescission right (until midnight of the fifth business day).",
        citation: "Minn. Stat. §325N.11",
        trigger: "default_or_foreclosure",
      },
      {
        id: "mn-fiduciary-duty",
        text: "Purchaser owes the seller a statutory fiduciary duty of fair dealing.",
        citation: "Minn. Stat. §325N.17",
        trigger: "default_or_foreclosure",
      },
      {
        id: "mn-fair-market-rebuttable",
        text: "Transaction must convey at least 82% of the property's fair market value or be presumed unconscionable (rebuttable).",
        citation: "Minn. Stat. §325N.17(c)",
        trigger: "default_or_foreclosure",
      },
      {
        id: "mn-reasonable-belief",
        text: "Purchaser must reasonably believe seller will be able to make the lease payments and (if applicable) repurchase.",
        citation: "Minn. Stat. §325N.17(d)",
        trigger: "default_or_foreclosure",
      },
    ],
  },
  {
    state: "MD",
    name: "Maryland",
    statute: "Protection of Homeowners in Foreclosure Act (PHIFA)",
    citation: "Md. Code Real Prop. §§7-301–7-325",
    cancellationDays: 5,
    triggersWhen:
      "Seller is in default or property is in foreclosure; sale-leaseback to a 'foreclosure purchaser' is regulated.",
    rules: [
      ...FEDERAL_MARS,
      {
        id: "md-written-contract",
        text: "Use a written contract with all PHIFA disclosures, in 12-point or larger type.",
        citation: "Md. Code Real Prop. §7-310",
        trigger: "default_or_foreclosure",
      },
      {
        id: "md-cancel-5-days",
        text: "5-business-day right of rescission; cancellation form must be attached.",
        citation: "Md. Code Real Prop. §7-313",
        trigger: "default_or_foreclosure",
      },
      {
        id: "md-no-recording-before-rescission",
        text: "Do not record the deed until the rescission window has lapsed.",
        citation: "Md. Code Real Prop. §7-314",
        trigger: "default_or_foreclosure",
      },
      {
        id: "md-purchase-price-disclosure",
        text: "Disclose purchase price and the homeowner's net proceeds in writing prior to signing.",
        citation: "Md. Code Real Prop. §7-310(c)",
        trigger: "default_or_foreclosure",
      },
    ],
  },
  {
    state: "NY",
    name: "New York",
    statute: "Home Equity Theft Prevention Act (HETPA)",
    citation: "N.Y. Real Prop. Law §265-a",
    cancellationDays: 5,
    triggersWhen:
      "Property is residential 1–4 unit, owner-occupied, and a foreclosure action or default has occurred.",
    rules: [
      ...FEDERAL_MARS,
      {
        id: "ny-covered-contract",
        text: "Use the 'Covered Contract' format with all statutorily required disclosures, in 14-point bold type for headers.",
        citation: "N.Y. Real Prop. Law §265-a(4)",
        trigger: "default_or_foreclosure",
      },
      {
        id: "ny-cancel-5-days",
        text: "5-business-day right of cancellation; cancellation notice form must be attached.",
        citation: "N.Y. Real Prop. Law §265-a(6)",
        trigger: "default_or_foreclosure",
      },
      {
        id: "ny-no-conveyance-pre-cancellation",
        text: "Equity purchaser may not accept any deed conveyance until the cancellation period has expired.",
        citation: "N.Y. Real Prop. Law §265-a(7)",
        trigger: "default_or_foreclosure",
      },
      {
        id: "ny-82-percent",
        text: "Transactions where seller receives less than 82% of fair market value are presumed unconscionable.",
        citation: "N.Y. Real Prop. Law §265-a(2)(p)",
        trigger: "default_or_foreclosure",
      },
      {
        id: "ny-reconveyance-rights",
        text: "Any reconveyance arrangement must clearly state seller's repurchase / right-to-occupy terms in writing.",
        citation: "N.Y. Real Prop. Law §265-a(8)",
        trigger: "default_or_foreclosure",
      },
    ],
  },
  {
    state: "GA",
    name: "Georgia",
    statute: "Fair Business Practices Act protections (foreclosure rescue)",
    citation: "O.C.G.A. §§10-1-393(b)(20), 44-14-180 et seq.",
    cancellationDays: 3,
    triggersWhen:
      "Solicitation of foreclosure rescue or sale-leaseback to a homeowner in or near foreclosure.",
    rules: [
      ...FEDERAL_MARS,
      {
        id: "ga-no-deceptive",
        text: "Do not use deceptive or misleading representations about the nature of the transaction.",
        citation: "O.C.G.A. §10-1-393(b)(20)",
        trigger: "default_or_foreclosure",
      },
      {
        id: "ga-written-disclosure",
        text: "Provide a clear written disclosure of the homeowner's net proceeds and the buyer's intent to lease back.",
        citation: "O.C.G.A. §10-1-393",
        trigger: "default_or_foreclosure",
      },
      {
        id: "ga-cancel-3-days",
        text: "Provide a 3-business-day right of rescission consistent with general consumer-protection norms.",
        trigger: "default_or_foreclosure",
      },
    ],
    notes: [
      "Georgia does not have a dedicated equity-purchaser statute as detailed as CA/MN/MD/NY, but the FBPA prohibits unfair or deceptive practices, and case law has voided transactions that strip equity from distressed sellers.",
    ],
  },
  {
    state: "OTHER",
    name: "Other / Unspecified",
    statute: "Federal MARS Rule (Regulation O)",
    citation: "12 CFR §1015",
    cancellationDays: 0,
    triggersWhen: "Federal floor applicable nationwide when marketing mortgage assistance / foreclosure relief.",
    rules: [
      ...FEDERAL_MARS,
      {
        id: "other-check-state",
        text: "Confirm whether the deal's state has its own equity-purchaser or foreclosure-rescue statute (NC, NV, IL, RI, MA, WA all have variants).",
        trigger: "always",
      },
      {
        id: "other-attorney-review",
        text: "Always have a licensed real estate attorney in the deal state review the contract before signing.",
        trigger: "always",
      },
    ],
  },
];

export function getStateRules(stateCode: string): StateRules {
  return (
    STATE_RULES.find((s) => s.state === stateCode.toUpperCase()) ||
    STATE_RULES.find((s) => s.state === "OTHER")!
  );
}
