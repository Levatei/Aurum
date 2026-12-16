/** Input rows while editing — strings straight from the controlled inputs. */
export interface RoiDepositRow {
  id: number;
  amount: string;
  /** Annual interest rate in percent, e.g. "12.5" = 12.5% per year. */
  rate: string;
}

/** Validated deposit used by the calculations and the projection chart. */
export interface RoiDeposit {
  amount: number;
  /** Annual interest rate in percent. */
  rate: number;
}

/** Keeps only rows with a positive amount and a non-negative rate entered;
 * a half-filled row (e.g. an empty new deposit) is simply ignored instead
 * of treating its blank fields as zero and skewing the totals. */
export function parseRoiDeposits(rows: RoiDepositRow[]): RoiDeposit[] {
  const deposits: RoiDeposit[] = [];
  for (const row of rows) {
    if (row.amount.trim() === "" || row.rate.trim() === "") continue;
    const amount = Number(row.amount);
    const rate = Number(row.rate);
    if (!Number.isFinite(amount) || amount <= 0) continue;
    if (!Number.isFinite(rate) || rate < 0) continue;
    deposits.push({ amount, rate });
  }
  return deposits;
}

export function totalRoiPrincipal(deposits: RoiDeposit[]): number {
  return deposits.reduce((sum, deposit) => sum + deposit.amount, 0);
}

/** Average annual rate weighted by deposit amount — a large deposit at 5%
 * and a tiny one at 20% must not average to a meaningless in-between rate. */
export function weightedAverageRate(deposits: RoiDeposit[]): number | null {
  const principal = totalRoiPrincipal(deposits);
  if (principal <= 0) return null;
  return deposits.reduce((sum, deposit) => sum + deposit.amount * deposit.rate, 0) / principal;
}

/** Value after `months` with monthly capitalization and no withdrawals:
 * every deposit compounds at its own annual rate, then the deposits sum. */
export function compoundRoiValue(deposits: RoiDeposit[], months: number): number {
  return deposits.reduce(
    (sum, deposit) => sum + deposit.amount * Math.pow(1 + deposit.rate / 100 / 12, months),
    0
  );
}

/** Same deposits with interest withdrawn instead of reinvested — plain
 * simple interest over the same period, used for the comparison line. */
export function simpleRoiValue(deposits: RoiDeposit[], months: number): number {
  return deposits.reduce(
    (sum, deposit) => sum + deposit.amount * (1 + (deposit.rate / 100) * (months / 12)),
    0
  );
}
