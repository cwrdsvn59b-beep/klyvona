import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Ornament } from "@/components/cards";
import { PageFrame, useReadingLang } from "@/components/language";
import { Portrait } from "@/components/portrait";
import { peekAccess, startAccess } from "@/lib/access.functions";

export const Route = createFileRoute("/r/")({
  component: LinkGate,
});

export function LinkGate() {
  const { lang, setLang, text } = useReadingLang();
  const peek = useServerFn(peekAccess);
  const start = useServerFn(startAccess);
  const navigate = useNavigate();
  const [token, setToken] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setToken(window.location.hash.replace(/^#/, "").slice(0, 80));
  }, []);

  async function onStart() {
    if (busy || !token) return;
    setBusy(true);
    setNotice("");
    try {
      const looked = await peek({ data: { token } });
      if (looked.state === "mine") {
        await navigate({ to: "/reading", replace: true });
        return;
      }
      if (looked.state === "taken") {
        setNotice(text.linkTaken);
        setBusy(false);
        return;
      }
      if (looked.state === "unknown") {
        setNotice(text.linkUnknown);
        setBusy(false);
        return;
      }
      const result = await start({ data: { token } });
      if (!result.ok) {
        setNotice(result.reason === "slow" ? text.slowDown : result.reason === "other" ? text.linkTaken : text.startFailed);
        setBusy(false);
        return;
      }
      window.history.replaceState(null, "", "/reading");
      await navigate({ to: "/reading", replace: true });
    } catch {
      setNotice(text.startFailed);
      setBusy(false);
    }
  }

  return (
    <PageFrame lang={lang} onLang={setLang}>
      <section className="mx-auto max-w-xl text-center">
        <Portrait lang={lang} className="mx-auto size-28 rounded-full object-cover object-top" />
        <h1 className="mt-5 font-display text-4xl leading-tight">{text.title}</h1>
        <Ornament />
        <p className="mt-4 text-lg leading-relaxed">{token ? text.linkIntro : text.linkUnknown}</p>
        {token ? (
          <button
            type="button"
            onClick={onStart}
            disabled={busy}
            className="mt-6 min-h-12 w-full rounded-full bg-gold px-8 text-lg font-semibold text-ink disabled:opacity-60 sm:w-auto"
          >
            {text.startReading}
          </button>
        ) : null}
        {notice ? <p className="mt-4 text-base leading-relaxed text-gold">{notice}</p> : null}
      </section>
    </PageFrame>
  );
}
