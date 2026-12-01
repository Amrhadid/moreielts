import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useMemo, useState, type ReactNode } from "react";
import { AppShell, PageHeader } from "~/components/layout/AppShell";
import { Badge } from "~/components/ui/Badge";
import { Button } from "~/components/ui/Button";
import { Card } from "~/components/ui/Card";
import { EmptyState } from "~/components/ui/EmptyState";
import { Icon } from "~/components/ui/Icon";
import { Progress } from "~/components/ui/Progress";
import {
  dictionaryTopic,
  type DictionaryEntry,
  type DictionaryTopic,
} from "~/data/dictionary";
import { PremiumGate, useAuth } from "~/lib/auth";
import { useLearnedWords, useToggleLearned } from "~/lib/practice-queries";

export const Route = createFileRoute("/dictionary/category/$slug")({
  loader: ({ params }) => {
    const topic = dictionaryTopic(params.slug);
    if (!topic) throw notFound();
    return topic;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `IELTS ${loaderData.name} vocabulary — ${loaderData.words.length} words with Arabic | MoreIELTS` },
          {
            name: "description",
            content: `${loaderData.words.length} IELTS ${loaderData.name.toLowerCase()} words with Arabic meanings, definitions, examples and collocations.`,
          },
        ]
      : [],
  }),
  component: () => (
    <PremiumGate>
      <AppShell>
        <TopicPage />
      </AppShell>
    </PremiumGate>
  ),
});

type BandFilter = "all" | 5 | 6 | 7 | 8;

function entriesOf(topic: DictionaryTopic): DictionaryEntry[] {
  return topic.words.map((word) => ({
    ...word,
    topicSlug: topic.slug,
    topicName: topic.name,
    topicNameAr: topic.name_ar,
    letter: word.word.charAt(0).toUpperCase(),
  }));
}

function TopicPage() {
  const topic = Route.useLoaderData();
  const { user } = useAuth();
  const learnedQ = useLearnedWords(Boolean(user));
  const learned = user ? (learnedQ.data ?? new Set<string>()) : new Set<string>();
  const toggle = useToggleLearned(user?.id);
  const [band, setBand] = useState<BandFilter>("all");
  const [hideLearned, setHideLearned] = useState(false);
  const [flash, setFlash] = useState(false);

  const entries = useMemo(() => entriesOf(topic), [topic]);
  const words = entries.filter(
    (entry) => (band === "all" || entry.band === band) && !(hideLearned && learned.has(entry.slug)),
  );
  const done = entries.filter((entry) => learned.has(entry.slug)).length;

  const onToggle = (slug: string, value: boolean) => {
    if (!user) return;
    toggle.mutate({ slug, learned: value });
  };

  return (
    <div>
      <nav className="text-sm text-muted" aria-label="Breadcrumb">
        <Link to="/dictionary" className="hover:text-ink">
          Dictionary
        </Link>{" "}
        / <span className="text-ink">{topic.name}</span>
      </nav>

      <p className="mt-2 text-sm text-muted">
        Not sure how to learn these words? Read <Link to="/blog/$slug" params={{ slug: "ielts-dictionary-guide" }} className="font-medium text-brand-700 underline underline-offset-4">how to use this dictionary</Link>.
      </p>

      <div className="mt-4">
        <PageHeader
          title={
            <>
              {topic.name}{" "}
              <span dir="rtl" lang="ar" className="font-sans text-base font-normal text-muted">
                {topic.name_ar}
              </span>
            </>
          }
          subtitle={`${entries.length} words examiners reward in ${topic.name.toLowerCase()} tasks.`}
          action={
            user ? (
              <div className="text-end">
                <p className="display tnum text-[1.75rem] leading-none">
                  {done}
                  <span className="text-base text-muted"> / {entries.length}</span>
                </p>
                <p className="mt-1 text-xs text-muted">words learned</p>
              </div>
            ) : undefined
          }
        />
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-line bg-surface p-0.5">
          {(["all", 5, 6, 7, 8] as const).map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBand(b)}
              aria-pressed={band === b}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                band === b ? "bg-brand-600 text-on-brand" : "text-muted hover:text-ink"
              }`}
            >
              {b === "all" ? "All" : `Band ${b}`}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-1.5 text-xs text-muted">
            <input
              type="checkbox"
              className="accent-[var(--color-brand-600)]"
              checked={hideLearned}
              onChange={(e) => setHideLearned(e.target.checked)}
            />
            Hide learned
          </label>
          <Button
            size="sm"
            variant={flash ? "secondary" : "outline"}
            onClick={() => setFlash((f) => !f)}
            disabled={!words.length}
          >
            <Icon name="repeat" size={14} /> {flash ? "List" : "Flashcards"}
          </Button>
        </div>
      </div>

      {words.length === 0 ? (
        <EmptyState
          title="No words match"
          body="Try another band, or show the words you have already learned."
        />
      ) : flash ? (
        <Flashcards
          key={`${topic.slug}:${band}:${hideLearned}`}
          words={words}
          onKnow={(slug) => onToggle(slug, true)}
        />
      ) : (
        <div className="grid gap-2.5 md:grid-cols-2">
          {words.map((entry) => (
            <WordCard
              key={entry.slug}
              entry={entry}
              learned={learned.has(entry.slug)}
              onToggle={(value) => onToggle(entry.slug, value)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function highlight(example: string, word: string): ReactNode {
  const stem = word.length > 4 ? word.slice(0, word.length - (word.endsWith("e") ? 1 : 0)) : word;
  const re = new RegExp(`(\\b${stem.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\w*)`, "i");
  const parts = example.split(re);
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <mark key={i} className="font-semibold">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

function WordCard({
  entry,
  learned,
  onToggle,
}: {
  entry: DictionaryEntry;
  learned: boolean;
  onToggle: (value: boolean) => void;
}) {
  return (
    <Card className={`p-4 ${learned ? "border-good" : ""}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-2">
            <Link
              to="/dictionary/word/$slug"
              params={{ slug: entry.slug }}
              className="display text-[1.25rem] hover:underline"
            >
              {entry.word}
            </Link>
            <span className="text-xs italic text-muted">{entry.pos}</span>
            <Badge tone={entry.band >= 7 ? "brand" : "neutral"}>Band {entry.band}</Badge>
          </div>
          <p className="mt-1 text-sm text-ink-soft">{entry.definition}</p>
        </div>
        <span dir="rtl" lang="ar" className="shrink-0 text-base font-medium">
          {entry.meaning_ar}
        </span>
      </div>
      <p className="mt-2 font-serif text-[0.9375rem] italic leading-relaxed">
        {highlight(entry.example, entry.word)}
      </p>
      {entry.collocations.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {entry.collocations.map((collocation) => (
            <span key={collocation} className="rounded-md bg-paper px-1.5 py-0.5 text-xs text-muted">
              {collocation}
            </span>
          ))}
        </div>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onToggle(!learned)}
          aria-pressed={learned}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
            learned
              ? "border-transparent bg-good-soft text-good"
              : "border-line text-muted hover:bg-paper"
          }`}
        >
          <Icon name="check" size={14} /> {learned ? "Learned" : "I know this"}
        </button>
        <Link
          to="/dictionary/word/$slug"
          params={{ slug: entry.slug }}
          className="text-xs text-muted hover:text-ink"
        >
          Open word →
        </Link>
      </div>
    </Card>
  );
}

function Flashcards({
  words: initial,
  onKnow,
}: {
  words: DictionaryEntry[];
  onKnow: (slug: string) => void;
}) {
  const [words] = useState(initial);
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  if (i >= words.length)
    return (
      <EmptyState
        title="Deck finished"
        body={`${words.length} words reviewed.`}
        action={
          <Button
            variant="outline"
            onClick={() => {
              setI(0);
              setFlipped(false);
            }}
          >
            Start again
          </Button>
        }
      />
    );
  const word = words[i];
  const next = () => {
    setFlipped(false);
    setI((x) => x + 1);
  };
  return (
    <div className="mx-auto max-w-lg">
      <Progress value={(i / words.length) * 100} className="mb-2" label="Deck progress" />
      <p className="tnum mb-3 text-center text-xs text-muted">
        {i + 1} / {words.length}
      </p>
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-pressed={flipped}
        className="block w-full rounded-card border border-line bg-surface p-8 text-center transition-colors hover:border-line-strong"
      >
        <div className="display text-[2rem] leading-tight">{word.word}</div>
        <div className="mt-1 text-xs italic text-muted">
          {word.pos} · Band {word.band}
        </div>
        {flipped ? (
          <div className="mt-5 space-y-2">
            <p dir="rtl" lang="ar" className="text-lg font-medium">
              {word.meaning_ar}
            </p>
            <p className="text-sm text-ink-soft">{word.definition}</p>
            <p className="font-serif text-sm italic">{highlight(word.example, word.word)}</p>
          </div>
        ) : (
          <p className="mt-5 text-xs text-muted">Tap to reveal</p>
        )}
      </button>
      <div className="mt-4 flex justify-center gap-3">
        <Button variant="outline" onClick={next}>
          Still learning
        </Button>
        <Button
          onClick={() => {
            onKnow(word.slug);
            next();
          }}
        >
          <Icon name="check" size={14} /> Know it
        </Button>
      </div>
    </div>
  );
}
