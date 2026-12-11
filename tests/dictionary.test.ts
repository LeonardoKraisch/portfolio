import { test } from "node:test";
import assert from "node:assert/strict";
import { dictionaries, LINKS } from "../content/dictionary.ts";

/** Lista os caminhos de todas as folhas de texto, com o tamanho das listas. */
function shape(x: unknown, path = ""): string[] {
  if (Array.isArray(x)) return [`${path}[${x.length}]`, ...x.flatMap((v, i) => shape(v, `${path}[${i}]`))];
  if (x && typeof x === "object") return Object.entries(x).flatMap(([k, v]) => shape(v, `${path}.${k}`));
  return [path];
}

function leaves(x: unknown): string[] {
  if (Array.isArray(x)) return x.flatMap(leaves);
  if (x && typeof x === "object") return Object.values(x).flatMap(leaves);
  return [String(x)];
}

test("português e inglês têm exatamente a mesma estrutura", () => {
  assert.deepEqual(shape(dictionaries.en), shape(dictionaries.pt));
});

test("nenhum texto vazio nem marcador esquecido", () => {
  for (const lang of ["pt", "en"] as const) {
    for (const s of leaves(dictionaries[lang])) {
      assert.ok(s.trim().length > 0, `${lang}: texto vazio`);
      assert.ok(!/TODO|lorem|\{\{/i.test(s), `${lang}: marcador em "${s}"`);
    }
  }
});

test("links externos usam https e não expõem telefone", () => {
  for (const [k, v] of Object.entries(LINKS)) {
    if (k !== "email") assert.match(v, /^https:\/\//, k);
  }
  const all = JSON.stringify(dictionaries) + JSON.stringify(LINKS);
  assert.doesNotMatch(all, /\+?55\s?\d{2}\s?9?\s?\d{4}-?\d{4}/);
});
