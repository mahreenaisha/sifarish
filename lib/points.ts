import type { PointsEntry } from "./types";

export const POINTS_PER_RATING = 10;
export const WEEKLY_RATING_CAP = 5;
export const REDEEM_BLOCK_POINTS = 100;
export const REDEEM_BLOCK_RUPEES = 50;

export function getIsoWeekKey(date: Date = new Date()): string {
  const utc = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((utc.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

export function getPointsBalance(ledger: PointsEntry[]): number {
  return Math.max(
    0,
    ledger.reduce((sum, entry) => sum + entry.delta, 0)
  );
}

export function countEarnedRatingsInWeek(
  ledger: PointsEntry[],
  weekKey: string = getIsoWeekKey()
): number {
  return ledger.filter((e) => e.delta > 0 && e.weekKey === weekKey).length;
}

export function canRedeemPoints(balance: number): boolean {
  return balance >= REDEEM_BLOCK_POINTS;
}
