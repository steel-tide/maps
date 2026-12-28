import assert from 'node:assert/strict';
import { addInstalls, readInstalls } from './add-installs.mjs';

assert.deepEqual(addInstalls({ 'two-fords': 63, ring: 5 }, { 'two-fords': 2, gone: 9 }), { 'two-fords': 65, ring: 5 });

// read to the end, a page at a time
const rows = Array.from({ length: 1500 }, (_, i) => ({ id: `m-${i}`, n: 1 }));
const asked = [];
const all = await readInstalls(async (url) => { asked.push(url); const at = Number(new URL(url).searchParams.get('offset')); return Response.json(rows.slice(at, at + 1000)); });
assert.equal(Object.keys(all).length, 1500);
assert.equal(asked.length, 2);
// half a table is none
await assert.rejects(readInstalls(async () => new Response('', { status: 503 })), /503/);
await assert.rejects(readInstalls(async () => Response.json({ message: 'no' })), /no table/);
console.log('add-installs ok');
