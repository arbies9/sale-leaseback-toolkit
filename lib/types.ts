// Shared types across the toolkit.
// All currency values are USD; all rates are decimals (0.05 = 5%).

export interface DealInputs {
  // Property + market
  marketValue: number;            // Appraised / AVM market value
  purchasePrice: number;          // What the investor pays the homeowner
  mortgagePayoff: number;         // Balance owed on existing mortgage(s) + liens
  homeownerClosingCosts: number;  // Costs deducted from homeowner proceeds (title, escrow, etc.)

  // Investor financing
  downPaymentPct: number;         // Fraction of purchase price paid in cash (1 = all cash)
  loanInterestRate: number;       // Annual interest rate on investor's loan
  loanTermYears: number;          // Amortization term in years
  investorClosingCostsPct: number; // Investor closing costs as fraction of purchase price

  // Lease economics
  monthlyRent: number;            // Initial monthly rent the former owner pays
  annualRentEscalator: number;    // Annual rent increase (e.g. 0.03 = 3%)
  operatingExpenseRatio: number;  // OpEx as fraction of effective gross income (taxes/ins/maint/vacancy/mgmt)
  marketRentEstimate: number;     // Independently estimated market rent for fairness check

  // Hold + exit assumptions
  holdYears: number;              // Years investor expects to hold
  annualAppreciation: number;     // Annual home value appreciation
  saleCostPct: number;            // Selling costs on exit (commission, transfer tax, etc.)

  // Buyback option (optional)
  buybackEnabled: boolean;
  buybackYear: number;            // Year in which option can be exercised
  buybackPrice: number;           // Fixed buyback price (0 if formula-based not supported in MVP)
  discountRate: number;           // Used for NPV of buyback / homeowner comparisons
}

export interface InvestorResult {
  cashInvested: number;
  loanAmount: number;
  monthlyDebtService: number;
  yearOneNOI: number;
  capRate: number;
  yearOneCashFlow: number;
  cashOnCashYear1: number;
  dscrYear1: number;
  exitValue: number;
  netSaleProceeds: number;
  totalProfit: number;
  equityMultiple: number;
  irr: number;                    // Decimal annualized IRR
  yearByYear: YearRow[];
}

export interface YearRow {
  year: number;
  rent: number;                   // Annual scheduled rent
  effectiveGrossIncome: number;   // After assumed vacancy (already baked into OpEx ratio)
  opEx: number;
  noi: number;
  debtService: number;
  cashFlow: number;
  loanBalance: number;
  propertyValue: number;
  equityInProperty: number;
}

export interface HomeownerResult {
  grossSalePrice: number;
  mortgagePayoff: number;
  closingCosts: number;
  netCashAtClosing: number;
  equityVsMarketSale: number;     // Cash they'd net selling on the open market - cash they get here
  totalRentOverHold: number;
  rentBurdenVsMarket: number;     // (deal rent total - market rent total) over hold years
  buybackNetCost: number;         // Discounted out-of-pocket if exercising buyback
  foreclosureBaseline: number;    // Estimated cash if foreclosure runs its course (often $0 + credit damage)
}

export interface FairnessScore {
  score: number;                  // 0-100, higher is fairer to homeowner
  band: "fair" | "borderline" | "predatory";
  reasons: FairnessReason[];
}

export interface FairnessReason {
  factor: string;
  detail: string;
  severity: "info" | "warn" | "fail";
  pointsImpact: number;           // Negative = subtracts from fairness
}

export interface AnalysisResult {
  investor: InvestorResult;
  homeowner: HomeownerResult;
  fairness: FairnessScore;
}
