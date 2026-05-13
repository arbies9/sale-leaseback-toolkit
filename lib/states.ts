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

/** Baseline rules for states without a dedicated equity-purchaser statute. */
function baselineRules(stateCode: string, stateName: string): ComplianceRule[] {
  const s = stateCode.toLowerCase();
  return [
    ...FEDERAL_MARS,
    {
      id: `${s}-no-specific-statute`,
      text: `${stateName} has no dedicated equity-purchaser or foreclosure-rescue statute. Confirm applicable consumer-protection and fraud requirements with a licensed ${stateName} real estate attorney before closing.`,
      trigger: "always",
    },
    {
      id: `${s}-written-disclosure`,
      text: "Provide a clear written disclosure of the homeowner's net proceeds, the leaseback terms, and the investor's intent. Document all material terms before signing.",
      trigger: "default_or_foreclosure",
    },
    {
      id: `${s}-fair-consideration`,
      text: "Ensure purchase price and rent are fair and adequately supported. General fraud, unconscionability, and consumer-protection laws apply in all states.",
      trigger: "always",
    },
  ];
}

export const STATE_RULES: StateRules[] = [
  // ── Alabama ──────────────────────────────────────────────────────────────
  {
    state: "AL",
    name: "Alabama",
    statute: "No dedicated equity-purchaser statute (federal floor)",
    citation: "12 CFR §1015 (Reg O / MARS Rule)",
    cancellationDays: 0,
    triggersWhen: "Federal MARS Rule applies when marketing foreclosure or mortgage-relief assistance.",
    rules: baselineRules("AL", "Alabama"),
    notes: [
      "Alabama has no dedicated equity-purchaser or foreclosure-rescue statute. The Alabama Deceptive Trade Practices Act (Ala. Code §8-19-1 et seq.) and general common-law fraud prohibitions still apply.",
    ],
  },
  // ── Alaska ────────────────────────────────────────────────────────────────
  {
    state: "AK",
    name: "Alaska",
    statute: "No dedicated equity-purchaser statute (federal floor)",
    citation: "12 CFR §1015 (Reg O / MARS Rule)",
    cancellationDays: 0,
    triggersWhen: "Federal MARS Rule applies when marketing foreclosure or mortgage-relief assistance.",
    rules: baselineRules("AK", "Alaska"),
    notes: [
      "Alaska has no dedicated equity-purchaser or foreclosure-rescue statute. Alaska Unfair Trade Practices and Consumer Protection Act (AS 45.50.471 et seq.) provides general consumer fraud protections.",
    ],
  },
  // ── Arizona ───────────────────────────────────────────────────────────────
  {
    state: "AZ",
    name: "Arizona",
    statute: "No dedicated equity-purchaser statute (federal floor)",
    citation: "12 CFR §1015 (Reg O / MARS Rule)",
    cancellationDays: 0,
    triggersWhen: "Federal MARS Rule applies when marketing foreclosure or mortgage-relief assistance.",
    rules: baselineRules("AZ", "Arizona"),
    notes: [
      "Arizona has no dedicated equity-purchaser statute. The Arizona Consumer Fraud Act (A.R.S. §44-1521 et seq.) applies broadly to deceptive practices. Arizona is a non-judicial foreclosure state, which affects timelines.",
    ],
  },
  // ── Arkansas ──────────────────────────────────────────────────────────────
  {
    state: "AR",
    name: "Arkansas",
    statute: "No dedicated equity-purchaser statute (federal floor)",
    citation: "12 CFR §1015 (Reg O / MARS Rule)",
    cancellationDays: 0,
    triggersWhen: "Federal MARS Rule applies when marketing foreclosure or mortgage-relief assistance.",
    rules: baselineRules("AR", "Arkansas"),
    notes: [
      "Arkansas has no dedicated equity-purchaser statute. The Arkansas Deceptive Trade Practices Act (A.C.A. §4-88-101 et seq.) and usury laws (A.C.A. §4-57-101) may apply.",
    ],
  },
  // ── California ────────────────────────────────────────────────────────────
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
  // ── Colorado ──────────────────────────────────────────────────────────────
  {
    state: "CO",
    name: "Colorado",
    statute: "Equity Purchaser Protection Act",
    citation: "C.R.S. §§ 38-40-101 – 38-40-111",
    cancellationDays: 3,
    triggersWhen:
      "Seller is in default or foreclosure proceedings have been initiated on a residential property.",
    rules: [
      ...FEDERAL_MARS,
      {
        id: "co-written-contract",
        text: "Use a written contract containing all required statutory disclosures before execution.",
        citation: "C.R.S. § 38-40-104",
        trigger: "default_or_foreclosure",
      },
      {
        id: "co-cancel-3-days",
        text: "Provide a 3-business-day right of rescission; attach the cancellation notice form to the contract.",
        citation: "C.R.S. § 38-40-105",
        trigger: "default_or_foreclosure",
      },
      {
        id: "co-no-recording-pre-rescission",
        text: "Do not record the deed until the rescission period has fully elapsed.",
        citation: "C.R.S. § 38-40-106",
        trigger: "default_or_foreclosure",
      },
      {
        id: "co-fair-consideration",
        text: "Transactions that do not provide fair and adequate consideration to the homeowner may be set aside as fraudulent.",
        citation: "C.R.S. § 38-40-109",
        trigger: "default_or_foreclosure",
      },
      {
        id: "co-no-poa",
        text: "Do not take a power of attorney over the property or the foreclosure proceedings from the homeowner.",
        citation: "C.R.S. § 38-40-108",
        trigger: "default_or_foreclosure",
      },
    ],
  },
  // ── Connecticut ───────────────────────────────────────────────────────────
  {
    state: "CT",
    name: "Connecticut",
    statute: "No dedicated equity-purchaser statute (federal floor)",
    citation: "12 CFR §1015 (Reg O / MARS Rule)",
    cancellationDays: 0,
    triggersWhen: "Federal MARS Rule applies when marketing foreclosure or mortgage-relief assistance.",
    rules: baselineRules("CT", "Connecticut"),
    notes: [
      "Connecticut has no dedicated equity-purchaser statute but has robust consumer protection via the Connecticut Unfair Trade Practices Act (CUTPA, Conn. Gen. Stat. §42-110b). Connecticut is a judicial foreclosure state.",
    ],
  },
  // ── Delaware ──────────────────────────────────────────────────────────────
  {
    state: "DE",
    name: "Delaware",
    statute: "No dedicated equity-purchaser statute (federal floor)",
    citation: "12 CFR §1015 (Reg O / MARS Rule)",
    cancellationDays: 0,
    triggersWhen: "Federal MARS Rule applies when marketing foreclosure or mortgage-relief assistance.",
    rules: baselineRules("DE", "Delaware"),
    notes: [
      "Delaware has no dedicated equity-purchaser statute. The Delaware Consumer Fraud Act (6 Del. C. §2511 et seq.) and general common-law fraud protections apply.",
    ],
  },
  // ── Florida ───────────────────────────────────────────────────────────────
  {
    state: "FL",
    name: "Florida",
    statute: "Mortgage Rescue Fraud Prevention Act",
    citation: "Fla. Stat. § 501.1377",
    cancellationDays: 3,
    triggersWhen:
      "Seller faces foreclosure or is in default on a residential mortgage and the transaction is marketed as foreclosure relief or assistance.",
    rules: [
      ...FEDERAL_MARS,
      {
        id: "fl-no-advance-fees",
        text: "Do not collect any advance fee or compensation before fully performing all promised services.",
        citation: "Fla. Stat. § 501.1377(3)(a)",
        trigger: "default_or_foreclosure",
      },
      {
        id: "fl-written-contract",
        text: "Provide a written contract with all material terms and a notice of the homeowner's right to cancel.",
        citation: "Fla. Stat. § 501.1377(3)(b)",
        trigger: "default_or_foreclosure",
      },
      {
        id: "fl-cancel-3-days",
        text: "Provide a 3-business-day right of rescission attached to the contract in the required format.",
        citation: "Fla. Stat. § 501.1377(3)(c)",
        trigger: "default_or_foreclosure",
      },
      {
        id: "fl-no-false-statements",
        text: "Do not make false or misleading statements about the homeowner's loan, the property value, or the transaction terms.",
        citation: "Fla. Stat. § 501.1377(3)(d)",
        trigger: "default_or_foreclosure",
      },
    ],
    notes: [
      "Florida also enforces mortgage rescue fraud under the general Florida Deceptive and Unfair Trade Practices Act (FDUTPA, Fla. Stat. §501.201). Florida is a judicial foreclosure state.",
    ],
  },
  // ── Georgia ───────────────────────────────────────────────────────────────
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
  // ── Hawaii ────────────────────────────────────────────────────────────────
  {
    state: "HI",
    name: "Hawaii",
    statute: "No dedicated equity-purchaser statute (federal floor)",
    citation: "12 CFR §1015 (Reg O / MARS Rule)",
    cancellationDays: 0,
    triggersWhen: "Federal MARS Rule applies when marketing foreclosure or mortgage-relief assistance.",
    rules: baselineRules("HI", "Hawaii"),
    notes: [
      "Hawaii has no dedicated equity-purchaser statute. Hawaii Revised Statutes Chapter 480 (Unfair and Deceptive Business Practices) provides general consumer fraud protections.",
    ],
  },
  // ── Idaho ─────────────────────────────────────────────────────────────────
  {
    state: "ID",
    name: "Idaho",
    statute: "No dedicated equity-purchaser statute (federal floor)",
    citation: "12 CFR §1015 (Reg O / MARS Rule)",
    cancellationDays: 0,
    triggersWhen: "Federal MARS Rule applies when marketing foreclosure or mortgage-relief assistance.",
    rules: baselineRules("ID", "Idaho"),
    notes: [
      "Idaho has no dedicated equity-purchaser statute. The Idaho Consumer Protection Act (I.C. §48-601 et seq.) provides general fraud protections.",
    ],
  },
  // ── Illinois ──────────────────────────────────────────────────────────────
  {
    state: "IL",
    name: "Illinois",
    statute: "Mortgage Rescue Fraud Act / Distressed Property Consultant Act",
    citation: "765 ILCS 940; 815 ILCS 513",
    cancellationDays: 3,
    triggersWhen:
      "Sale-leaseback or foreclosure-rescue arrangement with a homeowner in default or facing foreclosure on a residential property.",
    rules: [
      ...FEDERAL_MARS,
      {
        id: "il-no-advance-fees",
        text: "Do not collect any fee or compensation before fully completing all promised services or transfers.",
        citation: "765 ILCS 940/15",
        trigger: "default_or_foreclosure",
      },
      {
        id: "il-written-contract",
        text: "Use a written contract with the homeowner that identifies all services, compensation, and material terms.",
        citation: "815 ILCS 513/15",
        trigger: "default_or_foreclosure",
      },
      {
        id: "il-cancel-3-days",
        text: "Provide the homeowner a 3-business-day right to cancel; include the cancellation notice in the required format.",
        citation: "815 ILCS 513/20",
        trigger: "default_or_foreclosure",
      },
      {
        id: "il-no-misleading",
        text: "Do not make false, deceptive, or misleading statements about the homeowner's rights, the property value, or the transaction terms.",
        citation: "765 ILCS 940/10",
        trigger: "default_or_foreclosure",
      },
      {
        id: "il-no-poa",
        text: "Do not take a power of attorney over the property or related legal proceedings from the homeowner.",
        citation: "765 ILCS 940/20",
        trigger: "default_or_foreclosure",
      },
    ],
    notes: [
      "Illinois Consumer Fraud and Deceptive Business Practices Act (815 ILCS 505) also applies broadly. Violations of the Mortgage Rescue Fraud Act are Class A misdemeanors or Class 4 felonies depending on severity.",
    ],
  },
  // ── Indiana ───────────────────────────────────────────────────────────────
  {
    state: "IN",
    name: "Indiana",
    statute: "No dedicated equity-purchaser statute (federal floor)",
    citation: "12 CFR §1015 (Reg O / MARS Rule)",
    cancellationDays: 0,
    triggersWhen: "Federal MARS Rule applies when marketing foreclosure or mortgage-relief assistance.",
    rules: baselineRules("IN", "Indiana"),
    notes: [
      "Indiana has no dedicated equity-purchaser statute. Indiana's Deceptive Consumer Sales Act (I.C. §24-5-0.5) and Home Loan Practices Act (I.C. §24-9) provide relevant protections.",
    ],
  },
  // ── Iowa ──────────────────────────────────────────────────────────────────
  {
    state: "IA",
    name: "Iowa",
    statute: "No dedicated equity-purchaser statute (federal floor)",
    citation: "12 CFR §1015 (Reg O / MARS Rule)",
    cancellationDays: 0,
    triggersWhen: "Federal MARS Rule applies when marketing foreclosure or mortgage-relief assistance.",
    rules: baselineRules("IA", "Iowa"),
    notes: [
      "Iowa has no dedicated equity-purchaser statute. Iowa Consumer Fraud Act (Iowa Code §714H) applies to deceptive practices.",
    ],
  },
  // ── Kansas ────────────────────────────────────────────────────────────────
  {
    state: "KS",
    name: "Kansas",
    statute: "No dedicated equity-purchaser statute (federal floor)",
    citation: "12 CFR §1015 (Reg O / MARS Rule)",
    cancellationDays: 0,
    triggersWhen: "Federal MARS Rule applies when marketing foreclosure or mortgage-relief assistance.",
    rules: baselineRules("KS", "Kansas"),
    notes: [
      "Kansas has no dedicated equity-purchaser statute. The Kansas Consumer Protection Act (K.S.A. 50-623 et seq.) provides general consumer fraud protections.",
    ],
  },
  // ── Kentucky ──────────────────────────────────────────────────────────────
  {
    state: "KY",
    name: "Kentucky",
    statute: "No dedicated equity-purchaser statute (federal floor)",
    citation: "12 CFR §1015 (Reg O / MARS Rule)",
    cancellationDays: 0,
    triggersWhen: "Federal MARS Rule applies when marketing foreclosure or mortgage-relief assistance.",
    rules: baselineRules("KY", "Kentucky"),
    notes: [
      "Kentucky has no dedicated equity-purchaser statute. The Kentucky Consumer Protection Act (KRS 367.110 et seq.) applies to unfair or deceptive practices.",
    ],
  },
  // ── Louisiana ─────────────────────────────────────────────────────────────
  {
    state: "LA",
    name: "Louisiana",
    statute: "No dedicated equity-purchaser statute (federal floor)",
    citation: "12 CFR §1015 (Reg O / MARS Rule)",
    cancellationDays: 0,
    triggersWhen: "Federal MARS Rule applies when marketing foreclosure or mortgage-relief assistance.",
    rules: baselineRules("LA", "Louisiana"),
    notes: [
      "Louisiana has no dedicated equity-purchaser statute. Louisiana Unfair Trade Practices and Consumer Protection Law (La. Rev. Stat. §51:1401 et seq.) applies. Louisiana civil law concepts of lesion beyond moiety may provide additional protections against grossly inadequate consideration.",
    ],
  },
  // ── Maine ─────────────────────────────────────────────────────────────────
  {
    state: "ME",
    name: "Maine",
    statute: "No dedicated equity-purchaser statute (federal floor)",
    citation: "12 CFR §1015 (Reg O / MARS Rule)",
    cancellationDays: 0,
    triggersWhen: "Federal MARS Rule applies when marketing foreclosure or mortgage-relief assistance.",
    rules: baselineRules("ME", "Maine"),
    notes: [
      "Maine has no dedicated equity-purchaser statute. Maine Unfair Trade Practices Act (5 M.R.S.A. §207) and general consumer protection laws apply.",
    ],
  },
  // ── Maryland ──────────────────────────────────────────────────────────────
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
  // ── Massachusetts ─────────────────────────────────────────────────────────
  {
    state: "MA",
    name: "Massachusetts",
    statute: "Consumer Protection Act & Foreclosure Rescue Regulations",
    citation: "M.G.L. c. 93A; M.G.L. c. 244 §35A",
    cancellationDays: 3,
    triggersWhen:
      "Seller is in default or facing foreclosure on a residential property; transaction is marketed as foreclosure relief.",
    rules: [
      ...FEDERAL_MARS,
      {
        id: "ma-written-disclosures",
        text: "Provide written disclosures of all material terms including purchase price, leaseback rent, and any repurchase option.",
        citation: "M.G.L. c. 93A §2",
        trigger: "default_or_foreclosure",
      },
      {
        id: "ma-no-unfair-deceptive",
        text: "Chapter 93A prohibits unfair or deceptive acts in trade or commerce — attorney general and private rights of action allow up to treble damages.",
        citation: "M.G.L. c. 93A §§2, 9, 11",
        trigger: "default_or_foreclosure",
      },
      {
        id: "ma-cancel-3-days",
        text: "Provide a minimum 3-business-day rescission right and include a cancellation notice consistent with 93A standards.",
        trigger: "default_or_foreclosure",
      },
      {
        id: "ma-right-to-cure",
        text: "Mortgagors have a 150-day right-to-cure period before foreclosure can proceed — confirm current status with title counsel.",
        citation: "M.G.L. c. 244 §35A",
        trigger: "default_or_foreclosure",
      },
    ],
    notes: [
      "Massachusetts AG has aggressively pursued foreclosure-rescue fraud under Chapter 93A. Ensure any leaseback rent is at or below market rate and that homeowner's equity is not stripped.",
    ],
  },
  // ── Michigan ──────────────────────────────────────────────────────────────
  {
    state: "MI",
    name: "Michigan",
    statute: "Foreclosure Rescue Fraud Prevention Act",
    citation: "MCL §§ 565.951 – 565.963",
    cancellationDays: 3,
    triggersWhen:
      "Any person who represents they can assist a homeowner in foreclosure in exchange for a fee, or who takes title in a sale-leaseback arrangement from a homeowner in foreclosure.",
    rules: [
      ...FEDERAL_MARS,
      {
        id: "mi-written-contract",
        text: "Use a written contract in the required format with all disclosures; provide a copy to the homeowner immediately upon signing.",
        citation: "MCL §565.955",
        trigger: "default_or_foreclosure",
      },
      {
        id: "mi-cancel-3-days",
        text: "Provide a 3-business-day right of cancellation; attach the cancellation form to the contract.",
        citation: "MCL §565.956",
        trigger: "default_or_foreclosure",
      },
      {
        id: "mi-no-advance-fees",
        text: "Do not accept any compensation, fee, or other consideration before fully performing all services and completing the transaction.",
        citation: "MCL §565.957",
        trigger: "default_or_foreclosure",
      },
      {
        id: "mi-void-remedy",
        text: "Any transaction in violation of the Act is voidable by the homeowner, who may recover damages plus reasonable attorney fees.",
        citation: "MCL §565.960",
        trigger: "default_or_foreclosure",
      },
    ],
    notes: [
      "Michigan also has a 6-month statutory redemption period after a sheriff's sale — confirm the foreclosure timeline with title counsel.",
    ],
  },
  // ── Minnesota ─────────────────────────────────────────────────────────────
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
  // ── Mississippi ───────────────────────────────────────────────────────────
  {
    state: "MS",
    name: "Mississippi",
    statute: "No dedicated equity-purchaser statute (federal floor)",
    citation: "12 CFR §1015 (Reg O / MARS Rule)",
    cancellationDays: 0,
    triggersWhen: "Federal MARS Rule applies when marketing foreclosure or mortgage-relief assistance.",
    rules: baselineRules("MS", "Mississippi"),
    notes: [
      "Mississippi has no dedicated equity-purchaser statute. The Mississippi Consumer Protection Act (Miss. Code Ann. §75-24-1 et seq.) applies to unfair or deceptive practices.",
    ],
  },
  // ── Missouri ──────────────────────────────────────────────────────────────
  {
    state: "MO",
    name: "Missouri",
    statute: "No dedicated equity-purchaser statute (federal floor)",
    citation: "12 CFR §1015 (Reg O / MARS Rule)",
    cancellationDays: 0,
    triggersWhen: "Federal MARS Rule applies when marketing foreclosure or mortgage-relief assistance.",
    rules: baselineRules("MO", "Missouri"),
    notes: [
      "Missouri has no dedicated equity-purchaser statute. Missouri Merchandising Practices Act (Mo. Rev. Stat. §407.010 et seq.) provides general consumer fraud protections.",
    ],
  },
  // ── Montana ───────────────────────────────────────────────────────────────
  {
    state: "MT",
    name: "Montana",
    statute: "No dedicated equity-purchaser statute (federal floor)",
    citation: "12 CFR §1015 (Reg O / MARS Rule)",
    cancellationDays: 0,
    triggersWhen: "Federal MARS Rule applies when marketing foreclosure or mortgage-relief assistance.",
    rules: baselineRules("MT", "Montana"),
    notes: [
      "Montana has no dedicated equity-purchaser statute. Montana Consumer Protection Act (Mont. Code Ann. §30-14-101 et seq.) applies to deceptive practices.",
    ],
  },
  // ── Nebraska ──────────────────────────────────────────────────────────────
  {
    state: "NE",
    name: "Nebraska",
    statute: "No dedicated equity-purchaser statute (federal floor)",
    citation: "12 CFR §1015 (Reg O / MARS Rule)",
    cancellationDays: 0,
    triggersWhen: "Federal MARS Rule applies when marketing foreclosure or mortgage-relief assistance.",
    rules: baselineRules("NE", "Nebraska"),
    notes: [
      "Nebraska has no dedicated equity-purchaser statute. Nebraska Consumer Protection Act (Neb. Rev. Stat. §59-1601 et seq.) provides general fraud protections.",
    ],
  },
  // ── Nevada ────────────────────────────────────────────────────────────────
  {
    state: "NV",
    name: "Nevada",
    statute: "Nevada Foreclosure Consultant Regulations",
    citation: "Nev. Rev. Stat. §§ 645F.300 – 645F.430",
    cancellationDays: 3,
    triggersWhen:
      "Foreclosure consultant offers services to a homeowner in default or facing foreclosure on a residential property.",
    rules: [
      ...FEDERAL_MARS,
      {
        id: "nv-registration",
        text: "Foreclosure consultants must register with the Nevada Real Estate Division before rendering services.",
        citation: "Nev. Rev. Stat. § 645F.320",
        trigger: "default_or_foreclosure",
      },
      {
        id: "nv-written-contract",
        text: "Use a written contract with all NRS-required disclosures and provide a copy to the homeowner before any services begin.",
        citation: "Nev. Rev. Stat. § 645F.340",
        trigger: "default_or_foreclosure",
      },
      {
        id: "nv-cancel-3-days",
        text: "Provide the homeowner a 3-business-day right of cancellation; include the cancellation notice in the required format.",
        citation: "Nev. Rev. Stat. § 645F.345",
        trigger: "default_or_foreclosure",
      },
      {
        id: "nv-no-advance-fees",
        text: "Do not accept any compensation until after fully completing all contracted services.",
        citation: "Nev. Rev. Stat. § 645F.350",
        trigger: "default_or_foreclosure",
      },
      {
        id: "nv-no-poa",
        text: "Foreclosure consultant may not accept a power of attorney from the homeowner.",
        citation: "Nev. Rev. Stat. § 645F.355",
        trigger: "default_or_foreclosure",
      },
    ],
    notes: [
      "Nevada's foreclosure consultant statute primarily governs those charging fees for services. A direct equity purchaser in a sale-leaseback may fall outside the definition — confirm classification with Nevada counsel.",
    ],
  },
  // ── New Hampshire ─────────────────────────────────────────────────────────
  {
    state: "NH",
    name: "New Hampshire",
    statute: "No dedicated equity-purchaser statute (federal floor)",
    citation: "12 CFR §1015 (Reg O / MARS Rule)",
    cancellationDays: 0,
    triggersWhen: "Federal MARS Rule applies when marketing foreclosure or mortgage-relief assistance.",
    rules: baselineRules("NH", "New Hampshire"),
    notes: [
      "New Hampshire has no dedicated equity-purchaser statute. NH Consumer Protection Act (RSA 358-A) provides general fraud protections.",
    ],
  },
  // ── New Jersey ────────────────────────────────────────────────────────────
  {
    state: "NJ",
    name: "New Jersey",
    statute: "Foreclosure Rescue Fraud Prevention Act",
    citation: "N.J.S.A. §§ 2C:21-24 to 2C:21-24.2; N.J.A.C. 3:26",
    cancellationDays: 3,
    triggersWhen:
      "Transaction involves a homeowner in default or foreclosure and is marketed as foreclosure rescue or assistance.",
    rules: [
      ...FEDERAL_MARS,
      {
        id: "nj-no-advance-fees",
        text: "Foreclosure consultants and rescue operators may not collect fees in advance of completing services.",
        citation: "N.J.S.A. §2C:21-24",
        trigger: "default_or_foreclosure",
      },
      {
        id: "nj-written-contract",
        text: "Provide a written contract with clear disclosures of all compensation, services, and material terms before any agreement is signed.",
        citation: "N.J.A.C. 3:26-1.4",
        trigger: "default_or_foreclosure",
      },
      {
        id: "nj-cancel-3-days",
        text: "Provide a 3-business-day right of cancellation and attach the cancellation form to the contract.",
        trigger: "default_or_foreclosure",
      },
      {
        id: "nj-consumer-fraud",
        text: "New Jersey Consumer Fraud Act (N.J.S.A. 56:8-1 et seq.) allows treble damages and attorneys' fees for deceptive practices.",
        citation: "N.J.S.A. §56:8-2",
        trigger: "always",
      },
    ],
    notes: [
      "New Jersey courts have actively applied the Consumer Fraud Act to voracious sale-leaseback arrangements. Ensure purchase price is supported by an independent appraisal.",
    ],
  },
  // ── New Mexico ────────────────────────────────────────────────────────────
  {
    state: "NM",
    name: "New Mexico",
    statute: "No dedicated equity-purchaser statute (federal floor)",
    citation: "12 CFR §1015 (Reg O / MARS Rule)",
    cancellationDays: 0,
    triggersWhen: "Federal MARS Rule applies when marketing foreclosure or mortgage-relief assistance.",
    rules: baselineRules("NM", "New Mexico"),
    notes: [
      "New Mexico has no dedicated equity-purchaser statute. The Unfair Practices Act (N.M. Stat. Ann. §57-12-1 et seq.) applies to deceptive or unconscionable practices.",
    ],
  },
  // ── New York ──────────────────────────────────────────────────────────────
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
  // ── North Carolina ────────────────────────────────────────────────────────
  {
    state: "NC",
    name: "North Carolina",
    statute: "Foreclosure Rescue Fraud Act",
    citation: "N.C.G.S. §§ 45-100 to 45-115",
    cancellationDays: 3,
    triggersWhen:
      "Foreclosure rescue services or sale-leaseback arrangement offered to a homeowner in default or subject to a pending foreclosure.",
    rules: [
      ...FEDERAL_MARS,
      {
        id: "nc-written-contract",
        text: "Use a written contract with all required disclosures and provide a copy to the homeowner at signing.",
        citation: "N.C.G.S. § 45-102",
        trigger: "default_or_foreclosure",
      },
      {
        id: "nc-cancel-3-days",
        text: "Provide a 3-business-day right of rescission; attach the cancellation form and ensure the homeowner signs an acknowledgment.",
        citation: "N.C.G.S. § 45-103",
        trigger: "default_or_foreclosure",
      },
      {
        id: "nc-no-advance-fees",
        text: "Do not collect any fees or compensation prior to completing all promised services.",
        citation: "N.C.G.S. § 45-106",
        trigger: "default_or_foreclosure",
      },
      {
        id: "nc-no-transfer-pre-rescission",
        text: "Do not record a deed or transfer any interest in the property before the rescission period expires.",
        citation: "N.C.G.S. § 45-104",
        trigger: "default_or_foreclosure",
      },
    ],
    notes: [
      "North Carolina also enforces these provisions through the NC Consumer Protection Act (N.C.G.S. §75-1.1) which allows treble damages and attorney fees.",
    ],
  },
  // ── North Dakota ──────────────────────────────────────────────────────────
  {
    state: "ND",
    name: "North Dakota",
    statute: "No dedicated equity-purchaser statute (federal floor)",
    citation: "12 CFR §1015 (Reg O / MARS Rule)",
    cancellationDays: 0,
    triggersWhen: "Federal MARS Rule applies when marketing foreclosure or mortgage-relief assistance.",
    rules: baselineRules("ND", "North Dakota"),
    notes: [
      "North Dakota has no dedicated equity-purchaser statute. Consumer Fraud Act (N.D. Cent. Code §51-15-02) provides general fraud protections.",
    ],
  },
  // ── Ohio ──────────────────────────────────────────────────────────────────
  {
    state: "OH",
    name: "Ohio",
    statute: "Consumer Sales Practices Act (foreclosure rescue applications)",
    citation: "Ohio Rev. Code §§ 1345.01 – 1345.13",
    cancellationDays: 0,
    triggersWhen: "Transaction involves a homeowner in distress; general consumer protection provisions apply.",
    rules: [
      ...FEDERAL_MARS,
      {
        id: "oh-no-unfair-deceptive",
        text: "The Ohio Consumer Sales Practices Act prohibits unfair or deceptive acts in consumer transactions, including false representations about property value or transaction terms.",
        citation: "Ohio Rev. Code §1345.02",
        trigger: "always",
      },
      {
        id: "oh-written-disclosure",
        text: "Provide a written disclosure of all material transaction terms, including purchase price, leaseback rent, and any repurchase terms.",
        trigger: "default_or_foreclosure",
      },
      {
        id: "oh-fair-consideration",
        text: "Ensure the purchase price reflects fair market value; Ohio courts have voided transactions as unconscionable where equity was stripped from distressed homeowners.",
        trigger: "default_or_foreclosure",
      },
    ],
    notes: [
      "Ohio has no dedicated equity-purchaser statute. The Ohio AG and private litigants have successfully used OCSPA against predatory sale-leaseback arrangements. A statutory treble-damages remedy is available.",
    ],
  },
  // ── Oklahoma ──────────────────────────────────────────────────────────────
  {
    state: "OK",
    name: "Oklahoma",
    statute: "No dedicated equity-purchaser statute (federal floor)",
    citation: "12 CFR §1015 (Reg O / MARS Rule)",
    cancellationDays: 0,
    triggersWhen: "Federal MARS Rule applies when marketing foreclosure or mortgage-relief assistance.",
    rules: baselineRules("OK", "Oklahoma"),
    notes: [
      "Oklahoma has no dedicated equity-purchaser statute. Oklahoma Consumer Protection Act (15 O.S. §751 et seq.) provides general fraud protections.",
    ],
  },
  // ── Oregon ────────────────────────────────────────────────────────────────
  {
    state: "OR",
    name: "Oregon",
    statute: "Foreclosure Rescue Fraud Act",
    citation: "ORS §§ 86A.303 – 86A.322",
    cancellationDays: 5,
    triggersWhen:
      "Foreclosure rescue services or sale-leaseback arrangement offered to a homeowner in default or in foreclosure on a residential property.",
    rules: [
      ...FEDERAL_MARS,
      {
        id: "or-written-contract",
        text: "Use a written contract with all required ORS disclosures; provide a copy to the homeowner at signing.",
        citation: "ORS § 86A.307",
        trigger: "default_or_foreclosure",
      },
      {
        id: "or-cancel-5-days",
        text: "Provide a 5-business-day right of rescission; include the cancellation notice form in the required format.",
        citation: "ORS § 86A.309",
        trigger: "default_or_foreclosure",
      },
      {
        id: "or-no-advance-fees",
        text: "Do not collect any fee, deposit, or other consideration before completing all services and recording is complete.",
        citation: "ORS § 86A.311",
        trigger: "default_or_foreclosure",
      },
      {
        id: "or-no-transfer-pre-rescission",
        text: "Do not record a deed or encumber the property in any way during the rescission period.",
        citation: "ORS § 86A.313",
        trigger: "default_or_foreclosure",
      },
      {
        id: "or-material-disclosure",
        text: "Disclose all material terms including purchase price, rent, escalators, duration of lease, and any repurchase option.",
        citation: "ORS § 86A.307",
        trigger: "default_or_foreclosure",
      },
    ],
  },
  // ── Pennsylvania ──────────────────────────────────────────────────────────
  {
    state: "PA",
    name: "Pennsylvania",
    statute: "Unfair Trade Practices and Consumer Protection Law (foreclosure rescue applications)",
    citation: "73 P.S. §§ 201-1 to 201-9.3",
    cancellationDays: 0,
    triggersWhen: "General consumer protection provisions apply when a homeowner is in default or facing foreclosure.",
    rules: [
      ...FEDERAL_MARS,
      {
        id: "pa-no-unfair-deceptive",
        text: "UTPCPL prohibits unfair or deceptive acts in consumer transactions; attorney general and private enforcement available.",
        citation: "73 P.S. § 201-3",
        trigger: "always",
      },
      {
        id: "pa-written-disclosure",
        text: "Provide a written disclosure of all transaction terms including purchase price, leaseback rent, and any repurchase terms before signing.",
        trigger: "default_or_foreclosure",
      },
      {
        id: "pa-act-91-notice",
        text: "Pennsylvania Act 91 requires lenders to send a notice-of-default letter before beginning foreclosure — confirm whether Act 91 Notice has been sent and the homeowner understands their counseling rights.",
        citation: "35 P.S. § 1680.402c",
        trigger: "default_or_foreclosure",
      },
    ],
    notes: [
      "Pennsylvania has no dedicated equity-purchaser statute. The HEMAP program provides state-funded emergency mortgage assistance — inform homeowner of this option. Foreclosure in PA is judicial.",
    ],
  },
  // ── Rhode Island ──────────────────────────────────────────────────────────
  {
    state: "RI",
    name: "Rhode Island",
    statute: "Foreclosure Rescue Transactions Act",
    citation: "R.I. Gen. Laws §§ 34-25.3-1 to 34-25.3-10",
    cancellationDays: 3,
    triggersWhen:
      "A 'foreclosure rescue transaction' — purchaser acquires title from a homeowner in default or foreclosure and leases or options back to that homeowner.",
    rules: [
      ...FEDERAL_MARS,
      {
        id: "ri-written-contract",
        text: "Use a written contract with all required disclosures; provide a copy to the homeowner at signing.",
        citation: "R.I. Gen. Laws § 34-25.3-4",
        trigger: "default_or_foreclosure",
      },
      {
        id: "ri-cancel-3-days",
        text: "Provide a 3-business-day right of rescission; attach and explain the cancellation form.",
        citation: "R.I. Gen. Laws § 34-25.3-5",
        trigger: "default_or_foreclosure",
      },
      {
        id: "ri-no-advance-fees",
        text: "Do not accept any fee, payment, or other consideration prior to fully completing the transaction.",
        citation: "R.I. Gen. Laws § 34-25.3-7",
        trigger: "default_or_foreclosure",
      },
      {
        id: "ri-fair-consideration",
        text: "The transaction must reflect fair and adequate consideration; courts may void a transaction that strips equity from a distressed homeowner.",
        citation: "R.I. Gen. Laws § 34-25.3-8",
        trigger: "default_or_foreclosure",
      },
    ],
  },
  // ── South Carolina ────────────────────────────────────────────────────────
  {
    state: "SC",
    name: "South Carolina",
    statute: "No dedicated equity-purchaser statute (federal floor)",
    citation: "12 CFR §1015 (Reg O / MARS Rule)",
    cancellationDays: 0,
    triggersWhen: "Federal MARS Rule applies when marketing foreclosure or mortgage-relief assistance.",
    rules: baselineRules("SC", "South Carolina"),
    notes: [
      "South Carolina has no dedicated equity-purchaser statute. The South Carolina Unfair Trade Practices Act (S.C. Code §39-5-10 et seq.) and SC Consumer Protection Code provide general fraud protections.",
    ],
  },
  // ── South Dakota ──────────────────────────────────────────────────────────
  {
    state: "SD",
    name: "South Dakota",
    statute: "No dedicated equity-purchaser statute (federal floor)",
    citation: "12 CFR §1015 (Reg O / MARS Rule)",
    cancellationDays: 0,
    triggersWhen: "Federal MARS Rule applies when marketing foreclosure or mortgage-relief assistance.",
    rules: baselineRules("SD", "South Dakota"),
    notes: [
      "South Dakota has no dedicated equity-purchaser statute. General consumer fraud and deceptive business practices laws apply.",
    ],
  },
  // ── Tennessee ─────────────────────────────────────────────────────────────
  {
    state: "TN",
    name: "Tennessee",
    statute: "No dedicated equity-purchaser statute (federal floor)",
    citation: "12 CFR §1015 (Reg O / MARS Rule)",
    cancellationDays: 0,
    triggersWhen: "Federal MARS Rule applies when marketing foreclosure or mortgage-relief assistance.",
    rules: baselineRules("TN", "Tennessee"),
    notes: [
      "Tennessee has no dedicated equity-purchaser statute. Tennessee Consumer Protection Act (T.C.A. §47-18-101 et seq.) applies to unfair or deceptive acts.",
    ],
  },
  // ── Texas ─────────────────────────────────────────────────────────────────
  {
    state: "TX",
    name: "Texas",
    statute: "Texas Property Code — Residential Deed Protections",
    citation: "Tex. Prop. Code §§ 5.061 et seq.; Tex. Bus. & Com. Code §17.46",
    cancellationDays: 3,
    triggersWhen:
      "Transfer of residential real property from a homeowner, especially involving executory contracts or any leaseback arrangement.",
    rules: [
      ...FEDERAL_MARS,
      {
        id: "tx-written-disclosures",
        text: "Provide written disclosures of all material transaction terms including purchase price, leaseback terms, and any option or repurchase rights.",
        citation: "Tex. Prop. Code § 5.064",
        trigger: "default_or_foreclosure",
      },
      {
        id: "tx-no-deceptive-practices",
        text: "The Texas Deceptive Trade Practices Act (DTPA) prohibits false, misleading, or deceptive representations about the transaction — treble damages available.",
        citation: "Tex. Bus. & Com. Code §17.46",
        trigger: "always",
      },
      {
        id: "tx-cancel-3-days",
        text: "For executory contracts on residential property, Texas requires a 3-day right to rescind in certain circumstances; confirm applicability with Texas counsel.",
        citation: "Tex. Prop. Code § 5.062",
        trigger: "default_or_foreclosure",
      },
      {
        id: "tx-homestead-exemption",
        text: "Texas homestead law provides strong protections — confirm that any lien or transfer does not run afoul of Texas homestead restrictions.",
        citation: "Tex. Const. Art. XVI, §50",
        trigger: "always",
      },
    ],
    notes: [
      "Texas does not have a dedicated equity-purchaser statute comparable to CA or MN, but its strong DTPA and homestead laws provide meaningful protections. Foreclosure is non-judicial (trustees sale) and can be fast — confirm current foreclosure timeline.",
    ],
  },
  // ── Utah ──────────────────────────────────────────────────────────────────
  {
    state: "UT",
    name: "Utah",
    statute: "No dedicated equity-purchaser statute (federal floor)",
    citation: "12 CFR §1015 (Reg O / MARS Rule)",
    cancellationDays: 0,
    triggersWhen: "Federal MARS Rule applies when marketing foreclosure or mortgage-relief assistance.",
    rules: baselineRules("UT", "Utah"),
    notes: [
      "Utah has no dedicated equity-purchaser statute. Utah Consumer Sales Practices Act (Utah Code §13-11-1 et seq.) provides general fraud protections.",
    ],
  },
  // ── Vermont ───────────────────────────────────────────────────────────────
  {
    state: "VT",
    name: "Vermont",
    statute: "No dedicated equity-purchaser statute (federal floor)",
    citation: "12 CFR §1015 (Reg O / MARS Rule)",
    cancellationDays: 0,
    triggersWhen: "Federal MARS Rule applies when marketing foreclosure or mortgage-relief assistance.",
    rules: baselineRules("VT", "Vermont"),
    notes: [
      "Vermont has no dedicated equity-purchaser statute. Vermont Consumer Protection Act (9 V.S.A. §2451 et seq.) applies to deceptive practices.",
    ],
  },
  // ── Virginia ──────────────────────────────────────────────────────────────
  {
    state: "VA",
    name: "Virginia",
    statute: "No dedicated equity-purchaser statute (federal floor)",
    citation: "12 CFR §1015 (Reg O / MARS Rule)",
    cancellationDays: 0,
    triggersWhen: "Federal MARS Rule applies when marketing foreclosure or mortgage-relief assistance.",
    rules: baselineRules("VA", "Virginia"),
    notes: [
      "Virginia has no dedicated equity-purchaser statute. The Virginia Consumer Protection Act (Va. Code §59.1-196 et seq.) and fraud statutes apply. Virginia Mortgage Lender and Broker Act (Va. Code §6.2-1600 et seq.) may also be relevant.",
    ],
  },
  // ── Washington ────────────────────────────────────────────────────────────
  {
    state: "WA",
    name: "Washington",
    statute: "Distressed Home Conveyances Act",
    citation: "RCW Chapter 61.34",
    cancellationDays: 5,
    triggersWhen:
      "Purchaser acquires title to a 'distressed home' — a residential property in foreclosure or with payments more than 30 days overdue.",
    rules: [
      ...FEDERAL_MARS,
      {
        id: "wa-written-contract",
        text: "Use a written contract with all required RCW disclosures in at least 14-point type; provide a copy at signing.",
        citation: "RCW § 61.34.060",
        trigger: "default_or_foreclosure",
      },
      {
        id: "wa-cancel-5-days",
        text: "Provide a 5-business-day right of rescission; include a detachable cancellation form in the contract.",
        citation: "RCW § 61.34.070",
        trigger: "default_or_foreclosure",
      },
      {
        id: "wa-82-percent",
        text: "Transactions that do not pay the homeowner at least 82% of the property's fair market value are presumed unfair and unconscionable.",
        citation: "RCW § 61.34.110(1)",
        trigger: "default_or_foreclosure",
      },
      {
        id: "wa-fiduciary-duty",
        text: "The equity purchaser owes the homeowner a fiduciary duty; all transactions must be arm's-length and fully disclosed.",
        citation: "RCW § 61.34.110(2)",
        trigger: "default_or_foreclosure",
      },
      {
        id: "wa-no-recording-pre-rescission",
        text: "Do not record the deed, execute any leaseback, or take any security interest until the rescission period has expired.",
        citation: "RCW § 61.34.080",
        trigger: "default_or_foreclosure",
      },
      {
        id: "wa-no-advance-fees",
        text: "Do not charge the homeowner any fee or cost associated with the transaction before closing.",
        citation: "RCW § 61.34.090",
        trigger: "default_or_foreclosure",
      },
    ],
    notes: [
      "Washington's Distressed Home Conveyances Act is among the most comprehensive in the country. Violations allow the homeowner to void the transaction within 2 years and recover damages, costs, and attorney fees. Washington is a non-judicial foreclosure state.",
    ],
  },
  // ── West Virginia ─────────────────────────────────────────────────────────
  {
    state: "WV",
    name: "West Virginia",
    statute: "No dedicated equity-purchaser statute (federal floor)",
    citation: "12 CFR §1015 (Reg O / MARS Rule)",
    cancellationDays: 0,
    triggersWhen: "Federal MARS Rule applies when marketing foreclosure or mortgage-relief assistance.",
    rules: baselineRules("WV", "West Virginia"),
    notes: [
      "West Virginia has no dedicated equity-purchaser statute. West Virginia Consumer Credit and Protection Act (W.Va. Code §46A-1-101 et seq.) provides general consumer fraud protections.",
    ],
  },
  // ── Wisconsin ─────────────────────────────────────────────────────────────
  {
    state: "WI",
    name: "Wisconsin",
    statute: "No dedicated equity-purchaser statute (federal floor)",
    citation: "12 CFR §1015 (Reg O / MARS Rule)",
    cancellationDays: 0,
    triggersWhen: "Federal MARS Rule applies when marketing foreclosure or mortgage-relief assistance.",
    rules: baselineRules("WI", "Wisconsin"),
    notes: [
      "Wisconsin has no dedicated equity-purchaser statute. Wisconsin Deceptive Trade Practices Act (Wis. Stat. §100.18) and Home Improvement Trade Practices (Wis. Admin. Code ATCP 110) provide general consumer protections. Wisconsin is a judicial foreclosure state with a 12-month right of redemption.",
    ],
  },
  // ── Wyoming ───────────────────────────────────────────────────────────────
  {
    state: "WY",
    name: "Wyoming",
    statute: "No dedicated equity-purchaser statute (federal floor)",
    citation: "12 CFR §1015 (Reg O / MARS Rule)",
    cancellationDays: 0,
    triggersWhen: "Federal MARS Rule applies when marketing foreclosure or mortgage-relief assistance.",
    rules: baselineRules("WY", "Wyoming"),
    notes: [
      "Wyoming has no dedicated equity-purchaser statute. Wyoming Consumer Protection Act (Wyo. Stat. §40-12-101 et seq.) applies to deceptive practices.",
    ],
  },
  // ── Fallback ──────────────────────────────────────────────────────────────
  {
    state: "OTHER",
    name: "Other / U.S. Territory / Unspecified",
    statute: "Federal MARS Rule (Regulation O)",
    citation: "12 CFR §1015",
    cancellationDays: 0,
    triggersWhen: "Federal floor applicable nationwide when marketing mortgage assistance / foreclosure relief.",
    rules: [
      ...FEDERAL_MARS,
      {
        id: "other-check-state",
        text: "Confirm whether the deal's jurisdiction has its own equity-purchaser or foreclosure-rescue statute.",
        trigger: "always",
      },
      {
        id: "other-attorney-review",
        text: "Always have a licensed real estate attorney in the deal jurisdiction review the contract before signing.",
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
