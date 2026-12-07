import { useState } from "react";
import { Briefcase, Compass, Heart, Signpost } from "lucide-react";
import { THEME_ORDER, type ThemeId } from "@/data/arcana";
import { COPY, type Lang } from "@/data/copy";
import { CardBack, CardFace, Ornament } from "@/components/cards";
import { PageFrame, useReadingLang } from "@/components/language";
import { PayLink } from "@/components/offer-page";
import { Portrait } from "@/components/portrait";
import { addPick, cardById, chosenIds, composeSummary, reflectionFor } from "@/lib/reading";

const THEME_ICONS = {
  general: Compass,
  love: Heart,
  work: Briefcase,
  choice: Signpost,
} as const;

type Phase = "welcome" | "pick" | "reading";

export type BoundReading = {
  spread: number[];
  theme: ThemeId;
  question: string;
  picked: number[];
  phase: Phase;
  readOnly: boolean;
  paymentUrl: string;
  persist: (next: { theme: ThemeId; question: string; picked: number[]; phase: "welcome" | "pick" }) => Promise<boolean>;
  finish: (next: { theme: ThemeId; question: string; picked: number[] }) => Promise<boolean>;
};

export function ReadingApp({ bound }: { bound: BoundReading }) {
  const { lang, setLang, text } = useReadingLang();
  const [theme, setTheme] = useState<ThemeId>(bound.theme);
  const [question, setQuestion] = useState(bound.question);
  const [phase, setPhase] = useState<Phase>(bound.phase);
  const [spread] = useState<number[]>(bound.spread);
  const [picked, setPicked] = useState<number[]>(bound.picked);
  const [readOnly, setReadOnly] = useState(bound.readOnly);
  const [error, setError] = useState("");
  const themeMeta = text.themes[theme];
  const locked = picked.length >= 3;

  async function begin() {
    if (readOnly) return;
    setError("");
    const ok = await bound.persist({ theme, question, picked: [], phase: "pick" });
    if (!ok) {
      setError(text.startFailed);
      return;
    }
    setPicked([]);
    setPhase("pick");
  }

  async function backToWelcome() {
    if (readOnly) return;
    const ok = await bound.persist({ theme, question, picked: [], phase: "welcome" });
    if (!ok) return;
    setPicked([]);
    setPhase("welcome");
  }

  return (
    <PageFrame lang={lang} onLang={setLang}>
        {phase === "welcome" ? (
          <Welcome
            lang={lang}
            theme={theme}
            question={question}
            readOnly={readOnly}
            notice={readOnly ? text.savedOnly : undefined}
            onTheme={(next) => {
              setTheme(next);
            }}
            onQuestion={setQuestion}
            onBegin={() => {
              void begin();
            }}
          />
        ) : null}

        {phase === "pick" ? (
          <section className="rise">
            <ScreenHeading lang={lang} title={text.pickTitle} subtitle={themeMeta.title} />
            <p className="mt-4 text-lg leading-relaxed">
              {locked
                ? text.pickReady
                : text.pickNow(picked.length + 1, text.positions[(["influence", "focus", "step"] as const)[picked.length]!].title)}
            </p>
            <p className="mt-1 text-sm text-mist">{text.pickCount(picked.length)}</p>
            <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
              {spread.map((cardId, index) => {
                const order = picked.indexOf(index);
                const selected = order >= 0;
                const positionId = selected ? (["influence", "focus", "step"] as const)[order] : undefined;
                const position = positionId ? text.positions[positionId] : undefined;
                const nextId = (["influence", "focus", "step"] as const)[picked.length];
                return (
                  <li key={`${cardId}-${index}`} className="min-w-0">
                    <button
                      type="button"
                      aria-pressed={selected}
                      disabled={readOnly || (!selected && locked)}
                      onClick={() => {
                        if (readOnly || (!selected && locked)) return;
                        const next = addPick(picked, index);
                        if (next.length === picked.length) return;
                        void bound.persist({ theme, question, picked: next, phase: "pick" }).then((ok) => {
                          if (ok) setPicked(next);
                          else setError(text.startFailed);
                        });
                      }}
                      className={`w-full rounded-2xl text-start ${
                        selected
                          ? "ring-2 ring-gold ring-offset-2 ring-offset-wine"
                          : "hover:ring-2 hover:ring-mist hover:ring-offset-2 hover:ring-offset-wine"
                      } ${!selected && locked ? "opacity-50" : ""}`}
                      aria-label={
                        selected
                          ? text.ariaSelected(order + 1, position?.title ?? "")
                          : locked
                            ? text.ariaLocked(index + 1)
                            : text.ariaClosed(index + 1, nextId ? text.positions[nextId].title : "")
                      }
                    >
                      <span className="relative block">
                        <CardBack />
                        {selected ? (
                          <span className="absolute top-2 end-2 flex size-9 items-center justify-center rounded-full bg-gold font-display text-base text-ink">
                            {order + 1}
                          </span>
                        ) : null}
                      </span>
                    </button>
                    <p className="mt-2 min-h-5 text-center text-sm text-mist">
                      {position ? `${order + 1}. ${position.short}` : " "}
                    </p>
                  </li>
                );
              })}
            </ul>
            {error ? <p className="mt-3 text-sm text-gold">{error}</p> : null}
            {locked ? (
              <button
                type="button"
                onClick={() => {
                  void bound.finish({ theme, question, picked }).then((ok) => {
                    if (!ok) {
                      setError(text.startFailed);
                      return;
                    }
                    setReadOnly(true);
                    setPhase("reading");
                  });
                }}
                className="mt-2 min-h-12 w-full rounded-full bg-gold px-6 text-lg font-semibold text-ink sm:w-auto"
              >
                {text.openReading}
              </button>
            ) : null}
            {readOnly ? null : (
              <button
                type="button"
                onClick={() => {
                  void backToWelcome();
                }}
                className="mt-4 min-h-11 text-base text-mist underline decoration-gold underline-offset-4"
              >
                {text.startOver}
              </button>
            )}
          </section>
        ) : null}

        {phase === "reading" ? (
          <Reading
            lang={lang}
            theme={theme}
            themeTitle={themeMeta.title}
            question={question}
            spread={spread}
            picked={picked}
            paymentUrl={bound.paymentUrl}
            savedNote={text.savedOnly}
          />
        ) : null}

      </PageFrame>
  );
}

function ScreenHeading({ lang, title, subtitle }: { lang: Lang; title: string; subtitle: string }) {
  return (
    <div className="flex items-center gap-3">
      <Portrait lang={lang} className="size-16 shrink-0 rounded-full object-cover object-top" />
      <div className="min-w-0">
        <h1 className="font-display text-3xl leading-tight">{title}</h1>
        <p className="text-mist">{subtitle}</p>
      </div>
    </div>
  );
}

function Welcome({
  lang,
  theme,
  question,
  notice,
  readOnly,
  onTheme,
  onQuestion,
  onBegin,
}: {
  lang: Lang;
  theme: ThemeId;
  question: string;
  notice?: string;
  readOnly?: boolean;
  onTheme: (theme: ThemeId) => void;
  onQuestion: (value: string) => void;
  onBegin: () => void;
}) {
  const text = COPY[lang];
  return (
    <section>
      <h1 className="text-center font-display text-4xl leading-tight sm:text-5xl">{text.title}</h1>
      <Ornament />
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-10">
        <Portrait
          lang={lang}
          detailed
          className="mx-auto portrait-ratio w-full max-w-sm rounded-3xl object-cover object-top lg:max-w-none"
        />
        <div className="min-w-0">
          <p className="font-display text-xl leading-relaxed text-cream">{text.greeting}</p>
          {notice ? <p className="mt-4 text-sm leading-relaxed text-mist">{notice}</p> : null}
          <label htmlFor="question" className="mt-6 block text-base">
            {text.questionLabel}
            <span className="mt-1 block text-sm leading-relaxed text-mist">{text.questionHint}</span>
          </label>
          <textarea
            id="question"
            dir="auto"
            value={question}
            maxLength={300}
            rows={4}
            placeholder={text.questionPlaceholder}
            disabled={readOnly}
            onChange={(event) => onQuestion(event.target.value.slice(0, 300))}
            className="mt-3 w-full resize-y rounded-2xl border border-gold bg-cream px-4 py-3 text-base text-ink placeholder:text-wine-soft"
          />
          <p className="mt-1 text-end text-sm text-mist">{question.length}/300</p>

          <fieldset className="mt-4">
            <legend className="mb-3 text-base">{text.themeLegend}</legend>
            <div role="radiogroup" aria-label={text.themeLegend} className="grid gap-3 sm:grid-cols-2">
              {(THEME_ORDER).map((id) => {
                const item = text.themes[id];
                const selected = theme === id;
                const Icon = THEME_ICONS[id];
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    disabled={readOnly}
                    onClick={() => onTheme(id)}
                    className={`flex min-h-16 items-start gap-3 rounded-2xl border px-4 py-3 text-start ${
                      selected ? "border-gold bg-gold text-ink" : "border-gold bg-transparent text-cream"
                    }`}
                  >
                    <Icon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="block font-display text-lg leading-tight">{item.title}</span>
                      <span className={`mt-1 block text-sm leading-snug ${selected ? "text-ink" : "text-mist"}`}>
                        {item.hint}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {readOnly ? null : (
            <button
              type="button"
              onClick={onBegin}
              className="mt-6 min-h-12 w-full rounded-full bg-gold px-8 text-lg font-semibold text-ink sm:w-auto"
            >
              {text.chooseCards}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

function Reading({
  lang,
  theme,
  themeTitle,
  question,
  spread,
  picked,
  paymentUrl,
  savedNote,
}: {
  lang: Lang;
  theme: ThemeId;
  themeTitle: string;
  question: string;
  spread: number[];
  picked: number[];
  paymentUrl: string;
  savedNote: string;
}) {
  const text = COPY[lang];
  const ids = chosenIds(spread, picked);
  const trimmed = question.trim();
  const summary = composeSummary(ids, theme, trimmed.length > 0, lang);
  const reflection = reflectionFor(ids, theme, lang);
  const positionIds = ["influence", "focus", "step"] as const;

  return (
    <section className="rise">
      <ScreenHeading lang={lang} title={text.readingTitle} subtitle={themeTitle} />
      {trimmed ? (
        <blockquote className="mt-5 rounded-2xl border border-gold px-4 py-4">
          <p className="text-sm text-gold">{text.yourQuestion}</p>
          <p className="mt-2 font-display text-xl leading-relaxed break-words" dir="auto">
            «{trimmed}»
          </p>
          <p className="mt-2 text-sm leading-relaxed text-mist">{text.questionShown}</p>
        </blockquote>
      ) : (
        <p className="mt-5 text-sm leading-relaxed text-mist">{text.noQuestion}</p>
      )}

      <ol className="mt-6 flex flex-col gap-5">
        {ids.map((id, index) => {
          const card = cardById(id, lang);
          const position = text.positions[positionIds[index]!];
          return (
            <li key={`${id}-${positionIds[index]}`} className="min-w-0 rounded-3xl bg-cream p-4 text-ink sm:p-6">
              <div className="grid gap-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6">
                <div className="mx-auto w-full max-w-48 rounded-2xl bg-gold p-1 sm:mx-0">
                  <CardFace id={card.id} name={card.name} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm text-wine-soft">
                    {index + 1}. {position.title}
                  </p>
                  <h2 className="mt-1 font-display text-3xl leading-tight">{card.name}</h2>
                  <Block title={text.symbol}>{card.symbol}</Block>
                  <Block title={text.inTheme}>{card.themes[theme]}</Block>
                  <Block title={text.inPosition}>{card.positions[positionIds[index]!]}</Block>
                  <Block title={text.advice}>{card.advice}</Block>
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <section className="mt-6 rounded-3xl border border-gold px-4 py-5 sm:px-6">
        <h2 className="font-display text-2xl text-gold">{text.summaryTitle}</h2>
        <p className="mt-3 text-base leading-relaxed">{summary}</p>
        <h2 className="mt-6 font-display text-2xl text-gold">{text.reflectionTitle}</h2>
        <p className="mt-3 font-display text-xl leading-relaxed">{reflection}</p>
      </section>

      <p className="mt-6 text-sm leading-relaxed text-mist">{savedNote}</p>
      <PayLink href={paymentUrl} label={text.payAgain} missing={text.payMissing} />
    </section>
  );
}

function Block({ title, children }: { title: string; children: string }) {
  return (
    <div className="mt-4">
      <h3 className="font-display text-lg text-wine">{title}</h3>
      <p className="mt-1 text-base leading-relaxed">{children}</p>
    </div>
  );
}