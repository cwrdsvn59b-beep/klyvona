import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Ornament } from "@/components/cards";
import { PageFrame, useReadingLang } from "@/components/language";
import { issueReading } from "@/lib/access.functions";

export const Route = createFileRoute("/make")({
  component: MakeLinkPage,
});

function MakeLinkPage() {
  const { lang, setLang, text } = useReadingLang();
  const create = useServerFn(issueReading);
  const [key, setKey] = useState("");
  const [paymentId, setPaymentId] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [link, setLink] = useState("");

  async function onCreate() {
    if (busy) return;
    setBusy(true);
    setNote("");
    setLink("");
    try {
      const result = await create({ data: { key, paymentId } });
      if (!result.ok) {
        setNote(result.reason === "duplicate" ? text.adminDuplicate : text.adminDenied);
        setBusy(false);
        return;
      }
      setLink(`${window.location.origin}${result.path}`);
      setNote(text.mintReady);
    } catch {
      setNote(text.adminDenied);
    }
    setBusy(false);
  }

  return (
    <PageFrame lang={lang} onLang={setLang}>
      <section className="mx-auto max-w-xl">
        <h1 className="text-center font-display text-4xl leading-tight">{text.mintTitle}</h1>
        <Ornament />
        <p className="mt-6 text-base leading-relaxed">{text.mintHint}</p>
        <label className="mt-6 block text-sm text-mist" htmlFor="pay-id">
          {text.adminPayment}
        </label>
        <input
          id="pay-id"
          value={paymentId}
          autoComplete="off"
          onChange={(event) => setPaymentId(event.target.value)}
          className="mt-2 min-h-12 w-full rounded-2xl border border-gold/40 bg-ink/40 px-4 text-lg text-cream outline-none"
        />
        <label className="mt-4 block text-sm text-mist" htmlFor="mint-key">
          {text.mintKey}
        </label>
        <input
          id="mint-key"
          value={key}
          type="password"
          autoComplete="off"
          onChange={(event) => setKey(event.target.value)}
          className="mt-2 min-h-12 w-full rounded-2xl border border-gold/40 bg-ink/40 px-4 text-lg text-cream outline-none"
        />
        <button
          type="button"
          onClick={onCreate}
          disabled={busy || key.length === 0 || paymentId.trim().length === 0}
          className="mt-4 min-h-12 w-full rounded-full bg-gold px-8 text-lg font-semibold text-ink disabled:opacity-60 sm:w-auto"
        >
          {busy ? text.mintCreating : text.mintCreate}
        </button>
        {note ? <p className="mt-3 text-sm leading-relaxed text-gold">{note}</p> : null}
        {link ? (
          <p className="mt-4 break-all rounded-2xl border border-gold/30 bg-ink/30 p-4 text-sm leading-relaxed text-cream">{link}</p>
        ) : null}
      </section>
    </PageFrame>
  );
}
