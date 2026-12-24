import { describe, expect, it } from "vitest";
import { getOccasionBuyingGuide, occasionOfferSummary } from "@/lib/occasion-buying-guide";
import { SONG_CURRENCY, SONG_PRICE_CENTS } from "@/lib/pricing";
import { OCCASIONS } from "@/lib/constants";
import { formatCurrency } from "@/lib/utils";

describe("high-intent occasion gift guidance", () => {
  it("targets distinct, existing birthday and anniversary routes with useful prompts", () => {
    const birthday = getOccasionBuyingGuide("birthday", "en");
    const anniversary = getOccasionBuyingGuide("anniversary", "en");
    expect(birthday?.section.heading).toMatch(/birthday gift for the mom who has everything/);
    expect(birthday?.section.prompts).toHaveLength(3);
    expect(anniversary?.section.prompts).toHaveLength(3);
    expect(birthday?.section.id).not.toBe(anniversary?.section.id);
    expect(OCCASIONS.map((occasion) => occasion.slug)).toEqual(expect.arrayContaining(["birthday", "anniversary"]));
  });

  it("only makes the under-$20 claim when the canonical base price qualifies", () => {
    expect(getOccasionBuyingGuide("anniversary", "en", 1999, "usd")?.title).toContain("Under $20");
    for (const [price, currency] of [[2000, "usd"], [999, "eur"], [0, "usd"]] as const) {
      const guide = getOccasionBuyingGuide("anniversary", "en", price, currency);
      expect(`${guide?.title} ${guide?.section.heading}`).not.toContain("under $20");
      expect(guide?.title).not.toContain("Under $20");
    }
  });

  it("uses the canonical launch price, honest tax note, and actual audio deliverables", () => {
    const summary = occasionOfferSummary();
    expect(summary).toContain(formatCurrency(SONG_PRICE_CENTS, SONG_CURRENCY, "en-US"));
    for (const phrase of ["AI-generated", "before applicable tax", "MP3 download", "private listening link", "one guided revision", "no subscription"]) {
      expect(summary).toContain(phrase);
    }
    expect(occasionOfferSummary(2499, "usd")).toContain("$24.99");
    expect(getOccasionBuyingGuide("anniversary", "en", 2499, "usd")?.description).toContain("$24.99 USD before applicable tax");
  });

  it("leaves non-English and unrelated occasion copy unchanged", () => {
    for (const locale of ["es", "fr", "ar"]) {
      expect(getOccasionBuyingGuide("birthday", locale)).toBeUndefined();
      expect(getOccasionBuyingGuide("anniversary", locale)).toBeUndefined();
    }
    expect(getOccasionBuyingGuide("wedding", "en")).toBeUndefined();
    expect(getOccasionBuyingGuide("not-an-occasion", "en")).toBeUndefined();
  });
});
