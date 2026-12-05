#!/usr/bin/env node
// Validates site/data/deck.json so a bad edit fails CI instead of breaking the site.
import { readFileSync } from 'node:fs';

const path = process.argv[2] ?? 'site/data/deck.json';
const errors = [];
const fail = (msg) => errors.push(msg);

let data;
try {
  data = JSON.parse(readFileSync(path, 'utf8'));
} catch (err) {
  console.error(`✗ ${path}: ${err.message}`);
  process.exit(1);
}

const ID = /^[a-z0-9][a-z0-9-]*$/;
const EFFECTS = new Set(['none', 'pending', 'resolved']);

// Art must stay a relative file under img/ so a typo or bad edit cannot point
// the page at a remote URL, a data: URI, or somewhere outside the site.
const ART = /^img\/(?:[A-Za-z0-9._-]+\/)*[A-Za-z0-9._-]+$/;
const isSafeArt = (p) => typeof p === 'string'
  && ART.test(p)
  && !p.split('/').some((part) => part === '.' || part === '..');

function uniqueIds(list, label) {
  const seen = new Set();
  for (const item of list ?? []) {
    if (typeof item.id !== 'string' || !ID.test(item.id)) fail(`${label}: bad id ${JSON.stringify(item.id)}`);
    if (seen.has(item.id)) fail(`${label}: duplicate id "${item.id}"`);
    seen.add(item.id);
    if (typeof item.name !== 'string' || !item.name.trim()) fail(`${label} "${item.id}": missing name`);
  }
  return seen;
}

if (!data.party?.name) fail('party.name is required');
if (!Array.isArray(data.characters)) fail('characters must be an array');
if (!Array.isArray(data.locations)) fail('locations must be an array');
if (!Array.isArray(data.cards)) fail('cards must be an array');

const chars = uniqueIds(data.characters, 'character');
const locs = uniqueIds(data.locations, 'location');
uniqueIds(data.cards, 'card');

for (const card of data.cards ?? []) {
  const where = `card "${card.id}"`;
  const held = card.holder != null;
  const placed = card.location != null;
  if (held === placed) fail(`${where}: set exactly one of "holder" or "location"`);
  if (held && !chars.has(card.holder)) fail(`${where}: holder "${card.holder}" is not a character`);
  if (placed && !locs.has(card.location)) fail(`${where}: location "${card.location}" is not a location`);
  if (card.effectStatus != null && !EFFECTS.has(card.effectStatus)) fail(`${where}: effectStatus must be none, pending or resolved`);
  if (card.rumoured != null && typeof card.rumoured !== 'boolean') fail(`${where}: rumoured must be true or false`);
  if (card.art != null && !isSafeArt(card.art)) fail(`${where}: art must be a relative path under img/`);
  if (card.effects != null) {
    if (typeof card.effects.immediate !== 'string' || !card.effects.immediate.trim()) fail(`${where}: effects.immediate must be text`);
    if (typeof card.effects.action !== 'string' || !card.effects.action.trim()) fail(`${where}: effects.action must be text`);
  }
}

if (data.reports != null) {
  if (!Array.isArray(data.reports)) fail('reports must be an array');
  else data.reports.forEach((r, i) => {
    if (typeof r !== 'string' || !r.trim()) fail(`reports[${i}] must be text`);
  });
}

if (errors.length) {
  console.error(`✗ ${path} has ${errors.length} problem(s):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

const held = data.cards.filter((c) => c.holder).length;
const reports = data.reports?.length ?? 0;
console.log(`✓ ${path} is valid: ${data.cards.length} cards, ${data.characters.length} characters, ${held} held, ${reports} reports.`);
