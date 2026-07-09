import { describe, it, expect } from "vitest";
import { calculateGrowthPercent, getComparisonPeriods, getBucketKey, generateBucketKeys } from "@utils/analytics";

describe("calculateGrowthPercent", () => {
  it("computes a positive percentage change", () => {
    expect(calculateGrowthPercent(150, 100)).toBe(50);
  });

  it("computes a negative percentage change", () => {
    expect(calculateGrowthPercent(50, 100)).toBe(-50);
  });

  it("rounds to one decimal place", () => {
    expect(calculateGrowthPercent(110, 90)).toBeCloseTo(22.2, 1);
  });

  it("returns 100 when previous is 0 and current is positive", () => {
    expect(calculateGrowthPercent(50, 0)).toBe(100);
  });

  it("returns 0 when both current and previous are 0", () => {
    expect(calculateGrowthPercent(0, 0)).toBe(0);
  });
});

describe("getComparisonPeriods", () => {
  it("returns adjacent, non-overlapping current/previous windows of the given length", () => {
    const { current, previous } = getComparisonPeriods(30);
    expect(previous.end.getTime()).toBe(current.start.getTime());
    expect(current.end.getTime() - current.start.getTime()).toBe(30 * 24 * 60 * 60 * 1000);
    expect(current.start.getTime() - previous.start.getTime()).toBe(30 * 24 * 60 * 60 * 1000);
  });
});

describe("getBucketKey", () => {
  it("formats a day bucket as YYYY-MM-DD", () => {
    expect(getBucketKey(new Date("2026-03-15T10:00:00Z"), "day")).toBe("2026-03-15");
  });

  it("formats a month bucket as YYYY-MM", () => {
    expect(getBucketKey(new Date("2026-03-15T10:00:00Z"), "month")).toBe("2026-03");
  });

  it("formats a week bucket as the Monday of that ISO week", () => {
    // 2026-03-18 is a Wednesday; that week's Monday is 2026-03-16
    expect(getBucketKey(new Date("2026-03-18T10:00:00Z"), "week")).toBe("2026-03-16");
  });

  it("rolls a Sunday back to the previous Monday for week buckets", () => {
    // 2026-03-15 is a Sunday; that week's Monday is 2026-03-09
    expect(getBucketKey(new Date("2026-03-15T10:00:00Z"), "week")).toBe("2026-03-09");
  });
});

describe("generateBucketKeys", () => {
  it("generates one key per day across a range", () => {
    const keys = generateBucketKeys(new Date("2026-01-01T00:00:00Z"), new Date("2026-01-03T00:00:00Z"), "day");
    expect(keys).toEqual(["2026-01-01", "2026-01-02", "2026-01-03"]);
  });

  it("de-duplicates keys within a coarser bucket (month)", () => {
    const keys = generateBucketKeys(new Date("2026-01-05T00:00:00Z"), new Date("2026-01-20T00:00:00Z"), "month");
    expect(keys).toEqual(["2026-01"]);
  });
});
