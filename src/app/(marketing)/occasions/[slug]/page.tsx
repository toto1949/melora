import Link from "next/link";
import { notFound } from "next/navigation";
import { OCCASIONS } from "@/lib/constants";
import { listSamples } from "@/lib/db/repository";
import { AudioPlayer } from "@/components/player/audio-player";
import { getLocale, getMessages } from "@/lib/i18n";
import { getOccasionBuyingGuide, occasionOfferSummary } from "@/lib/occasion-buying-guide";

const giftGuides: Record<string, { title: string; intro: string; heading: string; details: string; faq: [string, string][] }> = {
  "just-because": {
    "title": "Last-Minute Digital Gift: A Personalized Song",
    "intro": "Send a personalized song inspired by a real memory. A digital gift for someone you won’t see in person, or when there’s no time to ship a package.",
    "heading": "Give them something only you could send",
    "details": "Start with their name and one detail you couldn’t put in a gift card: a running joke, the meal they always make when you visit, or the first holiday you spent together. Add the line you want them to remember. When the song is ready, send the private listening link with a short note about the memory that inspired it.",
    "faq": [
      [
        "Can I still make it personal if I’m short on time?",
        "Yes. One specific memory and a sentence about why it matters are enough to get started. Listen to a public example if you’re not sure which style to choose."
      ],
      [
        "What if I need a gift for a specific day?",
        "This is a digital gift, so nothing has to ship. Creation time can vary, so allow time to listen before sharing and don’t count on a specific delivery deadline."
      ]
    ]
  },
  "birthday": {
    "title": "Personalized Birthday Song Gift",
    "intro": "Turn an inside joke, a favorite memory, or a birthday message into a song made just for them.",
    "heading": "What to put in a birthday song",
    "details": "Start with their name and one moment you never get tired of telling. Add a detail only the two of you would recognize, then finish with what you hope this next year brings them. Play it after the cake, or send the private listening link if you’re celebrating from afar.",
    "faq": [
      [
        "What if I don’t know what to write?",
        "Start with a moment that makes you laugh or a small thing they do that you appreciate. You can tell the story in plain words; it doesn’t have to rhyme."
      ],
      [
        "Can I make it funny instead of sentimental?",
        "Yes. In Studio, choose a playful mood or a funny lyric tone, then share the joke or story you want the song to include."
      ]
    ]
  },
  "anniversary": {
    "title": "Custom Anniversary Song Gift",
    "intro": "Make a personalized song about how you met, what you’ve shared, and what you still love about your partner.",
    "heading": "How to turn your story into an anniversary song",
    "details": "Pick three moments: where it began, a turning point, and an ordinary detail you’d miss if it disappeared. Instead of writing “we’ve been through a lot,” name the night you unpacked boxes together or the coffee order they still remember. Give the song over dinner or send it as a private surprise.",
    "faq": [
      [
        "What makes a good anniversary song?",
        "One vivid moment can say more than a timeline. Include a place, a phrase you say to each other, and the message you want them to hear at the end."
      ],
      [
        "Can I gift it without posting it publicly?",
        "Yes. You can share the private listening link directly with your partner."
      ]
    ]
  },
  "wedding": {
    "title": "Custom Wedding Song Gift",
    "intro": "Create a personalized wedding song for a private first listen, a reception surprise, or a gift for the couple.",
    "heading": "Choose a moment for the song",
    "details": "For a first dance, choose a mood you can imagine moving to. For a reception surprise, tell the story from the couple’s perspective and leave out details they wouldn’t want shared with guests. If you plan to play the song at the venue, download it and test it with your DJ ahead of time.",
    "faq": [
      [
        "Can I make a wedding song for someone else?",
        "Yes. Share the couple’s names, a memory that tells you who they are together, and what you want to wish them."
      ],
      [
        "Can I download the song before the event?",
        "The personalized audio package includes an MP3 download. Check the audio and name pronunciations before your event."
      ]
    ]
  }
};

export function generateStaticParams() {
  return OCCASIONS.map((o) => ({ slug: o.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const occasion = OCCASIONS.find((o) => o.slug === slug);
  if (!occasion) return {};
  const locale = await getLocale();
  const guide = giftGuides[slug];
  const buyingGuide = getOccasionBuyingGuide(slug, locale);
  return {
    title: buyingGuide?.title ?? guide?.title ?? `Personalized ${occasion.name} Songs`,
    description: buyingGuide?.description ?? guide?.intro ?? `${occasion.description} Create a custom ${occasion.name.toLowerCase()} song from your memories with Memories to Melody.`,
    alternates: { canonical: `/occasions/${occasion.slug}` },
  };
}

export default async function OccasionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const occasion = OCCASIONS.find((o) => o.slug === slug);
  if (!occasion) notFound();
  const [samplesList, messages, locale] = await Promise.all([listSamples(), getMessages(), getLocale()]);
  const guide = locale === "en" ? giftGuides[slug] : undefined;
  const buyingGuide = getOccasionBuyingGuide(slug, locale);
  const samples = samplesList.filter((s) => s.occasion === slug);
  const copy = messages.occasions;
  const localized = copy.items[occasion.slug];

  return (
    <section className="section-pad">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-gold">{copy.detailEyebrow}</p>
        <h1 className="mt-2 font-display text-4xl text-navy md:text-6xl">{buyingGuide?.title ?? guide?.title ?? localized.name}</h1>
        <p className="mt-4 max-w-2xl prose-muted text-lg">{buyingGuide?.intro ?? guide?.intro ?? localized.description}</p>
        {guide && <p className="mt-4 max-w-2xl prose-muted">{occasionOfferSummary()}</p>}
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Link href={`/studio?occasion=${occasion.slug}`} className="btn-primary inline-flex">
            {guide ? "Create your song" : `${copy.createPrefix} ${localized.name} ${copy.createSuffix}`}
          </Link>
          {guide && <Link href="/examples" className="text-navy underline">Hear public sample songs</Link>}
        </div>
        {samples.length ? (
          <div className="mt-12 grid gap-5 lg:grid-cols-2">
            {samples.map((sample) => (
              <AudioPlayer
                key={sample.id}
                id={`occasion-${sample.id}`}
                src={sample.audioUrl}
                title={sample.title}
                subtitle={`${sample.genre} · ${sample.mood}`}
                coverUrl={sample.coverUrl}
              />
            ))}
          </div>
        ) : (
          <p className="mt-10 text-muted">{copy.emptyPrefix} {localized.name} {copy.emptySuffix}</p>
        )}
        {guide && (
          <div className="mt-12 max-w-3xl space-y-8">
            <div>
              <h2 className="font-display text-3xl text-navy">{guide.heading}</h2>
              <p className="mt-3 prose-muted">{guide.details}</p>
            </div>
            {buyingGuide && (
              <div id={buyingGuide.section.id}>
                <h2 className="font-display text-3xl text-navy">{buyingGuide.section.heading}</h2>
                <p className="mt-3 prose-muted">{buyingGuide.section.details}</p>
                <ul className="mt-4 list-disc space-y-2 pl-6 prose-muted">
                  {buyingGuide.section.prompts.map((prompt) => <li key={prompt}>{prompt}</li>)}
                </ul>
                <Link href={`/studio?occasion=${occasion.slug}`} className="btn-primary mt-6 inline-flex">Make this gift personal</Link>
              </div>
            )}
            {slug === "just-because" && (
              <div id="holiday-gift">
                <h2 className="font-display text-3xl text-navy">A digital holiday gift for someone far away</h2>
                <p className="mt-3 prose-muted">Think of a holiday tradition you share: a dish you make every year, a toast everyone knows, or the song that always comes on during the drive home. Use that detail to make the gift feel like it came from you. Send the listening link by text once it’s ready, or play the song together on a video call.</p>
                <p className="mt-4"><Link href="/examples" className="underline">Listen to public sample songs</Link></p>
              </div>
            )}
            {slug === "anniversary" && (
              <div id="valentines-day">
                <h2 className="font-display text-3xl text-navy">A personalized song for Valentine’s Day</h2>
                <p className="mt-3 prose-muted">Pick one scene you wish you could replay: the first date that went off script, a sleepy Sunday breakfast, or a drive with the windows down. Add a line you’d write in a card, then choose a style your partner would put on themselves. Give them the private listening link after dinner or play it together.</p>
              </div>
            )}
            <div>
              <h2 className="font-display text-3xl text-navy">Frequently asked questions</h2>
              <dl className="mt-4 space-y-4">
                {guide.faq.map(([question, answer]) => (
                  <div key={question}>
                    <dt className="font-semibold text-navy">{question}</dt>
                    <dd className="mt-1 prose-muted">{answer}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <nav aria-label="More song gift ideas" className="flex flex-wrap gap-4 text-navy underline">
              <Link href="/examples">Hear more sample songs</Link>
              <Link href="/pricing">See what’s included</Link>
              {Object.entries(giftGuides).filter(([key]) => key !== slug).map(([key, related]) => (
                <Link key={key} href={`/occasions/${key}`}>{related.title}</Link>
              ))}
            </nav>
          </div>
        )}
      </div>
    </section>
  );
}
