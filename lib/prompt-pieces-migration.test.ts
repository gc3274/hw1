import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PIECE_NAME_RE, TOPIC_PIECE } from "./chains";

// The owner pastes this file into Supabase, so these checks read the file itself
const sql = readFileSync(
  new URL("../supabase/migrations/20261106120000_prompt_pieces_active_chains.sql", import.meta.url),
  "utf8",
);
const code = sql
  .split("\n")
  .filter((line) => !line.trimStart().startsWith("--"))
  .join("\n");

describe("the prompt pieces migration", () => {
  it("runs as one transaction", () => {
    expect(code.trimStart().startsWith("begin;")).toBe(true);
    expect(code.trimEnd().endsWith("commit;")).toBe(true);
  });

  it("keeps the pieces away from the API roles", () => {
    expect(code).toContain("revoke all on public.prompt_pieces from anon, authenticated;");
    expect(code).toContain("alter table public.prompt_pieces enable row level security;");
  });

  it("checks piece names the way the runner reads them, and never takes the topic's placeholder", () => {
    expect(code).toContain(`check (name ~ '${PIECE_NAME_RE.source}' and name <> '${TOPIC_PIECE}')`);
  });

  it("seeds only the first time, so a re-run never brings back what an admin deleted", () => {
    const seeds = code.slice(code.indexOf("do $$"));
    expect(seeds.indexOf("if exists (select 1 from public.prompt_pieces) then")).toBeGreaterThan(-1);
    expect(seeds.indexOf("if exists (select 1 from public.prompt_pieces) then")).toBeLessThan(
      seeds.indexOf("insert into public.prompt_pieces"),
    );
  });

  it("never overwrites a piece or a chain an admin already has", () => {
    expect(code).toContain("on conflict (name) do nothing;");
    expect(code.match(/on conflict \(slug\) do nothing/g)).toHaveLength(2);
  });

  it("adds the new chains without a share of the mix", () => {
    expect(code).not.toMatch(/insert into public\.prompt_chain_mix/);
  });
});
