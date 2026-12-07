import { PageFrame, useReadingLang } from "@/components/language";
import { Portrait } from "@/components/portrait";

export function OpeningPass() {
  const { lang, setLang, text } = useReadingLang();
  return (
    <PageFrame lang={lang} onLang={setLang}>
      <section className="mx-auto flex max-w-lg flex-col items-center text-center">
        <Portrait lang={lang} className="size-24 rounded-full object-cover object-top" />
        <h1 className="mt-5 font-display text-4xl leading-tight">{text.title}</h1>
        <p className="mt-4 text-lg leading-relaxed">{text.opening}</p>
      </section>
    </PageFrame>
  );
}

export function ClosedPass() {
  const { lang, setLang, text } = useReadingLang();
  return (
    <PageFrame lang={lang} onLang={setLang}>
      <section className="mx-auto flex max-w-lg flex-col items-center text-center">
        <Portrait lang={lang} className="size-24 rounded-full object-cover object-top" />
        <h1 className="mt-5 font-display text-4xl leading-tight">{text.closedTitle}</h1>
        <p className="mt-4 text-lg leading-relaxed">{text.closedBody}</p>
        <a href="/" className="mt-6 inline-flex min-h-12 items-center justify-center rounded-full bg-gold px-8 text-lg font-semibold text-ink">
          {text.buyAgain}
        </a>
      </section>
    </PageFrame>
  );
}

