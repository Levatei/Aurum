import { describe, expect, it } from "vitest";
import {
  compoundRoiValue,
  parseRoiDeposits,
  simpleRoiValue,
  totalRoiPrincipal,
  weightedAverageRate,
} from "@/lib/roi";

describe("parseRoiDeposits", () => {
  it("ignores half-filled and non-positive rows", () => {
    expect(
      parseRoiDeposits([
        { id: 1, amount: "1000", rate: "12" },
        { id: 2, amount: "", rate: "5" },
        { id: 3, amount: "500", rate: "" },
        { id: 4, amount: "0", rate: "10" },
        { id: 5, amount: "100", rate: "-1" },
      ])
    ).toEqual([{ amount: 1000, rate: 12 }]);
  });
});

describe("ROI aggregation", () => {
  const deposits = [
    { amount: 1000, rate: 12 },
    { amount: 2000, rate: 6 },
  ];

  it("sums principal and weights the average rate by amount", () => {
    expect(totalRoiPrincipal(deposits)).toBe(3000);
    expect(weightedAverageRate(deposits)).toBeCloseTo(8, 5);
    expect(weightedAverageRate([])).toBeNull();
  });

  it("compounds each deposit at its own monthly rate and sums them", () => {
    const expected =
      1000 * Math.pow(1 + 12 / 100 / 12, 12) + 2000 * Math.pow(1 + 6 / 100 / 12, 12);
    expect(compoundRoiValue(deposits, 12)).toBeCloseTo(expected, 6);
  });

  it("adds simple interest without reinvesting for the same period", () => {
    expect(simpleRoiValue(deposits, 12)).toBeCloseTo(3000 + 1000 * 0.12 + 2000 * 0.06, 6);
  });

  it("has zero growth at month zero", () => {
    expect(compoundRoiValue(deposits, 0)).toBe(3000);
    expect(simpleRoiValue(deposits, 0)).toBe(3000);
  });
});
