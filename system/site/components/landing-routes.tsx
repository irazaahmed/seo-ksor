import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { ReactElement } from "react";

import { chapterStyle } from "@/lib/chapter-style";
import type { RecordEntry } from "@/lib/source";

/**
 * "Where to start" — a handful of readers, each pointed at a real chapter.
 *
 * Every destination is one of the record's own top-level chapters
 * (entriesUnder("")), the same data landing-topics.tsx reads — never a
 * fabricated page (scaffolded AGENTS.md, critical rule 1). Only the PERSONA
 * label and one-line framing are authored here, the way "Begin with these" is
 * authored UI chrome rather than record content; the title, url and lesson
 * count underneath always come from the chapter itself.
 *
 * A chapter this record does not currently hold (the owner renamed or removed
 * it) is silently dropped rather than left as a dead link — so this section
 * degrades instead of breaking when the curriculum reorganises.
 */
interface Route {
  readonly slug: string;
  readonly persona: string;
  readonly blurb: string;
}

const ROUTES: readonly Route[] = [
  {
    slug: "niche-research",
    persona: "Bilkul naya hoon, SEO kahan se seekhun?",
    blurb: "Niche aur keyword research se shuru karein — course ka pehla chapter.",
  },
  {
    slug: "on-page-and-technical-seo",
    persona: "Mera blog ya website already hai",
    blurb: "On-page aur technical fixes jo rankings ko sabse jaldi behtar karte hain.",
  },
  {
    slug: "quick-skills",
    persona: "Etsy ya local business chalata/chalati hoon",
    blurb: "Etsy listings aur local SEO jo asli customers tak pahunchaye.",
  },
  {
    slug: "ai-agents",
    persona: "AI agents se SEO kaam automate karna hai",
    blurb: "Claude, ChatGPT aur AI workers ko SEO ke kaam par lagana.",
  },
];

function slugOf(entry: RecordEntry): string {
  return entry.url.split("/").filter(Boolean).pop() ?? "";
}

export function LandingRoutes({
  entries,
}: {
  entries: readonly RecordEntry[];
}): ReactElement | null {
  const bySlug = new Map(entries.map((entry) => [slugOf(entry), entry] as const));
  const routes = ROUTES.flatMap((route) => {
    const entry = bySlug.get(route.slug);
    return entry === undefined ? [] : [{ ...route, entry }];
  });
  if (routes.length === 0) return null;

  return (
    <div className="border-t border-fd-border bg-fd-background">
      <div className="mx-auto w-full max-w-6xl px-6 py-16 sm:py-20">
        <section className="ksor-cards">
          <p className="ksor-section-label">Where to start</p>
          <h2 className="ksor-cards-head mt-2">
            <span>Pick the route that fits you</span>
          </h2>
          <ol className="ksor-cards-grid">
            {routes.map(({ slug, persona, blurb, entry }) => {
              const { icon: Icon, tone } = chapterStyle(slug);
              return (
                <li key={slug}>
                  <Link href={entry.url} className="ksor-card group" data-kind="route">
                    <span className="ksor-card-top">
                      <span className={`ksor-card-icon ksor-tone-${tone}`} aria-hidden>
                        <Icon />
                      </span>
                      <span className="ksor-card-kicker">{persona}</span>
                    </span>
                    <span className="ksor-card-title">{entry.title}</span>
                    <span className="ksor-card-desc">{blurb}</span>
                    <span className="ksor-card-foot">
                      <span>Start here</span>
                      <ArrowUpRight aria-hidden className="ksor-card-arrow" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </div>
  );
}
