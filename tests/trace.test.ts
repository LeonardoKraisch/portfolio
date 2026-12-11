import { test } from "node:test";
import assert from "node:assert/strict";
import { intentFields, parseCorrection, rawFields } from "../lib/trace.ts";

test("correções do rastro viram linhas de revisão", () => {
  assert.deepEqual(parseCorrection("date:2026-12-02→2026-11-27"), { kind: "changed", field: "date", from: "2026-12-02", to: "2026-11-27" });
  assert.deepEqual(parseCorrection("time:15:00→04:45"), { kind: "changed", field: "time", from: "15:00", to: "04:45" });
  assert.deepEqual(parseCorrection("date:—→2026-12-11|2026-12-18"), { kind: "changed", field: "date", from: "—", to: "2026-12-11|2026-12-18" });
  assert.deepEqual(parseCorrection("intent:off_topic→book"), { kind: "intent", from: "off_topic", to: "book" });
  assert.deepEqual(parseCorrection("rules_only"), { kind: "rules_only" });
  assert.deepEqual(parseCorrection("ai_output_rejected"), { kind: "rejected" });
  assert.equal(parseCorrection("algo novo"), null);
});

test("saída crua da IA sem campos nulos", () => {
  const raw = { intent: "book", serviceId: "barba", date: "2026-12-16", timePreference: { kind: "at", period: null, time: "15:00" }, professionalId: null };
  assert.deepEqual(rawFields(raw), [["intent", "book"], ["serviceId", "barba"], ["date", "2026-12-16"], ["timePreference", "{ kind: at, time: 15:00 }"]]);
  assert.deepEqual(rawFields("texto solto"), [["output", "\"texto solto\""]]);
});

test("decisão final na ordem de leitura", () => {
  assert.deepEqual(
    intentFields({ intent: "book", serviceId: "barba", dateOptions: ["2026-12-11", "2026-12-18"], timePreference: { kind: "at", time: "15:00" } }),
    [["intent", "book"], ["service", "barba"], ["date", "2026-12-11 | 2026-12-18"], ["time", "at 15:00"]],
  );
  assert.deepEqual(intentFields(null), []);
});
