#!/usr/bin/env node
// Pre-send check for supplier RFQs and any other outbound text.
// Usage: node scripts/check-outbound.mjs draft.txt [private-terms-file]
//
// It fails closed on customer names from data/customers.json and any extra
// sensitive terms in the local private terms file. The terms file is never
// committed. Do not bypass a hit: rewrite the text until it is anonymous.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const textPath = process.argv[2];
if (!textPath) {
  console.error('Usage: node scripts/check-outbound.mjs draft.txt [private-terms-file]');
  process.exit(2);
}
const text = fs.readFileSync(textPath, 'utf8').toLowerCase();
const terms = new Set();

const customers = JSON.parse(fs.readFileSync(path.join(root, 'data', 'customers.json'), 'utf8'));
for (const c of customers) {
  for (const part of String(c.name || '').split(/[^A-Za-z\u0400-\u04ff0-9]+/)) {
    if (part.length >= 4 && /[A-Za-z\u0400-\u04ff]/.test(part)) terms.add(part.toLowerCase());
  }
  // Country and city are left out on purpose: "US" or "Europe" is allowed in
  // an anonymous brief. Only full customer names and private terms are checked.
}

const termsFile = process.argv[3] || path.join(root, '.outbound-terms.txt');
for (const candidate of [termsFile, path.join(root, '.outbound-terms.local.txt')]) {
  if (fs.existsSync(candidate)) {
    for (const raw of fs.readFileSync(candidate, 'utf8').split(/\r?\n/)) {
      const t = raw.trim().toLowerCase();
      if (t && !t.startsWith('#')) terms.add(t);
    }
  }
}

const hits = [...terms].filter((t) => t.length >= 2 && text.includes(t));
if (hits.length) {
  console.error('STOP — outbound text contains client-identifying terms:');
  for (const h of hits) console.error(`  - ${h}`);
  console.error('Rewrite the brief to be anonymous before sending.');
  process.exit(1);
}
console.log('OK — no known client-identifying terms found. Still read it yourself before sending.');
