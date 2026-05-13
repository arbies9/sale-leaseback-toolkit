// Pure-JS mirror of the calculation logic, so tests can run without a TS toolchain.
// Tests verify the math in lib/calculations.ts. If you change calculations.ts, keep
// this mirror in sync (or replace with ts-node tests during real CI).
import { test } from "node:test";
import assert from "node:assert/strict";

function monthlyPayment(principal, annualRate, termYears) {
  if (principal <= 0 || termYears <= 0) return 0;
  const r = annualRate / 12;
  const n = termYears * 12;
  if (r === 0) return principal / n;
  return (principal * r) / (1 - Math.pow(1 + r, -n));
}

function loanBalanceAfter(principal, annualRate, termYears, yearsElapsed) {
  if (principal <= 0) return 0;
  const r = annualRate / 12;
  const n = termYears * 12;
  const k = Math.min(yearsElapsed * 12, n);
  const pmt = monthlyPayment(principal, annualRate, termYears);
  if (r === 0) return Math.max(0, principal - pmt * k);
  return principal * Math.pow(1 + r, k) - pmt * ((Math.pow(1 + r, k) - 1) / r);
}

function irr(cashflows, guess = 0.1) {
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
  let lo = -0.99,
    hi = 5.0;
  const npvAt = (r) =>
    cashflows.reduce((acc, c, t) => acc + c / Math.pow(1 + r, t), 0);
  let fLo = npvAt(lo),
    fHi = npvAt(hi);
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

test("monthlyPayment: 30-year $300k @ 7% ≈ $1996", () => {
  const pmt = monthlyPayment(300000, 0.07, 30);
  assert.ok(Math.abs(pmt - 1995.91) < 0.5, `got ${pmt}`);
});

test("monthlyPayment: zero principal returns 0", () => {
  assert.equal(monthlyPayment(0, 0.07, 30), 0);
});

test("monthlyPayment: 0% rate returns straight-line", () => {
  assert.equal(monthlyPayment(120000, 0, 10), 1000);
});

test("loanBalanceAfter: balance after 0 years equals principal", () => {
  assert.ok(Math.abs(loanBalanceAfter(300000, 0.07, 30, 0) - 300000) < 0.01);
});

test("loanBalanceAfter: balance after full term ≈ 0", () => {
  assert.ok(Math.abs(loanBalanceAfter(300000, 0.07, 30, 30)) < 1);
});

test("loanBalanceAfter: balance decreases over time", () => {
  const a = loanBalanceAfter(300000, 0.07, 30, 5);
  const b = loanBalanceAfter(300000, 0.07, 30, 10);
  assert.ok(a > b, "balance should decrease");
  assert.ok(a < 300000, "should have paid some principal");
});

test("irr: trivial flat doubling over 5 years ≈ 14.87%", () => {
  // -100 today, +200 in year 5 (no interim flows)
  const r = irr([-100, 0, 0, 0, 0, 200]);
  assert.ok(Math.abs(r - 0.1487) < 0.001, `got ${r}`);
});

test("irr: simple annuity recovers known rate", () => {
  // $100 invested, $20 a year for 7 years, return ≈ 9.196%
  const r = irr([-100, 20, 20, 20, 20, 20, 20, 20]);
  assert.ok(Math.abs(r - 0.09196) < 0.001, `got ${r}`);
});

test("irr: all-negative cashflows returns NaN", () => {
  const r = irr([-100, -10, -10]);
  assert.ok(Number.isNaN(r) || r < -0.5);
});
