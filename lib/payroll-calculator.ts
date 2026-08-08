/**
 * Ghana Payroll Calculator — PAYE + SSNIT
 *
 * Rates current as of 2026 (verified via web search, Aug 2026). Ghana's PAYE bands
 * are revised in each November Budget Statement, effective the following January —
 * these constants WILL need updating for 2027. Search "Ghana GRA PAYE bands <year>"
 * and "Ghana SSNIT insurable earnings ceiling <year>" to refresh.
 *
 * Sources (as of Aug 2026):
 * - PAYE annual bands: GHS 5,880 @ 0%, next 1,320 @ 5%, next 1,560 @ 10%,
 *   next 38,000 @ 17.5%, next 192,000 @ 25%, next 366,240 @ 30%, above 605,000 @ 35%
 *   (consistently cited across GRA-derived sources: countrytaxcalc.com, afrotools.com,
 *   jbklutse.com, teletrustghana.com)
 * - SSNIT: employee 5.5%, employer 13% of basic salary (18.5% combined), monthly
 *   insurable earnings ceiling GHS 69,000 (raised from 61,000 effective Jan 2026),
 *   floor GHS 587.79 (source: GroConsult, Ramco — citing SSNIT's official
 *   Jan 2026 statutory compliance release)
 * - SSNIT is deducted from gross salary BEFORE PAYE is calculated (teletrustghana.com,
 *   jbklutse.com, afrotools.com — majority-confirmed rule; one source disagreed, not used)
 */

// ---- SSNIT ----
export const SSNIT_EMPLOYEE_RATE = 0.055; // 5.5%
export const SSNIT_EMPLOYER_RATE = 0.13; // 13%
export const SSNIT_MONTHLY_CEILING = 69000; // GHS — max insurable earnings per month
export const SSNIT_MONTHLY_FLOOR = 587.79; // GHS — min insurable earnings per month

export function calculateSSNIT(basicSalary: number) {
  // Insurable earnings are capped at the ceiling and floored at the minimum —
  // someone earning below the floor is still assessed at the floor amount.
  const insurableEarnings = Math.min(Math.max(basicSalary, SSNIT_MONTHLY_FLOOR), SSNIT_MONTHLY_CEILING);
  return {
    employee: round2(insurableEarnings * SSNIT_EMPLOYEE_RATE),
    employer: round2(insurableEarnings * SSNIT_EMPLOYER_RATE),
  };
}

// ---- PAYE ----
// Annual bands converted to monthly by dividing by 12 (standard GRA practice).
// Each band is { upTo: cumulative monthly ceiling for this band, rate }.
// upTo = Infinity for the top band.
const PAYE_MONTHLY_BANDS = [
  { upTo: 490.0, rate: 0 }, // 5,880 / 12
  { upTo: 600.0, rate: 0.05 }, // + 1,320 / 12 = 110
  { upTo: 730.0, rate: 0.1 }, // + 1,560 / 12 = 130
  { upTo: 3896.6667, rate: 0.175 }, // + 38,000 / 12 = 3,166.67
  { upTo: 19896.6667, rate: 0.25 }, // + 192,000 / 12 = 16,000
  { upTo: 50416.6667, rate: 0.3 }, // + 366,240 / 12 = 30,520
  { upTo: Infinity, rate: 0.35 },
] as const;

/**
 * Computes monthly PAYE tax on chargeable (taxable) income using Ghana's
 * graduated bands. Each slice of income is taxed only at its own band's rate —
 * moving into a higher band never reduces take-home pay.
 */
export function calculatePAYE(taxableIncome: number): number {
  let tax = 0;
  let previousThreshold = 0;

  for (const band of PAYE_MONTHLY_BANDS) {
    if (taxableIncome <= previousThreshold) break;
    const amountInBand = Math.min(taxableIncome, band.upTo) - previousThreshold;
    tax += amountInBand * band.rate;
    previousThreshold = band.upTo;
  }

  return round2(tax);
}

// ---- Full payroll run for one employee ----
export interface PayrollInput {
  basicSalary: number;
  allowances?: number;
  otherDeductions?: number;
}

export interface PayrollResult {
  basicSalary: number;
  allowances: number;
  grossSalary: number;
  ssnitEmployee: number;
  ssnitEmployer: number;
  taxableIncome: number;
  payeTax: number;
  otherDeductions: number;
  netSalary: number;
}

export function calculatePayroll(input: PayrollInput): PayrollResult {
  const allowances = input.allowances ?? 0;
  const otherDeductions = input.otherDeductions ?? 0;
  const grossSalary = round2(input.basicSalary + allowances);

  const ssnit = calculateSSNIT(input.basicSalary);

  // SSNIT employee contribution is deducted from gross before PAYE applies.
  const taxableIncome = round2(grossSalary - ssnit.employee);
  const payeTax = calculatePAYE(taxableIncome);

  const netSalary = round2(grossSalary - ssnit.employee - payeTax - otherDeductions);

  return {
    basicSalary: round2(input.basicSalary),
    allowances: round2(allowances),
    grossSalary,
    ssnitEmployee: ssnit.employee,
    ssnitEmployer: ssnit.employer,
    taxableIncome,
    payeTax,
    otherDeductions: round2(otherDeductions),
    netSalary,
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
