// All dashboard numbers are SAMPLE DATA. HR_ROWS comes from data.js.
const $ = id => document.getElementById(id);
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
const sum = a => a.reduce((x, y) => x + y, 0);
const pct = (a, b) => (b ? (a / b) * 100 : 0);
const fill = (id, values, allLabel) => {
  const s = $(id);
  if (allLabel) s.add(new Option(allLabel, 'all'));
  values.forEach((v, i) => s.add(new Option(v, allLabel === 'All months' || allLabel === 'All quarters' ? i : v)));
};
const kpis = (id, list) => { $(id).innerHTML = list.map(([label, v]) => `<li><b>${v}</b><span>${label}</span></li>`).join(''); };

// Hover / focus tooltip for any element with data-tip
const tip = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'tip', hidden: true }));
const showTip = e => {
  const t = e.target.closest ? e.target.closest('[data-tip]') : null;
  tip.hidden = !t;
  if (!t) return;
  const box = t.getBoundingClientRect();
  const x = e.clientX || box.left + box.width / 2, y = e.clientY || box.top;
  tip.textContent = t.dataset.tip;
  tip.style.left = Math.max(8, Math.min(x + 12, innerWidth - tip.offsetWidth - 8)) + 'px';
  tip.style.top = Math.max(8, y - tip.offsetHeight - 10) + 'px';
};
['pointermove', 'pointerdown', 'focusin'].forEach(n => document.addEventListener(n, showTip));
document.addEventListener('scroll', () => { tip.hidden = true; }, { passive: true });
const say = (id, text) => { $(id).textContent = 'Insight: ' + text; };
const peak = (labels, values) => { const i = values.indexOf(Math.max(...values)); return [labels[i], values[i]]; };
const COLORS = ['var(--s1)', 'var(--s2)', 'var(--s3)', 'var(--s4)', 'var(--s5)'];

function donut(id, labels, values, centre) {
  const total = sum(values);
  let used = 0;
  const arcs = values.map((v, i) => {
    const len = total ? (v / total) * 100 : 0;
    const arc = len ? `<circle r="60" cx="80" cy="80" pathLength="100" stroke="${COLORS[i]}" stroke-dasharray="${Math.max(len - 0.6, 0.1)} ${100 - len + 0.6}" stroke-dashoffset="${-used}" transform="rotate(-90 80 80)" data-tip="${labels[i]}: ${v} (${Math.round(len)}%)"/>` : '';
    used += len;
    return arc;
  }).join('');
  $(id).innerHTML = `<div class="donut"><svg viewBox="0 0 160 160" role="img" aria-label="${labels.map((l, i) => l + ' ' + values[i]).join(', ')}">${arcs}<text x="80" y="89" text-anchor="middle">${centre ?? total}</text></svg><ul class="legend">${labels.map((l, i) => `<li><i style="background:${COLORS[i]}"></i>${l}: ${values[i]}</li>`).join('')}</ul></div>`;
}

function line(id, labels, series) {
  const W = 340, H = 200, L = 22, B = 24;
  const max = Math.max(...series.flatMap(s => s.values), 1);
  const x = i => L + (i * (W - L - 8)) / (labels.length - 1);
  const y = v => 10 + (1 - v / max) * (H - B - 10);
  const grid = [0, 0.5, 1].map(f => `<line class="gridline" x1="${L}" x2="${W}" y1="${y(max * f)}" y2="${y(max * f)}"/><text x="0" y="${y(max * f) + 4}">${Math.round(max * f)}</text>`).join('');
  const lines = series.map((s, k) => `<polyline pathLength="1" stroke="${COLORS[k]}" points="${s.values.map((v, i) => x(i) + ',' + y(v)).join(' ')}"/>` + s.values.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="4.5" fill="${COLORS[k]}"/>`).join('')).join('');
  const hits = labels.map((l, i) => `<rect class="hit" tabindex="0" x="${x(i) - 14}" y="0" width="28" height="${H - B}" data-tip="${l}: ${series.map(s => s.name + ' ' + s.values[i]).join(', ')}"/>`).join('');
  const axis = labels.map((l, i) => `<text x="${x(i)}" y="${H - 4}" text-anchor="middle">${l}</text>`).join('');
  $(id).innerHTML = `<div class="line"><ul class="legend">${series.map((s, k) => `<li><i style="background:${COLORS[k]}"></i>${s.name}</li>`).join('')}</ul><svg viewBox="0 0 ${W} ${H}">${grid}${lines}${axis}${hits}</svg></div>`;
}

function funnel(id, labels, values) {
  const first = values[0] || 1;
  $(id).innerHTML = '<div class="funnel">' + labels.map((l, i) => `<div tabindex="0" style="width:${(values[i] / first) * 100}%" data-tip="${l}: ${values[i]}, ${Math.round(pct(values[i], first))}% of offers"><b>${values[i]}</b>${l}</div>`).join('') + '</div>';
}

// One horizontal bar chart: single hue, value labels, hover/focus text, table view.
function bars(id, labels, values, { format = v => v, selected = -1 } = {}) {
  const max = Math.max(...values, 1);
  $(id).innerHTML = '<div class="hbars">' + labels.map((l, i) =>
    `<div class="row${selected >= 0 && i !== selected ? ' dim' : ''}" tabindex="0" data-tip="${l}: ${format(values[i])}">
       <span>${l}</span><span class="track"><i style="width:${(values[i] / max) * 100}%"></i></span><span>${format(values[i])}</span></div>`).join('') +
    '</div>';
}

// Dashboard switcher
const tabs = document.querySelectorAll('.tabs button');
function show(name) {
  tabs.forEach(t => t.setAttribute('aria-pressed', t.dataset.tab === name));
  document.querySelectorAll('.dash').forEach(d => { d.hidden = d.id !== name; });
}
tabs.forEach(t => t.addEventListener('click', () => { show(t.dataset.tab); history.replaceState(null, '', '#' + t.dataset.tab); }));
show([...tabs].some(t => '#' + t.dataset.tab === location.hash) ? location.hash.slice(1) : 'overview');

// ---- HR records (overview + attrition)
const monthOf = serial => {
  if (!serial) return -1;
  const d = new Date(Date.UTC(1899, 11, 30) + Number(serial) * 864e5);
  return d.getUTCFullYear() === 2026 && d.getUTCMonth() < 11 ? d.getUTCMonth() : -1;
};
const PEOPLE = HR_ROWS.map(([dept, offer, doj, bgv, docs, day1, orient, exit, type, reason, fnf]) =>
  ({ dept, offer, doj, bgv, docs, day1, orient, exit, type, reason, fnf, jm: monthOf(doj), xm: monthOf(exit) }));
const DEPTS = ['Operations', 'Sales', 'Tech', 'Finance', 'HR'];
const inDept = d => PEOPLE.filter(p => d === 'all' || p.dept === d);
const active = rows => rows.filter(p => p.doj && !p.exit).length;
const byMonth = (rows, key) => MONTHS.map((_, m) => rows.filter(p => p[key] === m).length);
function headStats(rows) {
  const closing = active(rows);
  const joiners = sum(byMonth(rows, 'jm'));
  const leavers = sum(byMonth(rows, 'xm'));
  const average = (closing - joiners + leavers + closing) / 2;
  return { closing, joiners, leavers, average };
}
function reasons(id, rows) {
  const count = {};
  rows.filter(p => p.reason).forEach(p => { count[p.reason] = (count[p.reason] || 0) + 1; });
  const list = Object.entries(count).sort((a, b) => b[1] - a[1]);
  bars(id, list.map(x => x[0]), list.map(x => x[1]));
  if (!list.length) { $(id).textContent = 'No exits for this selection.'; return 'nothing to compare for this selection.'; }
  const tied = list.filter(x => x[1] === list[0][1]).map(x => x[0]);
  return `${tied.join(' and ')} ${tied.length > 1 ? 'are the top reasons' : 'is the top reason'} (${list[0][1]} of ${sum(list.map(x => x[1]))} exits).`;
}

fill('o-dept', DEPTS, 'All departments');
fill('a-dept', DEPTS, 'All departments');

function overview() {
  const d = $('o-dept').value;
  const rows = inDept(d);
  const s = headStats(rows);
  const joined = rows.filter(p => p.offer === 'Joined').length;
  const declined = rows.filter(p => p.offer === 'Declined').length;
  const onboard = rows.filter(p => p.docs === 'Yes' && p.day1 === 'Yes' && p.orient === 'Yes').length;
  const clear = rows.filter(p => p.offer === 'Joined' && p.bgv === 'Clear').length;
  kpis('o-kpis', [
    ['Headcount', s.closing], ['Joiners', s.joiners], ['Leavers', s.leavers],
    ['Attrition %', pct(s.leavers, s.average).toFixed(1) + '%'],
    ['Onboarding complete', Math.round(pct(onboard, joined)) + '%'],
    ['BGV clear', Math.round(pct(clear, joined)) + '%'],
    ['Offer-to-join', Math.round(pct(joined, joined + declined)) + '%'],
    ['F&F pending', rows.filter(p => p.fnf === 'Pending').length]
  ]);
  const joins = byMonth(rows, 'jm'), lefts = byMonth(rows, 'xm');
  line('o-line', MONTHS, [{ name: 'Joiners', values: joins }, { name: 'Leavers', values: lefts }]);
  say('o-i1', `most joiners in ${peak(MONTHS, joins)[0]} (${peak(MONTHS, joins)[1]}); net change over the period is ${s.joiners - s.leavers >= 0 ? '+' : ''}${s.joiners - s.leavers}.`);
  const heads = DEPTS.map(x => active(inDept(x)));
  donut('o-head', DEPTS, heads);
  say('o-i2', d === 'all' ? `${peak(DEPTS, heads)[0]} is the largest team (${peak(DEPTS, heads)[1]} of ${sum(heads)}).` : `${d} is ${Math.round(pct(active(rows), sum(heads)))}% of total headcount.`);
  const both = rows.filter(p => p.offer === 'Joined' && p.bgv === 'Clear' && p.docs === 'Yes' && p.day1 === 'Yes' && p.orient === 'Yes').length;
  const steps = [joined + declined, joined, onboard, both];
  funnel('o-funnel', ['Offers decided', 'Joined', 'Onboarding complete', 'and BGV clear'], steps);
  say('o-i3', `${steps[0] - steps[1]} offers declined; ${Math.max(steps[1] - steps[2], 0)} joiners still have onboarding steps open.`);
  say('o-i4', reasons('o-why', rows.filter(p => p.xm >= 0)));
}

function attrition() {
  const d = $('a-dept').value, type = $('a-type').value;
  const rows = inDept(d);
  const s = headStats(rows);
  const all = rows.filter(p => p.xm >= 0);
  const exits = all.filter(p => type === 'all' || p.type === type);
  const rate = pct(exits.length, s.average);
  kpis('a-kpis', [
    ['Exits', exits.length],
    ['Attrition %', rate.toFixed(1) + '%'],
    ['Annualised attrition', (rate * 12 / 11).toFixed(1) + '%'],
    ['Voluntary share (all exits)', Math.round(pct(all.filter(p => p.type === 'Voluntary').length, all.length)) + '%']
  ]);
  bars('a-month', MONTHS, byMonth(exits, 'xm'));
  say('a-i2', reasons('a-why', exits));
  const byM = byMonth(exits, 'xm');
  say('a-i1', exits.length ? `the peak is ${peak(MONTHS, byM)[0]} with ${peak(MONTHS, byM)[1]} exit${peak(MONTHS, byM)[1] === 1 ? '' : 's'}.` : 'no exits for this selection.');
  const vol = all.filter(p => p.type === 'Voluntary').length;
  donut('a-split', ['Voluntary', 'Involuntary'], [vol, all.length - vol]);
  say('a-i4', `${Math.round(pct(vol, all.length))}% of exits are voluntary, so retention actions matter most there.`);
  const rates = DEPTS.map(x => { const r = inDept(x); return pct(r.filter(p => p.xm >= 0 && (type === 'all' || p.type === type)).length, headStats(r).average); });
  say('a-i3', `${peak(DEPTS, rates)[0]} has the highest attrition (${peak(DEPTS, rates)[1].toFixed(1)}%).`);
  bars('a-bydept', DEPTS, DEPTS.map(x => {
    const r = inDept(x);
    return pct(r.filter(p => p.xm >= 0 && (type === 'all' || p.type === type)).length, headStats(r).average);
  }), { format: v => v.toFixed(1) + '%', selected: DEPTS.indexOf(d) });
}

// ---- Reimbursement (invented)
const R_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
const R_REASONS = ['Missing manager approval', 'Missing bills', 'Missing signature', 'Irrelevant bills'];
const R = { // received, rejected per reason, paid claims, average days, amount paid (Rs lakh)
  received: [210, 198, 225, 240, 232, 218],
  rejected: [[14, 11, 8, 6], [12, 10, 7, 5], [13, 9, 6, 6], [11, 8, 6, 4], [9, 7, 4, 3], [7, 6, 3, 3]],
  paid: [168, 162, 188, 208, 206, 197],
  days: [19, 18, 17, 15, 13, 12],
  amount: [8.4, 7.9, 9.1, 9.8, 9.5, 8.9]
};
fill('r-month', R_MONTHS, 'All months');
function reimb() {
  const sel = $('r-month').value;
  const m = sel === 'all' ? R_MONTHS.map((_, i) => i) : [Number(sel)];
  const received = sum(m.map(i => R.received[i]));
  const rejected = sum(m.map(i => sum(R.rejected[i])));
  const paid = sum(m.map(i => R.paid[i]));
  kpis('r-kpis', [
    ['Claims received', received], ['Claims rejected', rejected],
    ['Rejection rate', pct(rejected, received).toFixed(1) + '%'],
    ['Average turnaround', (sum(m.map(i => R.days[i] * R.paid[i])) / paid).toFixed(1) + ' days'],
    ['Amount paid', 'Rs ' + sum(m.map(i => R.amount[i])).toFixed(1) + ' L']
  ]);
  const why = R_REASONS.map((_, k) => sum(m.map(i => R.rejected[i][k])));
  bars('r-why', R_REASONS, why);
  say('r-i1', `${peak(R_REASONS, why)[0].toLowerCase()} causes ${Math.round(pct(peak(R_REASONS, why)[1], sum(why)))}% of rejections.`);
  const rate = R_MONTHS.map((_, i) => pct(sum(R.rejected[i]), R.received[i]));
  const k = sel === 'all' ? 5 : Number(sel);
  say('r-i2', k === 0 ? `January is the starting point at ${rate[0].toFixed(1)}%.` : `rejection rate is ${rate[k].toFixed(1)}% in ${R_MONTHS[k]}, against ${rate[0].toFixed(1)}% in Jan.`);
  say('r-i3', k === 0 ? `January turnaround is ${R.days[0]} days.` : `turnaround is ${R.days[k]} days in ${R_MONTHS[k]}, ${R.days[0] - R.days[k]} days faster than Jan.`);
  const s = sel === 'all' ? -1 : Number(sel);
  bars('r-rate', R_MONTHS, R_MONTHS.map((_, i) => pct(sum(R.rejected[i]), R.received[i])), { format: v => v.toFixed(1) + '%', selected: s });
  bars('r-tat', R_MONTHS, R.days, { selected: s });
}

// ---- Recruitment (invented): per source, per quarter [hires, total days, external Rs, internal Rs]
const QUARTERS = ['Q1', 'Q2', 'Q3', 'Q4'];
const SOURCES = {
  'Job portal': [[10, 290, 60000, 50000], [12, 336, 66000, 58000], [9, 270, 58000, 46000], [11, 297, 62000, 52000]],
  'Referral':   [[6, 120, 30000, 18000], [7, 133, 35000, 21000], [8, 160, 40000, 23000], [9, 162, 45000, 26000]],
  'Consultant': [[4, 140, 240000, 14000], [3, 111, 190000, 11000], [5, 170, 310000, 17000], [4, 132, 250000, 14000]],
  'LinkedIn':   [[3, 99, 36000, 15000], [4, 128, 44000, 20000], [4, 120, 42000, 19000], [5, 145, 50000, 24000]]
};
const NAMES = Object.keys(SOURCES);
fill('h-q', QUARTERS, 'All quarters');
fill('h-src', NAMES, 'All sources');
function recruit() {
  const q = $('h-q').value, src = $('h-src').value;
  const qs = q === 'all' ? [0, 1, 2, 3] : [Number(q)];
  const total = names => [0, 1, 2, 3].map(k => sum(names.flatMap(n => qs.map(i => SOURCES[n][i][k]))));
  const [hires, days, ext, int] = total(src === 'all' ? NAMES : [src]);
  const rs = v => 'Rs ' + Math.round(v).toLocaleString('en-IN');
  kpis('h-kpis', [['Hires', hires], ['Time to hire', (days / hires).toFixed(1) + ' days'], ['Cost per hire', rs((ext + int) / hires)], ['Total hiring cost', rs(ext + int)]]);
  const sel = NAMES.indexOf(src);
  bars('h-time', NAMES, NAMES.map(n => { const t = total([n]); return t[1] / t[0]; }), { format: v => v.toFixed(1), selected: sel });
  bars('h-cost', NAMES, NAMES.map(n => { const t = total([n]); return (t[2] + t[3]) / t[0]; }), { format: rs, selected: sel });
  const perTime = NAMES.map(n => { const t = total([n]); return t[1] / t[0]; });
  const perCost = NAMES.map(n => { const t = total([n]); return (t[2] + t[3]) / t[0]; });
  const fast = NAMES[perTime.indexOf(Math.min(...perTime))];
  say('h-i1', `${fast} hires fastest (${Math.min(...perTime).toFixed(1)} days).`);
  say('h-i2', `${peak(NAMES, perCost)[0]} costs the most per hire, about ${(peak(NAMES, perCost)[1] / Math.min(...perCost)).toFixed(1)} times the cheapest source.`);
}

[['overview', overview, ['o-dept']], ['attrition', attrition, ['a-dept', 'a-type']], ['reimb', reimb, ['r-month']], ['recruit', recruit, ['h-q', 'h-src']]]
  .forEach(([, draw, ids]) => { ids.forEach(id => $(id).addEventListener('change', draw)); draw(); });

// ---- Calculator: the visitor's own numbers, computed in the page only
function calculator(id, work) {
  const form = $(id), out = form.querySelector('output');
  const run = () => {
    const v = {};
    let ok = true;
    form.querySelectorAll('input').forEach(i => { v[i.name] = Number(i.value); if (i.value === '' || v[i.name] < 0) ok = false; });
    out.textContent = (ok && work(v)) || 'Enter valid numbers';
  };
  form.addEventListener('input', run);
  form.addEventListener('submit', e => e.preventDefault());
  run();
}
calculator('c-cost', v => v.hires > 0 && 'Rs ' + Math.round((v.ext + v.int) / v.hires).toLocaleString('en-IN') + ' per hire');
calculator('c-attr', v => v.open + v.close > 0 && (v.left / ((v.open + v.close) / 2) * 100).toFixed(1) + '% attrition');
