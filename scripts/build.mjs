import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8'));

const meta = read('meta.json');
const customers = read('customers.json');
const activities = read('activities.json').sort((a, b) => a.at.localeCompare(b.at));
const todos = read('todos.json');
const suppliers = read('suppliers.json');

const today = meta.as_of.slice(0, 10);
const stageOrder = ['new', 'contacting', 'quoting', 'decision', 'approved', 'won', 'paused', 'dormant'];
const stages = Object.fromEntries(stageOrder.map((s) => [s, 0]));
for (const c of customers) stages[c.stage] = (stages[c.stage] || 0) + 1;

const brands = {};
for (const c of customers) brands[c.brand] = (brands[c.brand] || 0) + 1;

const channels = {};
for (const c of customers) {
  const k = c.channel.split(/[\/+]/)[0].trim();
  channels[k] = (channels[k] || 0) + 1;
}

const days = {};
for (const a of activities) {
  const d = a.at.slice(0, 10);
  days[d] = days[d] || { date: d, total: 0, inbound: 0, outbound: 0, supplier: 0, internal: 0 };
  days[d].total += 1;
  if (days[d][a.kind] !== undefined) days[d][a.kind] += 1;
}
const activityDays = Object.values(days).sort((a, b) => a.date.localeCompare(b.date));

const openTodos = todos.filter((t) => t.status !== 'done');
const todoCounts = {};
for (const t of openTodos) todoCounts[t.priority] = (todoCounts[t.priority] || 0) + 1;

const snapshot = {
  ...meta,
  today,
  customers,
  activities,
  todos,
  suppliers,
  activityDays,
  reports: {
    total: customers.length,
    stages,
    stageOrder,
    brands,
    channels,
    highPriority: customers.filter((c) => c.priority === 'high').length,
    activeLeads: customers.filter((c) => !['paused', 'dormant'].includes(c.stage)).length,
    awaitingReply: customers.filter((c) => ['contacting', 'quoting'].includes(c.stage)).length,
    decisionCount: customers.filter((c) => c.stage === 'decision').length,
    todoCounts,
    todaysActivities: activities.filter((a) => a.at.startsWith(today)).length,
    supplierCount: suppliers.length,
    supplierReplied: suppliers.filter((s) => s.status.includes('已回')).length,
  },
  generatedAt: new Date().toISOString(),
};

fs.mkdirSync(path.join(ROOT, 'public'), { recursive: true });
for (const f of ['index.html', 'app.js', 'style.css', 'favicon.svg']) {
  fs.copyFileSync(path.join(ROOT, 'dashboard', f), path.join(ROOT, 'public', f));
}
fs.writeFileSync(path.join(ROOT, 'public', 'data.json'), JSON.stringify(snapshot, null, 2));
fs.writeFileSync(path.join(ROOT, 'public', 'data.js'), 'window.RECONQUISTA = ' + JSON.stringify(snapshot) + ';\n');

console.log(`Built public/data.json — ${customers.length} leads, ${activities.length} activities, ${todos.length} todos (${openTodos.length} open), ${suppliers.length} suppliers.`);
