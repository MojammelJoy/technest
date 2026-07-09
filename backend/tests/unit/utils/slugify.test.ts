import { describe, it, expect, vi } from "vitest";
import { slugify, ensureUniqueSlug } from "@utils/slugify";

describe("slugify", () => {
  it("lowercases and hyphenates a normal string", () => {
    expect(slugify("Test Laptop Pro")).toBe("test-laptop-pro");
  });

  it("strips punctuation", () => {
    expect(slugify("Wireless Headphones (2024 Edition!)")).toBe("wireless-headphones-2024-edition");
  });

  it("collapses whitespace, underscores, and dashes into a single hyphen", () => {
    expect(slugify("foo   bar_baz--qux")).toBe("foo-bar-baz-qux");
  });

  it("trims leading and trailing hyphens", () => {
    expect(slugify("  -Leading and trailing-  ")).toBe("leading-and-trailing");
  });

  it("returns an empty string for input with no word characters", () => {
    expect(slugify("!!!")).toBe("");
  });
});

describe("ensureUniqueSlug", () => {
  it("returns the base slug when it isn't taken", async () => {
    const isTaken = vi.fn().mockResolvedValue(false);
    const result = await ensureUniqueSlug("Test Product", isTaken);
    expect(result).toBe("test-product");
    expect(isTaken).toHaveBeenCalledTimes(1);
  });

  it("appends -2 when the base slug is taken once", async () => {
    const isTaken = vi.fn().mockResolvedValueOnce(true).mockResolvedValueOnce(false);
    const result = await ensureUniqueSlug("Test Product", isTaken);
    expect(result).toBe("test-product-2");
    expect(isTaken).toHaveBeenCalledTimes(2);
  });

  it("keeps incrementing the suffix until a free slug is found", async () => {
    const isTaken = vi
      .fn()
      .mockResolvedValueOnce(true)
      .mockResolvedValueOnce(true)
      .mockResolvedValueOnce(true)
      .mockResolvedValueOnce(false);
    const result = await ensureUniqueSlug("Test Product", isTaken);
    expect(result).toBe("test-product-4");
    expect(isTaken).toHaveBeenCalledTimes(4);
  });

  it("throws instead of looping forever when isTaken never reports a free slug", async () => {
    const isTaken = vi.fn().mockResolvedValue(true);
    await expect(ensureUniqueSlug("Test Product", isTaken)).rejects.toThrow(/unique slug/i);
    expect(isTaken).toHaveBeenCalledTimes(100);
  });
});
