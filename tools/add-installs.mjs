#!/usr/bin/env node
/**
 * The installs games count with the account service (`content_installs`, read
 * with its publishable key as anybody may), added to the downloads GitHub
 * counted on the release (tools/sync-release.mjs), which games from before
 * December 2026 still fetch: one figure a map, in the same file.
 *
 *   node tools/add-installs.mjs --counts .counts.json
 *
 * A service out of reach fails and leaves the file as it was. The workflow
 * then sets the file aside, so the catalogue keeps the counts it has rather
 * than losing the half it could not read.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// the account service's address and its publishable key, as the game carries them
const URL_ = 'https://eahthgyaggobgfelcbmw.supabase.co/rest/v1/content_installs?kind=eq.map&select=id,n&order=id';
const KEY = 'sb_publishable_d0gtSwkFp1SUAg4tb_nv-w_-ZQNyPgI';
const PAGE = 1000;

/** every map's installs, by slug; throws when they cannot all be read */
export async function readInstalls(get = fetch) {
  const out = {};
  for (let offset = 0; ; offset += PAGE) {
    const res = await get(`${URL_}&limit=${PAGE}&offset=${offset}`, { headers: { apikey: KEY }, cache: 'no-store', signal: AbortSignal.timeout(20_000) });
    if (!res.ok) throw new Error(`the account service answered ${res.status}`);
    const rows = await res.json();
    if (!Array.isArray(rows)) throw new Error('the account service answered with no table');
    for (const row of rows) if (typeof row?.id === 'string' && Number.isSafeInteger(row.n) && row.n >= 0) out[row.id] = row.n;
    if (rows.length < PAGE) return out;
  }
}

/** the maps the release lists, with the two counts together; an install of a map not on it is of one that is gone */
export function addInstalls(counts, installs) {
  return Object.fromEntries(Object.entries(counts).map(([slug, n]) => [slug, n + (installs[slug] ?? 0)]));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const file = resolve(args.includes('--counts') ? args[args.indexOf('--counts') + 1] : '.counts.json');
  const counts = JSON.parse(readFileSync(file, 'utf8'));
  const installs = await readInstalls();
  writeFileSync(file, JSON.stringify(addInstalls(counts, installs), null, 2) + '\n');
  console.log(`${Object.values(installs).reduce((a, b) => a + b, 0)} installs added over ${Object.keys(counts).length} maps`);
}
