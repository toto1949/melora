import { SONG_CURRENCY, SONG_PRICE_CENTS } from "@/lib/pricing";
import { formatCurrency } from "@/lib/utils";

export type OccasionBuyingGuide = {
  title: string;
  intro: string;
  description: string;
  section: {
    id: string;
    heading: string;
    details: string;
    prompts: string[];
  };
};

export function occasionOfferSummary(
  priceCents = SONG_PRICE_CENTS,
  currency = SONG_CURRENCY,
) {
  const price = `${formatCurrency(priceCents, currency, "en-US")} ${currency.toUpperCase()}`;
  return `One AI-generated personalized audio song for ${price} (before applicable tax), including custom lyrics, an MP3 download, a private listening link, and one guided revision. One-time payment; no subscription.`;
}

/** English buyer guidance on existing occasion URLs, not new landing-page duplicates. */
export function getOccasionBuyingGuide(
  slug: string,
  locale: string,
  priceCents = SONG_PRICE_CENTS,
  currency = SONG_CURRENCY,
): OccasionBuyingGuide | undefined {
  if (locale !== "en") return undefined;

  if (slug === "birthday") {
    return {
      title: "Personalized Birthday Song Gift",
      intro:
        "Looking for a birthday surprise for the mom who has everything, or someone else you love? Turn a memory, an inside joke, or a birthday message into a personalized song.",
      description:
        "Give Mom a meaningful birthday gift: a personalized song from your memories, with custom lyrics, an MP3 download, and a private listening link.",
      section: {
        id: "birthday-gift-for-mom",
        heading: "A meaningful birthday gift for the mom who has everything",
        details:
          "Rather than buying another thing for the house, make her a song about a moment you shared. Start with a family story that makes her smile. Choose a mood that sounds like her, then give her the finished song over breakfast or send the private listening link when you are celebrating apart.",
        prompts: [
          "What did she do for you that you still remember? Think of one ordinary day, not a list of achievements.",
          "What is a family saying or funny habit she would recognize? Add how it makes you feel.",
          "What do you want her to hear on her birthday? A thank-you, a joke, or a hope for the year ahead is enough.",
        ],
      },
    };
  }

  if (slug === "anniversary") {
    const underTwenty = currency.toLowerCase() === "usd" && priceCents > 0 && priceCents < 2000;
    const price = `${formatCurrency(priceCents, currency, "en-US")} ${currency.toUpperCase()}`;
    return {
      title: underTwenty ? "Personalized Anniversary Song Under $20" : "Personalized Anniversary Song Gift",
      intro:
        "Make a custom anniversary song for your partner from the places, memories, and everyday moments you share.",
      description:
        `Give your partner a personalized anniversary song for ${price} before applicable tax. Custom lyrics, an MP3 download, and a private listening link.`,
      section: {
        id: "anniversary-gift-budget",
        heading: underTwenty ? "An anniversary song gift under $20" : "A thoughtful anniversary gift on a budget",
        details:
          "If you are looking for a gift that means more than its price tag, focus on details that belong to your relationship. The first date, a favorite place, or the moment you realized you were a team can become the heart of the song. Listen to a public sample before choosing a genre, then give the finished MP3 or private listening link as a surprise.",
        prompts: [
          "Where did the story begin? Include a place, a conversation, or a detail from the first day you met.",
          "What was one milestone you went through together, and what changed after it?",
          "What is something you hope to do together next? Add the promise or wish you want the song to end with.",
        ],
      },
    };
  }

  return undefined;
}
