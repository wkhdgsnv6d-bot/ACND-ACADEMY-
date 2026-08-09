import type { pricingPackages } from "@/db/schema";

/**
 * Ascend package economics.
 *
 * Every number comes from the editable package assumptions and app config, so
 * changing a price or a delivery-hours estimate in Settings changes every
 * calculation and worked answer in the platform. That is a requirement of the
 * curriculum, not a convenience.
 */

export type Pkg = typeof pricingPackages.$inferSelect;

export type PackageEconomics = {
  slug: string;
  name: string;

  /* Setup */
  setupFee: number;
  deliveryHours: number;
  deliveryCost: number;
  setupGrossProfit: number;
  setupGrossMargin: number;

  /* Cost floor */
  costFloor: number;
  minimumPrice: number;
  passesCostFloor: boolean;

  /* Retainer */
  monthlyFee: number;
  monthlySupportHours: number;
  supportCost: number;
  softwareCostMonthly: number;
  retainerGrossProfit: number;
  retainerGrossMargin: number;
  passesSupportCheck: boolean;

  /* Year one */
  yearOneRevenue: number;
  yearOneHours: number;
  effectiveHourlyRate: number;
  passesRateFloor: boolean;

  /* Capacity */
  supportHoursPerYear: number;
  maxClientsAtCapacity: number;
};

export type FinanceConfig = {
  notionalLabourRate: number;
  targetGrossMargin: number;
  rateFloor: number;
  fixedCostsMonthly: number;
  personalIncomeTarget: number;
  productiveHoursYear: number;
};

export function financeConfig(config: Record<string, number>): FinanceConfig {
  return {
    notionalLabourRate: config.notional_labour_rate ?? 60,
    targetGrossMargin: config.target_gross_margin ?? 0.5,
    rateFloor: config.rate_floor ?? 80,
    fixedCostsMonthly: config.fixed_costs_monthly ?? 400,
    personalIncomeTarget: config.personal_income_target ?? 5000,
    productiveHoursYear: config.productive_hours_year ?? 1400,
  };
}

/** Non-labour direct costs assumed per setup, as a share of software cost. */
const SETUP_DIRECT_COST_MULTIPLIER = 2;

export function packageEconomics(pkg: Pkg, cfg: FinanceConfig): PackageEconomics {
  const deliveryCost = pkg.deliveryHours * cfg.notionalLabourRate;
  const directCosts = pkg.softwareCostMonthly * SETUP_DIRECT_COST_MULTIPLIER;
  const costFloor = deliveryCost + directCosts;

  // Minimum price = cost floor / (1 - target margin). Not cost x (1 + margin).
  const minimumPrice = cfg.targetGrossMargin >= 1 ? Infinity : costFloor / (1 - cfg.targetGrossMargin);

  const setupGrossProfit = pkg.setupFee - costFloor;
  const setupGrossMargin = pkg.setupFee > 0 ? setupGrossProfit / pkg.setupFee : 0;

  const supportCost = pkg.monthlySupportHours * cfg.notionalLabourRate;
  const retainerGrossProfit = pkg.monthlyFee - supportCost - pkg.softwareCostMonthly;
  const retainerGrossMargin = pkg.monthlyFee > 0 ? retainerGrossProfit / pkg.monthlyFee : 0;

  const yearOneRevenue = pkg.setupFee + pkg.monthlyFee * 12;
  // Sales/admin overhead assumed at 35% of delivery hours — the hours people forget.
  const salesAdminHours = pkg.deliveryHours * 0.35;
  const supportHoursPerYear = pkg.monthlySupportHours * 12;
  const yearOneHours = pkg.deliveryHours + salesAdminHours + supportHoursPerYear;
  const effectiveHourlyRate = yearOneHours > 0 ? yearOneRevenue / yearOneHours : 0;

  // How many of this package could you carry, leaving 30% of the year for
  // building new work and running the business?
  const usableSupportHours = cfg.productiveHoursYear * 0.3;
  const maxClientsAtCapacity = supportHoursPerYear > 0 ? Math.floor(usableSupportHours / supportHoursPerYear) : 0;

  return {
    slug: pkg.slug,
    name: pkg.name,
    setupFee: pkg.setupFee,
    deliveryHours: pkg.deliveryHours,
    deliveryCost,
    setupGrossProfit,
    setupGrossMargin,
    costFloor,
    minimumPrice,
    passesCostFloor: pkg.setupFee >= minimumPrice,
    monthlyFee: pkg.monthlyFee,
    monthlySupportHours: pkg.monthlySupportHours,
    supportCost,
    softwareCostMonthly: pkg.softwareCostMonthly,
    retainerGrossProfit,
    retainerGrossMargin,
    passesSupportCheck: retainerGrossProfit > 0,
    yearOneRevenue,
    yearOneHours,
    effectiveHourlyRate,
    passesRateFloor: effectiveHourlyRate >= cfg.rateFloor,
    supportHoursPerYear,
    maxClientsAtCapacity,
  };
}

/** Break-even client count, both for the business alone and including a living wage. */
export function breakEven(econ: PackageEconomics, cfg: FinanceConfig) {
  const contribution = econ.retainerGrossProfit;
  if (contribution <= 0) return { businessOnly: Infinity, withIncome: Infinity, contribution };
  return {
    contribution,
    businessOnly: Math.ceil(cfg.fixedCostsMonthly / contribution),
    withIncome: Math.ceil((cfg.fixedCostsMonthly + cfg.personalIncomeTarget) / contribution),
  };
}

/** Cost-of-problem chain from Module 1/3. */
export function costOfProblem(input: {
  frequencyPerMonth: number;
  lossRate: number;
  conversionRate: number;
  value: number;
}) {
  const lost = input.frequencyPerMonth * input.lossRate;
  const missedJobs = lost * input.conversionRate;
  const monthly = missedJobs * input.value;
  return {
    lostPerMonth: round(lost),
    missedJobsPerMonth: round(missedJobs),
    monthlyCost: round(monthly),
    annualCost: round(monthly * 12),
  };
}

/** Defensible price band as a share of first-year value (10-30%). */
export function valuePriceBand(annualValue: number) {
  return { low: round(annualValue * 0.1), mid: round(annualValue * 0.18), high: round(annualValue * 0.3) };
}

export function currency(n: number): string {
  if (!Number.isFinite(n)) return "—";
  return n.toLocaleString("en-AU", { style: "currency", currency: "AUD", maximumFractionDigits: 0 });
}

export function percent(n: number, digits = 0): string {
  if (!Number.isFinite(n)) return "—";
  return `${(n * 100).toFixed(digits)}%`;
}

function round(n: number) {
  return Math.round(n * 100) / 100;
}
