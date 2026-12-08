'use client';

import { useId, useState } from 'react';
import type { HelpHome } from '@/content/help';
import type { Industry, SiteStory } from '@/content/use-cases';

type Kind = Industry | 'any';
type Labels = HelpHome['useCases'];

type Words = Labels['general'];

/** The first letter of a string in capitals, whatever its script ("votre" → "Votre", "état" → "État"). */
const capitalise = (text: string) => text.replace(/^\p{Ll}/u, (c) => c.toUpperCase());

/**
 * The site has no reader: the story's own words, with what would be theirs said as "your …" in the page's language
 * (help.json useCases.general). A string that opens with a placeholder opens with a capital.
 */
export function general(text: string, words: Words): string {
  const out = text.replace(/\{(\w+)\}/g, (_, key: string) => (Object.hasOwn(words, key) ? words[key as keyof Words] : ''));
  return /^\{\w+\}/.test(text) ? capitalise(out) : out;
}

/** The kinds of business a story says something of its own for, "any" first. */
export function kindsOf(story: SiteStory): Kind[] {
  const told = new Set<Kind>(['any', ...(Object.keys(story.forYou) as Kind[]), ...story.scenarios.map((s) => s.for)]);
  return [...told].sort((a, b) => (a === 'any' ? -1 : b === 'any' ? 1 : 0));
}

/** The scenarios for one kind of business: its own first, then the general ones, three at most. */
export function scenariosFor(story: SiteStory, kind: Kind) {
  const own = story.scenarios.filter((s) => s.for === kind);
  const rest = story.scenarios.filter((s) => s.for !== kind && (s.for === 'any' || kind === 'any'));
  return [...own, ...rest].slice(0, 3);
}

/**
 * One use case on the help site: the rule, why the feature exists, what happens, what it means for each kind of
 * business (chosen by tab), and where the law asks for it, each country under its own name. Authorities are named by
 * role here; the app names them.
 */
export function UseCaseStoryView({ story, labels, heading }: { story: SiteStory; labels: Labels; heading: 'h3' | 'h5' }) {
  const id = useId();
  const kinds = kindsOf(story);
  const [kind, setKind] = useState<Kind>('any');
  const H = heading;
  const sub = heading === 'h3' ? 'text-lg font-bold' : 'font-semibold';
  const move = (at: number) => setKind(kinds[(at + kinds.length) % kinds.length]!);

  return (
    <div className="rounded-xl border border-line bg-raised p-5 shadow-sm">
      <H className={heading === 'h3' ? 'text-xl font-bold' : 'text-lg font-bold'}>{general(story.title, labels.general)}</H>
      <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="grid content-start gap-4">
          {story.rule && (
            <div>
              <p className="text-[13px] font-semibold text-muted">{labels.rule}</p>
              <p className="mt-1">{general(story.rule, labels.general)}</p>
            </div>
          )}
          <div>
            <p className="text-[13px] font-semibold text-muted">{labels.why}</p>
            <p className="mt-1">{general(story.why, labels.general)}</p>
          </div>
          <div>
            <p className="text-[13px] font-semibold text-muted">{labels.steps}</p>
            <ol className="mt-2 grid list-decimal gap-1.5 ps-6">{story.steps.map((s) => <li key={s}>{general(s, labels.general)}</li>)}</ol>
          </div>
        </div>
        {story.countries && story.countries.length > 0 && (
          <div>
            <p className="text-[13px] font-semibold text-muted">{labels.law}</p>
            <ul className="mt-2 grid gap-2">
              {story.countries.map((c) => (
                <li key={c.country} className="rounded-lg border border-line p-3 text-sm">
                  <span className="font-semibold">{c.role}</span>
                  <span className="block">{general(c.says, labels.general)}</span>
                  <span className="block text-muted">{labels.status[c.status]}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="mt-6">
        <div role="tablist" aria-label={labels.kind} className="flex flex-wrap gap-2">
          {kinds.map((k, i) => (
            <button
              key={k}
              type="button"
              role="tab"
              id={`${id}-tab-${k}`}
              aria-selected={kind === k}
              aria-controls={`${id}-panel`}
              tabIndex={kind === k ? 0 : -1}
              onClick={() => setKind(k)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') move(i + 1);
                if (e.key === 'ArrowLeft') move(i - 1);
              }}
              className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium ${kind === k ? 'border-ink bg-ink text-page' : 'border-line bg-raised hover:border-ink'}`}
            >
              {labels.industries[k]}
            </button>
          ))}
        </div>
        <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${kind}`} className="mt-4 grid gap-4">
          <div>
            <p className={sub}>{labels.forYou}</p>
            <p className="mt-1">{general(story.forYou[kind] ?? story.forYou.any!, labels.general)}</p>
          </div>
          <div>
            <p className={sub}>{labels.likeYours}</p>
            <ul className="mt-2 grid gap-2">
              {scenariosFor(story, kind).map((s) => (
                <li key={s.text} className="rounded-lg border border-line p-3">
                  {general(s.text, labels.general)}
                  <span className="mt-1 block text-xs font-semibold text-muted">{general(s.example, labels.general)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
