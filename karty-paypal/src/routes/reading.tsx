import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { PageFrame, useReadingLang } from "@/components/language";
import { PayLink } from "@/components/offer-page";
import { Portrait } from "@/components/portrait";
import { ReadingApp } from "@/components/reading-app";
import { completeReading, loadReading, saveReading } from "@/lib/access.functions";
import type { AccessView } from "@/lib/access";
import type { ThemeId } from "@/data/arcana";

export const Route = createFileRoute("/reading")({
  component: ReadingPage,
});

function csrfFromCookie(): string {
  if (typeof document === "undefined") return "";
  const match = document.cookie.match(/(?:^|; )cards_csrf=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : "";
}

function ReadingPage() {
  const { lang, setLang, text } = useReadingLang();
  const load = useServerFn(loadReading);
  const save = useServerFn(saveReading);
  const finish = useServerFn(completeReading);
  const [paymentUrl, setPaymentUrl] = useState("");
  const [reading, setReading] = useState<AccessView | null | undefined>(undefined);

  useEffect(() => {
    let alive = true;
    load()
      .then((result) => {
        if (!alive) return;
        setPaymentUrl(result.paymentUrl);
        setReading(result.reading);
      })
      .catch(() => {
        if (alive) setReading(null);
      });
    return () => {
      alive = false;
    };
  }, [load]);

  if (reading === undefined) {
    return (
      <PageFrame lang={lang} onLang={setLang}>
        <p className="text-center text-lg">{text.opening}</p>
      </PageFrame>
    );
  }

  if (!reading) {
    return (
      <PageFrame lang={lang} onLang={setLang}>
        <section className="mx-auto max-w-xl text-center">
          <Portrait lang={lang} className="mx-auto size-24 rounded-full object-cover object-top" />
          <h1 className="mt-5 font-display text-4xl leading-tight">{text.title}</h1>
          <p className="mt-4 text-lg leading-relaxed">{text.noAccess}</p>
          <PayLink href={paymentUrl} label={text.payCta} missing={text.payMissing} />
        </section>
      </PageFrame>
    );
  }

  return (
    <ReadingApp
      bound={{
        spread: reading.spread,
        theme: reading.theme,
        question: reading.question,
        picked: reading.picked,
        phase: reading.phase === "reading" ? "reading" : reading.phase,
        readOnly: reading.status === "complete",
        paymentUrl,
        persist: async (next) => {
          const saved = await save({
            data: { csrf: csrfFromCookie(), ...next },
          });
          return Boolean(saved);
        },
        finish: async (next) => {
          const saved = await finish({
            data: { csrf: csrfFromCookie(), theme: next.theme, question: next.question, picked: next.picked },
          });
          if (!saved) return false;
          setReading(saved);
          return saved.status === "complete";
        },
      }}
    />
  );
}

export type BoundTheme = ThemeId;
