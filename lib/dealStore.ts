"use client";

import { useEffect, useState } from "react";
import type { DealInputs } from "./types";

export const DEFAULT_DEAL: DealInputs = {
  marketValue: 420000,
  purchasePrice: 380000,
  mortgagePayoff: 260000,
  homeownerClosingCosts: 8000,

  downPaymentPct: 0.25,
  loanInterestRate: 0.07,
  loanTermYears: 30,
  investorClosingCostsPct: 0.02,

  monthlyRent: 2600,
  annualRentEscalator: 0.03,
  operatingExpenseRatio: 0.35,
  marketRentEstimate: 2500,

  holdYears: 7,
  annualAppreciation: 0.03,
  saleCostPct: 0.07,

  buybackEnabled: true,
  buybackYear: 5,
  buybackPrice: 470000,
  discountRate: 0.06,
};

export interface DealMeta {
  // Party + location info used by the document generator and compliance page.
  state: string;          // 2-letter state code
  sellerName: string;
  buyerName: string;
  buyerEntity: string;
  propertyAddress: string;
  propertyCity: string;
  propertyZip: string;
  apn: string;
  sellerInDefault: boolean;
  effectiveDate: string;
  closingDate: string;
}

export const DEFAULT_META: DealMeta = {
  state: "CA",
  sellerName: "Jane Q. Homeowner",
  buyerName: "Investor LLC Principal",
  buyerEntity: "Acme Residential Partners LLC",
  propertyAddress: "123 Example St",
  propertyCity: "Los Angeles",
  propertyZip: "90001",
  apn: "",
  sellerInDefault: true,
  effectiveDate: new Date().toISOString().slice(0, 10),
  closingDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
};

const KEY_DEAL = "slt:deal:v1";
const KEY_META = "slt:meta:v1";

function loadFromStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

function saveToStorage<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}

export function useDeal() {
  const [deal, setDeal] = useState<DealInputs>(DEFAULT_DEAL);
  const [meta, setMeta] = useState<DealMeta>(DEFAULT_META);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate once on mount.
  useEffect(() => {
    setDeal(loadFromStorage(KEY_DEAL, DEFAULT_DEAL));
    setMeta(loadFromStorage(KEY_META, DEFAULT_META));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) saveToStorage(KEY_DEAL, deal);
  }, [deal, hydrated]);

  useEffect(() => {
    if (hydrated) saveToStorage(KEY_META, meta);
  }, [meta, hydrated]);

  const update = <K extends keyof DealInputs>(key: K, value: DealInputs[K]) =>
    setDeal((d) => ({ ...d, [key]: value }));

  const updateMeta = <K extends keyof DealMeta>(key: K, value: DealMeta[K]) =>
    setMeta((m) => ({ ...m, [key]: value }));

  const reset = () => {
    setDeal(DEFAULT_DEAL);
    setMeta(DEFAULT_META);
  };

  return { deal, meta, update, updateMeta, reset, hydrated };
}
