/**
 * Document templates for residential sale-leaseback transactions.
 *
 * These are STARTING POINTS — they are general-purpose templates and must
 * be reviewed and modified by a licensed real estate attorney in the
 * jurisdiction of the deal before being used. They are NOT legal advice.
 *
 * Each template uses {{double-brace}} merge fields that are filled in by
 * the document generator. Unfilled fields are left as bracketed placeholders.
 */

import { getStateRules } from "./states";

export interface DocumentContext {
  // Parties
  sellerName: string;
  buyerName: string;
  buyerEntity?: string;

  // Property
  propertyAddress: string;
  propertyCity: string;
  propertyState: string;
  propertyZip: string;
  apn?: string;

  // Money
  purchasePrice: number;
  mortgagePayoff: number;
  homeownerNetProceeds: number;
  monthlyRent: number;
  securityDeposit: number;
  leaseTermMonths: number;
  rentEscalator: number;          // decimal

  // Buyback
  buybackEnabled: boolean;
  buybackPrice?: number;
  buybackYear?: number;

  // Dates (ISO strings)
  effectiveDate: string;
  closingDate: string;
  rescissionDeadline: string;     // computed: closingDate + state cancellation days
}

const usd = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(n || 0);

const pctStr = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1 }).format(n || 0);

/* ------------------------------------------------------------------ */
/*  Equity Purchase Agreement                                          */
/* ------------------------------------------------------------------ */

export function equityPurchaseAgreement(ctx: DocumentContext): string {
  const state = getStateRules(ctx.propertyState);
  const buyerLine = ctx.buyerEntity ? `${ctx.buyerEntity} (by ${ctx.buyerName})` : ctx.buyerName;
  return `RESIDENTIAL EQUITY PURCHASE AGREEMENT
(Sale-Leaseback Transaction)

This Equity Purchase Agreement ("Agreement") is entered into as of ${ctx.effectiveDate} between:

  SELLER:  ${ctx.sellerName}
  BUYER:   ${buyerLine}

(each a "Party" and collectively the "Parties").

RECITALS

A. Seller is the record owner of the residential real property located at:
       ${ctx.propertyAddress}
       ${ctx.propertyCity}, ${ctx.propertyState} ${ctx.propertyZip}
       APN: ${ctx.apn ?? "[___________]"}
   (the "Property").

B. Seller wishes to sell the Property to Buyer and remain in possession
   as a tenant under a separate Residential Lease executed concurrently
   herewith (the "Leaseback").

C. The Parties acknowledge this transaction is governed by ${state.statute}
   (${state.citation}) and the federal MARS Rule (12 CFR §1015).

NOW THEREFORE the Parties agree:

1. PURCHASE PRICE.  Buyer shall pay Seller a total Purchase Price of
   ${usd(ctx.purchasePrice)}, to be applied as follows at Closing:
     (a) Payoff of existing mortgages and recorded liens:  ${usd(ctx.mortgagePayoff)}
     (b) Net cash to Seller:                                ${usd(ctx.homeownerNetProceeds)}

2. CLOSING.  Closing shall occur on ${ctx.closingDate} through a licensed
   escrow / title company in the state of ${ctx.propertyState}. Buyer shall
   not record the deed or transfer any encumbrance before Seller's
   rescission period (see Section 5) has expired.

3. CONDITION; AS-IS.  Buyer accepts the Property in its current condition
   subject only to the express representations in this Agreement.

4. CONCURRENT LEASE.  At Closing, Buyer (as landlord) and Seller (as tenant)
   shall execute the attached Residential Lease for an initial term of
   ${ctx.leaseTermMonths} months at an initial rent of ${usd(ctx.monthlyRent)} per
   month, with annual rent adjustments not exceeding ${pctStr(ctx.rentEscalator)}.

5. RIGHT TO CANCEL.  Seller may cancel this Agreement, without cause and
   without penalty, at any time before midnight of the ${state.cancellationDays}th business day
   following the later of (i) execution of this Agreement and (ii) Seller's
   receipt of a fully completed Notice of Cancellation. The deadline for
   cancellation under this Agreement is ${ctx.rescissionDeadline}.

   ${state.cancellationDays > 0 ? `THE STATUTORY NOTICE OF RIGHT TO CANCEL APPEARS IMMEDIATELY ABOVE\n   SELLER'S SIGNATURE LINE BELOW AND IS INCORPORATED BY REFERENCE.\n` : `Federal MARS disclosures apply; review state-specific cancellation\n   rules with counsel.\n`}
6. ${ctx.buybackEnabled ? `OPTION TO REPURCHASE.  Seller is granted an option to repurchase the
   Property on or before the ${ctx.buybackYear ?? "[___]"}-year anniversary of Closing for
   a price of ${usd(ctx.buybackPrice ?? 0)}, on the terms set forth in the attached
   Option Agreement.` : "NO REPURCHASE OPTION.  This Agreement does not grant Seller any\n   right or option to repurchase the Property. Seller understands they\n   are permanently relinquishing ownership."}

7. REPRESENTATIONS.  Buyer represents that (a) Buyer has not collected any
   fee from Seller prior to delivery of this written Agreement, (b) Buyer
   has not discouraged Seller from consulting independent counsel, a
   HUD-certified housing counselor, or Seller's lender, and (c) all
   statements made to Seller regarding the value of the Property and
   Seller's rights are true and complete to Buyer's knowledge.

8. INDEPENDENT ADVICE.  Buyer has advised Seller to consult with an
   independent real estate attorney and / or a HUD-certified housing
   counselor before signing.

9. GOVERNING LAW.  This Agreement is governed by the laws of ${state.name}.

10. ENTIRE AGREEMENT.  This Agreement, the concurrent Residential Lease,
    and (if applicable) the Option Agreement constitute the entire
    agreement between the Parties and supersede all prior negotiations.

NOTICE OF RIGHT TO CANCEL
(Required by ${state.statute})

You have the right to cancel this contract, without cost or penalty,
until midnight of ${ctx.rescissionDeadline}. To cancel, sign and return
the attached "Notice of Cancellation" form to Buyer at the address on
that form before the deadline.

SELLER:                                BUYER:

____________________________           ____________________________
${ctx.sellerName}                      ${buyerLine}
Date: _______________                  Date: _______________
`;
}

/* ------------------------------------------------------------------ */
/*  Notice of Cancellation                                             */
/* ------------------------------------------------------------------ */

export function noticeOfCancellation(ctx: DocumentContext): string {
  const state = getStateRules(ctx.propertyState);
  return `NOTICE OF CANCELLATION
(${state.statute} — ${state.citation})

Date:    ${ctx.effectiveDate}
To:      ${ctx.buyerName}${ctx.buyerEntity ? ` / ${ctx.buyerEntity}` : ""}
Re:      Equity Purchase Agreement for the property located at
         ${ctx.propertyAddress}, ${ctx.propertyCity}, ${ctx.propertyState} ${ctx.propertyZip}

You have the right to cancel the Equity Purchase Agreement dated
${ctx.effectiveDate} (and any concurrent lease, option, or related
agreement) without any penalty or obligation, at any time before
midnight of ${ctx.rescissionDeadline}.

To cancel, sign and date this Notice and deliver it (in person, by
overnight mail, or by any method that produces written proof of delivery)
to Buyer at the address below before the deadline:

   ${ctx.buyerName}${ctx.buyerEntity ? `\n   ${ctx.buyerEntity}` : ""}
   [BUYER MAILING ADDRESS]

I HEREBY CANCEL THE AGREEMENT.

Seller signature: _______________________________  Date: _______________
                  ${ctx.sellerName}
`;
}

/* ------------------------------------------------------------------ */
/*  Residential Lease (post-sale leaseback)                            */
/* ------------------------------------------------------------------ */

export function residentialLease(ctx: DocumentContext): string {
  return `RESIDENTIAL LEASE AGREEMENT
(Sale-Leaseback)

This Residential Lease ("Lease") is entered into as of ${ctx.closingDate}
between ${ctx.buyerEntity ?? ctx.buyerName} ("Landlord") and ${ctx.sellerName}
("Tenant"), for the property at:

   ${ctx.propertyAddress}
   ${ctx.propertyCity}, ${ctx.propertyState} ${ctx.propertyZip}
   (the "Premises").

1. TERM.  The initial term is ${ctx.leaseTermMonths} months commencing on
   ${ctx.closingDate}.

2. RENT.  Tenant shall pay rent of ${usd(ctx.monthlyRent)} per month, due
   on the 1st day of each month. Rent may be increased annually by no
   more than ${pctStr(ctx.rentEscalator)} effective on each anniversary
   of the commencement date.

3. SECURITY DEPOSIT.  Tenant shall deposit ${usd(ctx.securityDeposit)} as
   a security deposit, held in accordance with ${ctx.propertyState} law.

4. USE.  The Premises shall be used solely as a private residence by
   Tenant and Tenant's household.

5. MAINTENANCE.  Landlord shall maintain the structure, roof, exterior,
   HVAC, plumbing, and electrical systems in habitable condition. Tenant
   is responsible for routine cleaning, yard maintenance, and minor
   repairs under $${"150"}.

6. UTILITIES.  Tenant shall pay all utilities (gas, electric, water, sewer,
   trash, internet) unless otherwise specified herein.

7. INSURANCE.  Landlord shall maintain hazard insurance on the structure;
   Tenant shall maintain renter's insurance with minimum $300,000 liability.

8. ASSIGNMENT.  Tenant shall not assign this Lease or sublet the Premises
   without Landlord's prior written consent.

9. DEFAULT.  Material default (including non-payment of rent for more than
   ${"10"} days after written notice) may result in termination subject to
   ${ctx.propertyState} eviction procedures.

10. QUIET ENJOYMENT.  So long as Tenant complies with this Lease, Tenant
    shall have quiet enjoyment of the Premises.

11. ATTORNEY'S FEES.  The prevailing party in any dispute under this
    Lease shall be entitled to reasonable attorney's fees.

12. ENTIRE AGREEMENT.  This Lease, together with the Equity Purchase
    Agreement of even date and any Option Agreement, constitutes the
    entire understanding between the Parties.

LANDLORD:                              TENANT:

____________________________           ____________________________
${ctx.buyerEntity ?? ctx.buyerName}    ${ctx.sellerName}
Date: _______________                  Date: _______________
`;
}

/* ------------------------------------------------------------------ */
/*  Option to Repurchase                                               */
/* ------------------------------------------------------------------ */

export function optionToRepurchase(ctx: DocumentContext): string {
  if (!ctx.buybackEnabled) {
    return `OPTION TO REPURCHASE — NOT APPLICABLE

This transaction does not include a repurchase option. The Seller is
permanently relinquishing ownership of the Property. If a buyback was
discussed during negotiations, do not sign the Equity Purchase Agreement
until that option is reduced to writing and attached.
`;
  }
  return `OPTION TO REPURCHASE AGREEMENT

Granted on ${ctx.closingDate} by ${ctx.buyerEntity ?? ctx.buyerName}
("Owner") to ${ctx.sellerName} ("Optionee"), for the property at:

   ${ctx.propertyAddress}, ${ctx.propertyCity}, ${ctx.propertyState} ${ctx.propertyZip}

1. GRANT.  Owner grants Optionee an exclusive option to repurchase the
   Property on or before the ${ctx.buybackYear}-year anniversary of the
   date hereof (the "Option Period").

2. STRIKE PRICE.  The repurchase price shall be ${usd(ctx.buybackPrice ?? 0)},
   payable in cash or by lender-funded loan proceeds at closing.

3. EXERCISE.  Optionee may exercise this option by delivering written
   notice to Owner, accompanied by good-faith earnest money equal to
   ${usd(((ctx.buybackPrice ?? 0) * 0.01))} (1% of strike price), at any time
   during the Option Period.

4. CLOSING.  Closing on exercise shall occur within 60 days of exercise,
   through a licensed escrow / title company in ${ctx.propertyState}.

5. CONDITIONS.  Optionee must be current under the concurrent Residential
   Lease at the time of exercise and at closing on exercise.

6. NON-EXTINGUISHMENT.  This Option survives any sale or transfer of the
   Property by Owner unless and until the Option Period has expired
   without exercise.

7. RECORDATION.  A Memorandum of Option may be recorded in the official
   records of ${ctx.propertyState} to give notice to subsequent purchasers.

OWNER:                                 OPTIONEE:

____________________________           ____________________________
${ctx.buyerEntity ?? ctx.buyerName}    ${ctx.sellerName}
Date: _______________                  Date: _______________
`;
}

/* ------------------------------------------------------------------ */
/*  Required Disclosure Statement                                      */
/* ------------------------------------------------------------------ */

export function disclosureStatement(ctx: DocumentContext): string {
  const state = getStateRules(ctx.propertyState);
  return `REQUIRED DISCLOSURE STATEMENT
(Sale-Leaseback / Equity Purchase Transaction)

Property:  ${ctx.propertyAddress}, ${ctx.propertyCity}, ${ctx.propertyState} ${ctx.propertyZip}
Seller:    ${ctx.sellerName}
Buyer:     ${ctx.buyerEntity ?? ctx.buyerName}
Date:      ${ctx.effectiveDate}

PLEASE READ CAREFULLY. THIS IS NOT A LOAN. IF YOU SIGN, YOU ARE SELLING
YOUR HOME.

1. FINANCIAL TERMS
   Purchase price:                       ${usd(ctx.purchasePrice)}
   Existing mortgage / liens paid off:   ${usd(ctx.mortgagePayoff)}
   Estimated net cash to you at close:   ${usd(ctx.homeownerNetProceeds)}

2. WHAT YOU ARE GIVING UP
   - Title to the Property transfers to Buyer at closing.
   - You will no longer receive any future appreciation in the Property's
     value (unless you exercise an Option to Repurchase, if one applies).
   - You will become a tenant. If you do not pay rent under the lease,
     Buyer (now Landlord) may evict you under the procedures of ${state.name}.

3. THE LEASEBACK
   Initial monthly rent:    ${usd(ctx.monthlyRent)}
   Lease term:              ${ctx.leaseTermMonths} months
   Annual rent escalator:   ${pctStr(ctx.rentEscalator)}

4. BUYBACK
   ${ctx.buybackEnabled
     ? `You have an option to repurchase the Property on or before year ${ctx.buybackYear} for ${usd(ctx.buybackPrice ?? 0)}.\n   The market value of the Property at that time may be higher OR lower than this price.`
     : "You DO NOT have an option to repurchase the Property. Once you sign, you are giving up ownership permanently."}

5. YOUR RIGHTS
   - You have ${state.cancellationDays > 0 ? `${state.cancellationDays} business days` : "no statutory cancellation period in this state — federal MARS protections still apply"} to cancel after signing. The cancellation deadline is ${ctx.rescissionDeadline}.
   - You may consult an independent real estate attorney or HUD-certified
     housing counselor before signing. The buyer has no right to discourage
     you from doing so.
   - You do not have to pay the buyer any fee until after closing.

6. ALTERNATIVES YOU SHOULD CONSIDER
   - Loan modification with your existing lender.
   - Sale on the open market (you may net more than the price offered here).
   - Refinance, reverse mortgage (if eligible), or HELOC.
   - Short sale negotiation directly with your lender.

I HAVE READ AND UNDERSTAND THIS DISCLOSURE.

Seller signature: _______________________________  Date: _______________
                  ${ctx.sellerName}
`;
}

/* ------------------------------------------------------------------ */
/*  Hardship Letter (for short-sale lender package)                    */
/* ------------------------------------------------------------------ */

export function hardshipLetter(ctx: DocumentContext): string {
  return `[Date: ${ctx.effectiveDate}]

[Lender Name]
[Loss Mitigation Department]
[Address]
RE:  Loan #[__________]
     Property: ${ctx.propertyAddress}, ${ctx.propertyCity}, ${ctx.propertyState} ${ctx.propertyZip}
     Borrower(s): ${ctx.sellerName}

Dear Loss Mitigation Representative,

I am writing to request your approval of a short sale of the above-
referenced property because I am no longer able to maintain the monthly
mortgage payments.

The hardship that led to my inability to pay began on or about [DATE]
and is due to [briefly describe: e.g., loss of employment, medical
expenses, reduction in income, divorce, death of co-borrower, etc.].
Specifically:

   [Narrative paragraph — 4–8 sentences. Stick to facts. Attach
   supporting documents (termination letter, medical bills, bank
   statements, etc.).]

I have attempted to resolve this hardship by [list: budget cuts, loan
modification application, drawing down savings, etc.], but the income
shortfall has continued and I have exhausted reasonable alternatives.

I have received a written offer to purchase the property for
${usd(ctx.purchasePrice)}, which after payoff of the existing loan balance
of approximately ${usd(ctx.mortgagePayoff)} and customary closing costs
would result in a shortfall to your institution. I respectfully request
that you approve this short sale and waive any deficiency under
applicable law.

I understand and acknowledge that this is an arm's-length transaction.
[If a leaseback is involved, disclose it here: include language acknowledging
that the seller intends to remain in the property as a tenant of the
purchaser, and request the lender's express approval of that arrangement.
Many lenders prohibit this; do NOT sign an arm's-length affidavit that
states otherwise.]

Thank you for your consideration.

Sincerely,

____________________________
${ctx.sellerName}
[Phone] / [Email]
`;
}

/* ------------------------------------------------------------------ */
/*  Registry                                                           */
/* ------------------------------------------------------------------ */

export interface DocumentDef {
  id: string;
  title: string;
  description: string;
  render: (ctx: DocumentContext) => string;
}

export const DOCUMENTS: DocumentDef[] = [
  {
    id: "epa",
    title: "Equity Purchase Agreement",
    description: "Core sale-leaseback purchase contract with state-required notice of cancellation.",
    render: equityPurchaseAgreement,
  },
  {
    id: "noc",
    title: "Notice of Cancellation",
    description: "Stand-alone cancellation form attached to the EPA per state statute.",
    render: noticeOfCancellation,
  },
  {
    id: "lease",
    title: "Residential Lease (Leaseback)",
    description: "Concurrent lease that turns the former owner into a tenant.",
    render: residentialLease,
  },
  {
    id: "option",
    title: "Option to Repurchase",
    description: "Buyback agreement — required if you intend to let the seller repurchase.",
    render: optionToRepurchase,
  },
  {
    id: "disclosure",
    title: "Required Disclosure Statement",
    description: "Plain-language disclosure of what the seller is giving up.",
    render: disclosureStatement,
  },
  {
    id: "hardship",
    title: "Hardship Letter (short-sale)",
    description: "Lender-facing hardship letter for short-sale scenarios.",
    render: hardshipLetter,
  },
];
