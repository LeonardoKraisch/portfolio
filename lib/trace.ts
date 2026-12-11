/**
 * Transforma o rastro que a API do Agendador devolve em linhas de "revisão":
 * o que a IA leu, o que a regra corrigiu e o resultado. Puro e testável.
 */

export type Intent = {
  intent: string;
  serviceId?: string;
  date?: string;
  dateIssue?: string;
  dateOptions?: string[];
  timePreference?: { kind: string; period?: string; time?: string };
  professionalId?: string;
};

export type Trace = {
  path?: "fixed" | "interpreted";
  rules?: Intent | null;
  ai?: unknown;
  aiError?: string;
  aiValidated?: Intent | null;
  final?: Intent | null;
  corrections: string[];
};

export type Correction =
  | { kind: "changed"; field: "date" | "time"; from: string; to: string }
  | { kind: "intent"; from: string; to: string }
  | { kind: "rules_only" }
  | { kind: "rejected" };

/** "date:2026-12-02→2026-11-27", "time:15:00→04:45", "intent:off_topic→book"... */
export function parseCorrection(code: string): Correction | null {
  if (code === "rules_only") return { kind: "rules_only" };
  if (code === "ai_output_rejected") return { kind: "rejected" };
  const m = /^(date|time|intent):(.*)→(.*)$/.exec(code);
  if (!m) return null;
  const [, field, from, to] = m as unknown as [string, "date" | "time" | "intent", string, string];
  if (field === "intent") return { kind: "intent", from, to };
  return { kind: "changed", field, from, to };
}

/** Só os campos que importam, na ordem em que uma pessoa lê. */
export function intentFields(i: Intent | null | undefined): [string, string][] {
  if (!i) return [];
  const out: [string, string][] = [["intent", i.intent]];
  if (i.serviceId) out.push(["service", i.serviceId]);
  if (i.dateOptions?.length) out.push(["date", i.dateOptions.join(" | ")]);
  else if (i.date) out.push(["date", i.date]);
  else if (i.dateIssue) out.push(["date", `(${i.dateIssue})`]);
  const t = i.timePreference;
  if (t) out.push(["time", t.time ? `${t.kind} ${t.time}` : t.period ? `${t.kind} ${t.period}` : t.kind]);
  if (i.professionalId) out.push(["professional", i.professionalId]);
  return out;
}

/** Saída crua da IA em pares chave/valor, sem os campos nulos. */
export function rawFields(raw: unknown): [string, string][] {
  if (!raw || typeof raw !== "object") return [["output", JSON.stringify(raw)]];
  const out: [string, string][] = [];
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (v === null || v === undefined) continue;
    if (typeof v === "object") {
      const inner = Object.entries(v as Record<string, unknown>)
        .filter(([, x]) => x !== null && x !== undefined)
        .map(([a, b]) => `${a}: ${String(b)}`)
        .join(", ");
      out.push([k, `{ ${inner} }`]);
    } else out.push([k, String(v)]);
  }
  return out;
}
