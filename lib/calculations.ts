import type {
  AnalysisResult,
  DealInputs,
  FairnessReason,
  FairnessScore,
  HomeownerResult,
  InvestorResult,
  YearRow,
} from "./types";

/* ------------------------------------------------------------------ */
/*  Low-level finance helpers                                          */
/* ------------------------------------------------------------------ */

/** Standard fully-amortizing fixed-rate monthly payment. */
export function monthlyPayment(
  principal: number,
  annualRate: number,
  termYears: number,
): number {
  if (principal <= 0 || termYears <= 0) return 0;
  const r = annualRate / 12;
  const n = termYears * 12;
  if (r === 0) return principal / n;
  return (principal * r) / (1 - Math.pow(1 + r, -n));
}

/** Remaining balance after `yearsElapsed` of payments. */
export function loanBalanceAfter(
  principal: number,
  annualRate: number,
  termYears: number,
  yearsElapsed: number,
): number {
  if (principal <= 0) return 0;
  const r = annualRate / 12;
  const n = termYears * 12;
  const k = Math.min(yearsElapsed * 12, n);
  const pmt = monthlyPayment(principal, annualRate, termYears);
  if (r === 0) return Math.max(0, principal - pmt * k);
  return principal * Math.pow(1 + r, k) - pmt * ((Math.pow(1 + r, k) - 1) / r);
}

/** Newton-Raphson IRR over an evenly-spaced cash flow series (annual). */
export function irr(cashflows: number[], guess = 0.1): number {
  if (cashflows.length < 2) return NaN;
  let rate = guess;
  for (let iter = 0; iter < 200; iter++) {
    let npv = 0;
    let dnpv = 0;
    for (let t = 0; t < cashflows.length; t++) {
      const denom = Math.pow(1 + rate, t);
      npv += cashflows[t] / denom;
      if (t > 0) dnpv += (-t * cashflows[t]) / (denom * (1 + rate));
    }
    if (Math.abs(npv) < 1e-7) return rate;
    if (dnpv === 0) break;
    const next = rate - npv / dnpv;
    if (!Number.isFinite(next)) break;
    if (Math.abs(next - rate) < 1e-9) return next;
    rate = next;
  }
  // Fallback: bisection between -0.99 and 5.0
  let lo = -0.99;
  let hi = 5.0;
  const npvAt = (r: number) =>
    cashflows.reduce((acc, c, t) => acc + c / Math.pow(1 + r, t), 0);
  let fLo = npvAt(lo);
  let fHi = npvAt(hi);
  if (fLo * fHi > 0) return NaN;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    const fMid = npvAt(mid);
    if (Math.abs(fMid) < 1e-7) return mid;
    if (fLo * fMid < 0) {
      hi = mid;
      fHi = fMid;
    } else {
      lo = mid;
      fLo = fMid;
    }
  }
  return (lo + hi) / 2;
}

/** NPV of a one-time future amount. */
export function pvFuture(amount: number, rate: number, years: number): number {
  return amount / Math.pow(1 + rate, years);
}

/* ------------------------------------------------------------------ */
/*  Investor side                                                      */
/* ------------------------------------------------------------------ */

export function projectInvestor(inputs: DealInputs): InvestorResult {
  const {
    purchasePrice,
    downPaymentPct,
    loanInterestRate,
    loanTermYears,
    investorClosingCostsPct,
    monthlyRent,
    annualRentEscalator,
    operatingExpenseRatio,
    holdYears,
    annualAppreciation,
    saleCostPct,
  } = inputs;

  const downPayment = purchasePrice * downPaymentPct;
  const loanAmount = purchasePrice - downPayment;
  const investorClosingCosts = purchasePrice * investorClosingCostsPct;
  const cashInvested = downPayment + investorClosingCosts;

  const monthlyDS = monthlyPayment(loanAmount, loanInterestRate, loanTermYears);
  const annualDS = monthlyDS * 12;

  const yearByYear: YearRow[] = [];
  // Cashflow series for IRR: year 0 is the cash investment (negative)
  const cfSeries: number[] = [-cashInvested];

  for (let y = 1; y <= holdYears; y++) {
    const rent =
      monthlyRent * 12 * Math.pow(1 + annualRentEscalator, y - 1);
    const egi = rent; // vacancy is folded into operatingExpenseRatio for MVP simplicity
    const opEx = egi * operatingExpenseRatio;
    const noi = egi - opEx;
    const debtService = annualDS;
    const cashFlow = noi - debtService;
    const loanBal = loanBalanceAfter(loanAmount, loanInterestRate, loanTermYears, y);
    const propertyValue =
      purchasePrice * Math.pow(1 + annualAppreciation, y);
    const equityInProperty = propertyValue - loanBal;
    yearByYear.push({
      year: y,
      rent,
      effectiveGrossIncome: egi,
      opEx,
      noi,
      debtService,
      cashFlow,
      loanBalance: loanBal,
      propertyValue,
      equityInProperty,
    });

    if (y < holdYears) {
      cfSeries.push(cashFlow);
    } else {
      const exitValue = propertyValue;
      const netSaleProceeds = exitValue * (1 - saleCostPct) - loanBal;
      cfSeries.push(cashFlow + netSaleProceeds);
    }
  }

  const last = yearByYear[yearByYear.length - 1];
  const exitValue = last.propertyValue;
  const netSaleProceeds = exitValue * (1 - saleCostPct) - last.loanBalance;
  const totalCashFlows = yearByYear.reduce((s, r) => s + r.cashFlow, 0);
  const totalProfit = totalCashFlows + netSaleProceeds - cashInvested;
  const equityMultiple =
    cashInvested > 0
      ? (totalCashFlows + netSaleProceeds) / cashInvested
      : NaN;

  const yearOne = yearByYear[0];
  const capRate = purchasePrice > 0 ? yearOne.noi / purchasePrice : 0;
  const cashOnCashYear1 =
    cashInvested > 0 ? yearOne.cashFlow / cashInvested : 0;
  const dscrYear1 =
    annualDS > 0 ? yearOne.noi / annualDS : Number.POSITIVE_INFINITY;

  return {
    cashInvested,
    loanAmount,
    monthlyDebtService: monthlyDS,
    yearOneNOI: yearOne.noi,
    capRate,
    yearOneCashFlow: yearOne.cashFlow,
    cashOnCashYear1,
    dscrYear1,
    exitValue,
    netSaleProceeds,
    totalProfit,
    equityMultiple,
    irr: irr(cfSeries),
    yearByYear,
  };
}

/* ------------------------------------------------------------------ */
/*  Homeowner side                                                     */
/* ------------------------------------------------------------------ */

export function projectHomeowner(inputs: DealInputs): HomeownerResult {
  const {
    marketValue,
    purchasePrice,
    mortgagePayoff,
    homeownerClosingCosts,
    monthlyRent,
    annualRentEscalator,
    marketRentEstimate,
    holdYears,
    buybackEnabled,
    buybackYear,
    buybackPrice,
    discountRate,
  } = inputs;

  const netCashAtClosing =
    purchasePrice - mortgagePayoff - homeownerClosingCosts;

  // If they sold on the open market instead (~6% selling costs)
  const openMarketProceeds = marketValue * 0.94 - mortgagePayoff;
  const equityVsMarketSale = netCashAtClosing - openMarketProceeds;

  // Total rent paid across the lease term
  let totalRent = 0;
  let marketRentTotal = 0;
  for (let y = 1; y <= holdYears; y++) {
    totalRent += monthlyRent * 12 * Math.pow(1 + annualRentEscalator, y - 1);
    marketRentTotal +=
      marketRentEstimate * 12 * Math.pow(1 + annualRentEscalator, y - 1);
  }
  const rentBurdenVsMarket = totalRent - marketRentTotal;

  // Buyback NPV (cost only; assumes homeowner could otherwise have a comparable
  // unit at market rent and so the buyback price itself is the marginal cost)
  const buybackNetCost =
    buybackEnabled && buybackYear > 0 && buybackPrice > 0
      ? pvFuture(buybackPrice, discountRate, buybackYear)
      : 0;

  // Foreclosure baseline: most homeowners net $0 + severe credit hit
  // (we surface that as zero cash, with a note in the UI).
  const foreclosureBaseline = 0;

  return {
    grossSalePrice: purchasePrice,
    mortgagePayoff,
    closingCosts: homeownerClosingCosts,
    netCashAtClosing,
    equityVsMarketSale,
    totalRentOverHold: totalRent,
    rentBurdenVsMarket,
    buybackNetCost,
    foreclosureBaseline,
  };
}

/* ------------------------------------------------------------------ */
/*  Fairness scoring                                                   */
/* ------------------------------------------------------------------ */

/**
 * Heuristic fairness score (0–100, higher = fairer to the homeowner).
 *
 * This is intentionally conservative: any single "fail" trigger pushes the
 * deal toward the predatory band, regardless of other strengths. These
 * thresholds are calibrated to mirror the kinds of facts courts and state
 * AGs have flagged in equity-purchase cases.
 */
export function scoreFairness(inputs: DealInputs): FairnessScore {
  let score = 100;
  const reasons: FairnessReason[] = [];

  // 1. Purchase price vs. market value
  const priceRatio = inputs.marketValue > 0
    ? inputs.purchasePrice / inputs.marketValue
    : 1;
  if (priceRatio < 0.75) {
    reasons.push({
      factor: "Purchase price",
      detail: `Offer is ${(priceRatio * 100).toFixed(0)}% of market value. Under California Civil Code §1695.13 and similar state laws, grossly inadequate consideration can be voidable.`,
      severity: "fail",
      pointsImpact: -40,
    });
    score -= 40;
  } else if (priceRatio < 0.9) {
    reasons.push({
      factor: "Purchase price",
      detail: `Offer is ${(priceRatio * 100).toFixed(0)}% of market value. Below-market by enough to scrutinize closely.`,
      severity: "warn",
      pointsImpact: -15,
    });
    score -= 15;
  } else {
    reasons.push({
      factor: "Purchase price",
      detail: `Offer is ${(priceRatio * 100).toFixed(0)}% of market value — within reasonable range.`,
      severity: "info",
      pointsImpact: 0,
    });
  }

  // 2. Rent vs. market rent
  const rentRatio = inputs.marketRentEstimate > 0
    ? inputs.monthlyRent / inputs.marketRentEstimate
    : 1;
  if (rentRatio > 1.25) {
    reasons.push({
      factor: "Lease rent",
      detail: `Initial rent is ${(rentRatio * 100).toFixed(0)}% of market rent. Above-market rent on a leaseback is a common predatory pattern.`,
      severity: "fail",
      pointsImpact: -25,
    });
    score -= 25;
  } else if (rentRatio > 1.1) {
    reasons.push({
      factor: "Lease rent",
      detail: `Initial rent is ${(rentRatio * 100).toFixed(0)}% of market rent. Slightly above market; document a justification.`,
      severity: "warn",
      pointsImpact: -10,
    });
    score -= 10;
  }

  // 3. Annual rent escalator
  if (inputs.annualRentEscalator > 0.05) {
    reasons.push({
      factor: "Rent escalator",
      detail: `Annual rent increases of ${(inputs.annualRentEscalator * 100).toFixed(1)}% will significantly outpace typical CPI; raises long-term burden.`,
      severity: "warn",
      pointsImpact: -10,
    });
    score -= 10;
  }

  // 4. Buyback option present?
  if (inputs.buybackEnabled && inputs.buybackPrice > 0) {
    const buybackPremium =
      inputs.marketValue > 0
        ? inputs.buybackPrice /
          (inputs.marketValue * Math.pow(1 + inputs.annualAppreciation, inputs.buybackYear)) -
          1
        : 0;
    if (buybackPremium > 0.15) {
      reasons.push({
        factor: "Buyback option",
        detail: `Buyback price implies a ${(buybackPremium * 100).toFixed(0)}% premium over projected market value at exercise. Premium that high effectively prices out the buyback.`,
        severity: "warn",
        pointsImpact: -10,
      });
      score -= 10;
    } else {
      reasons.push({
        factor: "Buyback option",
        detail: "Buyback option present at a reasonable strike price.",
        severity: "info",
        pointsImpact: 5,
      });
      score += 5;
    }
  } else {
    reasons.push({
      factor: "Buyback option",
      detail: "No buyback option. Homeowner permanently surrenders future appreciation.",
      severity: "info",
      pointsImpact: 0,
    });
  }

  // 5. Equity stripped vs. value
  const equityInHouse = inputs.marketValue - inputs.mortgagePayoff;
  const equityToSeller = inputs.purchasePrice - inputs.mortgagePayoff - inputs.homeownerClosingCosts;
  if (equityInHouse > 0) {
    const captureRatio = equityToSeller / equityInHouse;
    if (captureRatio < 0.5) {
      reasons.push({
        factor: "Equity capture",
        detail: `Homeowner walks with ${(captureRatio * 100).toFixed(0)}% of their gross equity. The rest is consumed by below-market price and costs.`,
        severity: "fail",
        pointsImpact: -20,
      });
      score -= 20;
    } else if (captureRatio < 0.75) {
      reasons.push({
        factor: "Equity capture",
        detail: `Homeowner walks with ${(captureRatio * 100).toFixed(0)}% of their gross equity.`,
        severity: "warn",
        pointsImpact: -5,
      });
      score -= 5;
    }
  }

  // 6. Sanity: purchase below mortgage payoff (would require short sale)
  if (inputs.purchasePrice < inputs.mortgagePayoff) {
    reasons.push({
      factor: "Short-sale territory",
      detail: "Purchase price is below mortgage payoff. Lender approval needed; most arm's-length affidavits prohibit leaseback to the seller.",
      severity: "fail",
      pointsImpact: -15,
    });
    score -= 15;
  }

  score = Math.max(0, Math.min(100, Math.round(score)));
  const band: FairnessScore["band"] =
    score >= 75 ? "fair" : score >= 50 ? "borderline" : "predatory";

  return { score, band, reasons };
}

/* ------------------------------------------------------------------ */
/*  Top-level orchestrator                                              */
/* ------------------------------------------------------------------ */

export function analyzeDeal(inputs: DealInputs): AnalysisResult {
  return {
    investor: projectInvestor(inputs),
    homeowner: projectHomeowner(inputs),
    fairness: scoreFairness(inputs),
  };
}

/* ------------------------------------------------------------------ */
/*  Formatting helpers                                                 */
/* ------------------------------------------------------------------ */

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const usd2 = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});
const pct = new Intl.NumberFormat("en-US", {
  style: "percent",
  maximumFractionDigits: 1,
});

export const fmt = {
  money: (n: number) => (Number.isFinite(n) ? usd.format(n) : "—"),
  moneyCents: (n: number) => (Number.isFinite(n) ? usd2.format(n) : "—"),
  pct: (n: number) => (Number.isFinite(n) ? pct.format(n) : "—"),
  ratio: (n: number) =>
    Number.isFinite(n) ? `${n.toFixed(2)}x` : "—",
};
