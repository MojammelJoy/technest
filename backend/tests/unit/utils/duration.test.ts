import { describe, it, expect } from "vitest";
import { parseDurationToMs } from "@utils/duration";

describe("parseDurationToMs", () => {
  it.each([
    ["15m", 15 * 60 * 1000],
    ["7d", 7 * 24 * 60 * 60 * 1000],
    ["30s", 30 * 1000],
    ["2h", 2 * 60 * 60 * 1000],
  ])("parses %s correctly", (input, expected) => {
    expect(parseDurationToMs(input)).toBe(expected);
  });

  it("trims surrounding whitespace", () => {
    expect(parseDurationToMs("  15m  ")).toBe(15 * 60 * 1000);
  });

  it("throws on an invalid unit", () => {
    expect(() => parseDurationToMs("15x")).toThrow(/Invalid duration string/);
  });

  it("throws on a malformed string", () => {
    expect(() => parseDurationToMs("not-a-duration")).toThrow(/Invalid duration string/);
  });
});
