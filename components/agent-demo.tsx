"use client";

import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import type { Dictionary } from "../content/dictionary.ts";
import { intentFields, parseCorrection, rawFields, type Trace } from "../lib/trace.ts";

const API = process.env.NEXT_PUBLIC_AGENDADOR_URL ?? "https://agendador-three.vercel.app";
const BUSINESS = "barbearia-centro";

type Option = { label: string; value: string };
type Line = { from: "bot" | "user"; text: string; options?: Option[]; chosen?: string };
type Reviewed = { wrote: string; trace: Trace; seq: number };

export function AgentDemo({ t }: { t: Dictionary["demo"] }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [review, setReview] = useState<Reviewed | null>(null);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  // Sessão assinada pela API, só em memória: some ao recarregar a página.
  const session = useRef<string | null>(null);
  const logRef = useRef<HTMLOListElement>(null);
  const seq = useRef(0);

  const call = useCallback(async (text: string) => {
    const res = await fetch(`${API}/api/chat`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(session.current ? { "x-agendador-session": session.current } : {}),
      },
      body: JSON.stringify({ businessId: BUSINESS, messageId: crypto.randomUUID(), text, trace: true }),
    });
    if (res.status === 429) throw new Error("rate");
    if (!res.ok) throw new Error(String(res.status));
    const data = (await res.json()) as { messages: Line[]; trace?: Trace; session?: string };
    if (data.session) session.current = data.session;
    return data;
  }, []);

  const send = useCallback(
    async (text: string, display?: string) => {
      const clean = text.trim();
      if (!clean || busy) return;
      setBusy(true);
      setNotice(null);
      setLines((l) => [...l, { from: "user", text: display ?? clean }]);
      try {
        const data = await call(clean);
        setLines((l) => [...l, ...data.messages.map((m) => ({ ...m, from: "bot" as const }))]);
        if (data.trace) setReview({ wrote: display ?? clean, trace: data.trace, seq: ++seq.current });
      } catch (e) {
        setNotice((e as Error).message === "rate" ? t.rateLimited : t.offline);
      } finally {
        setBusy(false);
      }
    },
    [busy, call, t],
  );

  // Abre a conversa e responde o nome sozinho, para a demo começar no menu de serviços.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        let data = await call("/start");
        if (data.messages.some((m) => /nome/i.test(m.text))) data = await call("Visitante");
        if (!cancelled) setLines(data.messages.map((m) => ({ ...m, from: "bot" as const })));
      } catch {
        if (!cancelled) setNotice(t.offline);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [call, t.offline]);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  return (
    <figure className="demo" aria-labelledby="demo-caption">
      <div className="demo-grid">
        <div className="demo-chat">
          <ol className="demo-log" ref={logRef} aria-live="polite">
            {lines.map((line, i) => {
              const active = i === lines.length - 1 && !busy;
              return (
                <li key={i} className={`msg ${line.from}`}>
                  <p>{line.text}</p>
                  {line.options?.length ? (
                    <div className="choices">
                      {line.options.map((o) => (
                        <button
                          key={o.value}
                          type="button"
                          className={line.chosen === o.value ? "choice chosen" : "choice"}
                          aria-pressed={line.chosen === o.value}
                          disabled={!active}
                          onClick={() => {
                            setLines((l) => l.map((x, j) => (j === i ? { ...x, chosen: o.value } : x)));
                            void send(o.value, o.label);
                          }}
                        >
                          {o.label}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </li>
              );
            })}
            {busy ? <li className="msg bot typing" aria-hidden>···</li> : null}
          </ol>

          <div className="demo-try">
            <span>{t.tryLabel}:</span>
            {t.suggestions.map((s) => (
              <button key={s.text} type="button" className="try" disabled={busy} onClick={() => void send(s.text)} title={s.text}>
                {s.label}
              </button>
            ))}
          </div>

          <form
            className="demo-input"
            onSubmit={(ev) => {
              ev.preventDefault();
              const text = draft;
              setDraft("");
              void send(text);
            }}
          >
            <label htmlFor="demo-msg" className="sr-only">
              {t.placeholder}
            </label>
            <input
              id="demo-msg"
              value={draft}
              onChange={(ev) => setDraft(ev.target.value)}
              placeholder={t.placeholder}
              maxLength={500}
              autoComplete="off"
            />
            <button type="submit" disabled={busy || !draft.trim()}>
              {t.send}
            </button>
          </form>
          {notice ? <p className="demo-notice" role="status">{notice}</p> : null}
        </div>

        <ReviewPane t={t.review} review={review} />
      </div>
      <figcaption id="demo-caption">
        <strong>{t.figure}.</strong> {t.caption} <span className="muted">{t.note}</span>
      </figcaption>
    </figure>
  );
}

function ReviewPane({ t, review }: { t: Dictionary["demo"]["review"]; review: Reviewed | null }) {
  const label = (k: string) => (t.fields as Record<string, string>)[k] ?? k;

  if (!review) {
    return (
      <aside className="review" aria-live="polite">
        <h3>{t.title}</h3>
        <p className="muted">{t.empty}</p>
      </aside>
    );
  }

  const { trace } = review;
  const corrections = trace.corrections.map(parseCorrection).filter((c) => c !== null);
  const offTopic = trace.final?.intent === "off_topic";

  // A chave (seq) força a remontagem só quando chega uma revisão nova: ela se desenha de novo.
  return (
    <aside className="review" aria-live="polite" key={review.seq}>
      <h3>{t.title}</h3>
      <ol className="steps">
        <li style={{ "--i": 0 } as CSSProperties}>
          <h4>{t.wrote}</h4>
          <p className="quote">“{review.wrote}”</p>
        </li>

        {trace.path !== "interpreted" ? (
          <li style={{ "--i": 1 } as CSSProperties}>
            <p>{t.fixed}</p>
          </li>
        ) : (
          <>
            <li style={{ "--i": 1 } as CSSProperties}>
              <h4>{t.aiRead}</h4>
              {trace.aiError ? (
                <p className="annot">{t.aiFailed}</p>
              ) : (
                <dl className="kv">
                  {rawFields(trace.ai).map(([k, v]) => (
                    <div key={k}>
                      <dt>{label(k)}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </li>

            <li style={{ "--i": 2 } as CSSProperties}>
              <h4>{t.corrected}</h4>
              {corrections.length === 0 ? <p className="muted">{t.nothingToFix}</p> : null}
              {corrections.map((c, i) =>
                c.kind === "changed" ? (
                  <p key={i} className="fix">
                    {label(c.field)}: <del>{c.from}</del> <ins>{c.to}</ins>
                  </p>
                ) : c.kind === "intent" ? (
                  <p key={i} className="fix">
                    {label("intent")}: <del>{c.from}</del> <ins>{c.to}</ins>
                    <span className="annot">{t.intentSwap}</span>
                  </p>
                ) : c.kind === "rejected" ? (
                  <p key={i} className="annot">{t.rejected}</p>
                ) : (
                  <p key={i} className="annot">{t.rulesOnly}</p>
                ),
              )}
            </li>

            <li style={{ "--i": 3 } as CSSProperties}>
              <h4>{t.result}</h4>
              {offTopic ? (
                <p className="annot">{t.offTopic}</p>
              ) : (
                <dl className="kv">
                  {intentFields(trace.final).map(([k, v]) => (
                    <div key={k}>
                      <dt>{label(k)}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </li>
          </>
        )}
      </ol>
    </aside>
  );
}
