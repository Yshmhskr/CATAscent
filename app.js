/* ============================================================
   CAT ASCEND — prep command center
   Pure vanilla JS · localStorage · hand-rolled SVG charts
   ============================================================ */

const SECTIONS = [
  { key: 'varc', label: 'VARC', color: '#22e3ff' },
  { key: 'dilr', label: 'DILR', color: '#9b5cff' },
  { key: 'qa',   label: 'QA',   color: '#6dff9e' },
];
const OVERALL_COLOR = '#ffce4d';
const DEFAULT_NAME = 'Ishita';
const DEFAULT_EXAM = '2026-11-29'; // CAT is the last Sunday of Nov

/* big motivational library — {q: quote, a: author}. {name} is replaced with the user. */
const QUOTES = [
  { q: 'You are capable of amazing things, {name}.', a: 'your future IIM self' },
  { q: 'Discipline equals freedom.', a: 'Jocko Willink' },
  { q: 'The future depends on what you do today.', a: 'Mahatma Gandhi' },
  { q: 'It always seems impossible until it’s done.', a: 'Nelson Mandela' },
  { q: 'Slow is smooth, smooth is fast.', a: 'Navy SEAL maxim' },
  { q: 'You don’t rise to the level of your goals, you fall to the level of your systems.', a: 'James Clear' },
  { q: 'Accuracy beats attempts. Selection beats speed.', a: 'CAT toppers' },
  { q: 'Every mock is a rehearsal, not a verdict.', a: 'CAT Ascend' },
  { q: 'Percentile is relative — out-prepare the room, {name}.', a: 'CAT Ascend' },
  { q: 'Consistency compounds. Show up today.', a: 'Atomic Habits' },
  { q: 'The QA you avoid is the QA that decides your %ile.', a: 'CAT Ascend' },
  { q: 'Don’t watch the clock; do what it does. Keep going.', a: 'Sam Levenson' },
  { q: 'Success is the sum of small efforts repeated day in and day out.', a: 'Robert Collier' },
  { q: 'Hard work beats talent when talent doesn’t work hard.', a: 'Tim Notke' },
  { q: 'A 99 %iler is just a 90 %iler who refused to quit.', a: 'CAT Ascend' },
  { q: 'Push yourself, {name}, because no one else is going to do it for you.', a: 'unknown' },
  { q: 'Great things never came from comfort zones.', a: 'unknown' },
  { q: 'Dream it. Wish it. Solve it.', a: 'unknown' },
  { q: 'The expert in anything was once a beginner.', a: 'Helen Hayes' },
  { q: 'Fall seven times, stand up eight.', a: 'Japanese proverb' },
  { q: 'Your only limit is you. Outwork yesterday.', a: 'unknown' },
  { q: 'One mock, one lesson, one step closer to IIM.', a: 'CAT Ascend' },
  { q: 'Energy and persistence conquer all things.', a: 'Benjamin Franklin' },
  { q: 'Believe you can and you’re halfway there.', a: 'Theodore Roosevelt' },
  { q: 'Little progress each day adds up to big results.', a: 'unknown' },
  { q: 'The pain of discipline weighs ounces; the pain of regret weighs tons.', a: 'Jim Rohn' },
  { q: 'Focus on the percentile you can control: effort.', a: 'CAT Ascend' },
  { q: 'Stars can’t shine without darkness. Keep grinding, {name}.', a: 'unknown' },
];

/* ---------------- storage ---------------- */
const DB = {
  load(k, def) { try { return JSON.parse(localStorage.getItem('cat_' + k)) ?? def; } catch { return def; } },
  save(k, v) { localStorage.setItem('cat_' + k, JSON.stringify(v)); },
};
const DEFAULT_TASKS = ['Study 4+ hours', 'Solve 20 QA problems', 'Practice 2 DILR sets', 'Read 1 RC passage', 'Learn 10 new words', 'Revise formulas'];

/* ---- Practice-test plan inventory (everything to finish 20 days before CAT) ---- */
const PLAN_BUFFER_DAYS = 20; // last N days reserved for revision — all tests done before this
const PLAN_XP = { mock: 120, sec: 45, pyq: 90 };
const PLAN_GROUPS = [
  { provider: 'Dash CAT', color: '#22e3ff', items: [
    { id: 'dashFull', label: 'Full Mocks', total: 25, type: 'mock' },
    { id: 'dashQA', label: 'QA Sectionals', total: 16, type: 'sec' },
    { id: 'dashLRDI', label: 'LRDI Sectionals', total: 16, type: 'sec' },
    { id: 'dashVA', label: 'VARC Sectionals', total: 16, type: 'sec' },
  ]},
  { provider: 'SimCAT', color: '#9b5cff', items: [
    { id: 'simFull', label: 'Full Mocks', total: 15, type: 'mock' },
    { id: 'simQA', label: 'QA Sectionals', total: 10, type: 'sec' },
    { id: 'simLRDI', label: 'LRDI Sectionals', total: 10, type: 'sec' },
    { id: 'simVA', label: 'VARC Sectionals', total: 10, type: 'sec' },
  ]},
  { provider: 'Career Launcher', color: '#6dff9e', items: [
    { id: 'clFull', label: 'Full Mocks', total: 30, type: 'mock' },
    { id: 'clQA', label: 'QA Sectionals', total: 20, type: 'sec' },
    { id: 'clLRDI', label: 'LRDI Sectionals', total: 20, type: 'sec' },
    { id: 'clVA', label: 'VARC Sectionals', total: 20, type: 'sec' },
  ]},
  { provider: 'PYQ', color: '#ffce4d', items: [
    { id: 'pyq', label: 'Previous-Year Papers', total: 20, type: 'pyq' },
  ]},
];
const PLAN_ITEMS = PLAN_GROUPS.flatMap(g => g.items);
const planItemXP = (it) => PLAN_XP[it.type];
let state = {
  settings: DB.load('settings', { name: DEFAULT_NAME, examDate: DEFAULT_EXAM, target: 99, dailyGoal: 4, dream: '' }),
  daily: DB.load('daily', []),
  mocks: DB.load('mocks', []),
  dailyTasks: DB.load('dailyTasks', DEFAULT_TASKS.slice()), // recurring to-do names
  dailyDone: DB.load('dailyDone', {}),                      // { 'YYYY-MM-DD': { task: true } }
  planner: DB.load('planner', {}),                          // { 'YYYY-MM-DD': [ {id,text,done} ] }
  planDone: DB.load('planDone', {}),                        // { planItemId: completedCount }
};
let cloudPush = () => {}; // replaced by the sync module once Supabase is configured
const persist = () => {
  DB.save('settings', state.settings); DB.save('daily', state.daily); DB.save('mocks', state.mocks);
  DB.save('dailyTasks', state.dailyTasks); DB.save('dailyDone', state.dailyDone); DB.save('planner', state.planner);
  DB.save('planDone', state.planDone);
  cloudPush();
};
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* ---------------- helpers ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (id) => document.getElementById(id);
const fmtDate = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const isoLocal = (d) => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
const todayISO = () => isoLocal(new Date());
const daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const num = (v) => { const n = parseFloat(v); return isNaN(n) ? 0 : n; };

function toast(msg) {
  const t = el('toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('show'), 2600);
}

/* ============================================================
   NAV
   ============================================================ */
$$('.nav-btn').forEach(btn => btn.addEventListener('click', () => {
  $$('.nav-btn').forEach(b => b.classList.remove('active'));
  $$('.view').forEach(v => v.classList.remove('active'));
  btn.classList.add('active');
  el('view-' + btn.dataset.view).classList.add('active');
  renderAll();
}));

/* ============================================================
   SVG CHART TOOLKIT
   ============================================================ */
const SVGNS = 'http://www.w3.org/2000/svg';
function svgEl(tag, attrs) {
  const e = document.createElementNS(SVGNS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  return e;
}
function mountSVG(container, w, h) {
  container.innerHTML = '';
  const svg = svgEl('svg', { viewBox: `0 0 ${w} ${h}`, preserveAspectRatio: 'xMidYMid meet' });
  container.appendChild(svg);
  return svg;
}
function emptyChart(container, msg) {
  container.innerHTML = `<div class="empty">${msg}</div>`;
}

/* line chart: multiple series of {label, color, data:[{x,y}]} y in 0..100 */
function lineChart(container, series, opts = {}) {
  const w = 560, h = 240, pad = { l: 38, r: 16, t: 18, b: 30 };
  const svg = mountSVG(container, w, h);
  const allX = series[0]?.data.map(d => d.x) ?? [];
  const n = allX.length;
  const maxY = opts.maxY ?? 100, minY = opts.minY ?? 0;
  const px = (i) => pad.l + (n <= 1 ? (w - pad.l - pad.r) / 2 : i * (w - pad.l - pad.r) / (n - 1));
  const py = (v) => pad.t + (1 - (v - minY) / (maxY - minY)) * (h - pad.t - pad.b);

  // gridlines + y labels
  for (let g = 0; g <= 4; g++) {
    const v = minY + (maxY - minY) * g / 4;
    const y = py(v);
    svg.appendChild(svgEl('line', { x1: pad.l, y1: y, x2: w - pad.r, y2: y, stroke: 'rgba(120,140,255,.1)', 'stroke-width': 1 }));
    const tx = svgEl('text', { x: pad.l - 8, y: y + 4, 'text-anchor': 'end', fill: '#8b92c4', 'font-size': 10 });
    tx.textContent = Math.round(v); svg.appendChild(tx);
  }
  // x labels
  allX.forEach((lbl, i) => {
    if (n > 8 && i % 2) return;
    const tx = svgEl('text', { x: px(i), y: h - 8, 'text-anchor': 'middle', fill: '#8b92c4', 'font-size': 10 });
    tx.textContent = lbl; svg.appendChild(tx);
  });

  series.forEach((s, si) => {
    const pts = s.data.filter(d => d.y != null);
    if (!pts.length) return;
    const gradId = 'g' + si + Math.random().toString(36).slice(2, 5);
    // area fill under line
    if (opts.fill !== false) {
      const defs = svgEl('defs', {});
      const lg = svgEl('linearGradient', { id: gradId, x1: 0, y1: 0, x2: 0, y2: 1 });
      lg.appendChild(svgEl('stop', { offset: '0%', 'stop-color': s.color, 'stop-opacity': .28 }));
      lg.appendChild(svgEl('stop', { offset: '100%', 'stop-color': s.color, 'stop-opacity': 0 }));
      defs.appendChild(lg); svg.appendChild(defs);
      let ap = `M ${px(s.data.indexOf(pts[0]))} ${py(pts[0].y)}`;
      pts.forEach(p => ap += ` L ${px(s.data.indexOf(p))} ${py(p.y)}`);
      ap += ` L ${px(s.data.indexOf(pts[pts.length - 1]))} ${py(minY)} L ${px(s.data.indexOf(pts[0]))} ${py(minY)} Z`;
      svg.appendChild(svgEl('path', { d: ap, fill: `url(#${gradId})` }));
    }
    // line
    let d = '';
    pts.forEach((p, i) => { d += (i ? ' L ' : 'M ') + px(s.data.indexOf(p)) + ' ' + py(p.y); });
    const path = svgEl('path', { d, fill: 'none', stroke: s.color, 'stroke-width': 2.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', filter: `drop-shadow(0 0 6px ${s.color}aa)` });
    svg.appendChild(path);
    const len = path.getTotalLength?.() || 600;
    path.style.strokeDasharray = len; path.style.strokeDashoffset = len;
    path.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 900, delay: si * 120, fill: 'forwards', easing: 'ease-out' });
    // dots
    pts.forEach(p => {
      const c = svgEl('circle', { cx: px(s.data.indexOf(p)), cy: py(p.y), r: 3.5, fill: '#05060f', stroke: s.color, 'stroke-width': 2 });
      const tt = svgEl('title', {}); tt.textContent = `${s.label} ${p.x}: ${p.y}`; c.appendChild(tt);
      svg.appendChild(c);
    });
  });
}

/* grouped bar chart: cats:[lbl], series:[{label,color,data:[v]}] */
function barChart(container, cats, series, opts = {}) {
  const w = 560, h = 240, pad = { l: 38, r: 16, t: 18, b: 30 };
  const svg = mountSVG(container, w, h);
  const maxY = opts.maxY ?? Math.max(100, ...series.flatMap(s => s.data)) ;
  const py = (v) => pad.t + (1 - v / maxY) * (h - pad.t - pad.b);
  for (let g = 0; g <= 4; g++) {
    const v = maxY * g / 4, y = py(v);
    svg.appendChild(svgEl('line', { x1: pad.l, y1: y, x2: w - pad.r, y2: y, stroke: 'rgba(120,140,255,.1)' }));
    const tx = svgEl('text', { x: pad.l - 8, y: y + 4, 'text-anchor': 'end', fill: '#8b92c4', 'font-size': 10 }); tx.textContent = Math.round(v); svg.appendChild(tx);
  }
  const groupW = (w - pad.l - pad.r) / cats.length;
  const barW = Math.min(28, groupW / (series.length + 0.6));
  cats.forEach((cat, ci) => {
    const gx = pad.l + ci * groupW + groupW / 2;
    series.forEach((s, si) => {
      const v = s.data[ci] || 0;
      const bx = gx - (series.length * barW) / 2 + si * barW;
      const bh = (h - pad.t - pad.b) - (py(v) - pad.t);
      const r = svgEl('rect', { x: bx, y: h - pad.b, width: barW - 3, height: 0, rx: 4, fill: s.color, opacity: .9 });
      const tt = svgEl('title', {}); tt.textContent = `${cat} · ${s.label}: ${v}`; r.appendChild(tt);
      svg.appendChild(r);
      r.animate([{ height: 0, y: h - pad.b }, { height: bh, y: py(v) }], { duration: 700, delay: ci * 60 + si * 80, fill: 'forwards', easing: 'cubic-bezier(.2,1,.3,1)' });
    });
    const tx = svgEl('text', { x: gx, y: h - 8, 'text-anchor': 'middle', fill: '#8b92c4', 'font-size': 10 }); tx.textContent = cat; svg.appendChild(tx);
  });
}

/* radar chart: axes:[lbl], values:[0..100] */
function radarChart(container, axes, values, color = '#22e3ff') {
  const w = 280, h = 240, cx = w / 2, cy = h / 2 + 6, R = 88;
  const svg = mountSVG(container, w, h);
  const N = axes.length;
  const pt = (i, r) => [cx + r * Math.cos(-Math.PI / 2 + i * 2 * Math.PI / N), cy + r * Math.sin(-Math.PI / 2 + i * 2 * Math.PI / N)];
  for (let ring = 1; ring <= 4; ring++) {
    let d = '';
    for (let i = 0; i < N; i++) { const [x, y] = pt(i, R * ring / 4); d += (i ? 'L' : 'M') + x + ' ' + y + ' '; }
    d += 'Z'; svg.appendChild(svgEl('path', { d, fill: 'none', stroke: 'rgba(120,140,255,.12)' }));
  }
  axes.forEach((ax, i) => {
    const [x, y] = pt(i, R);
    svg.appendChild(svgEl('line', { x1: cx, y1: cy, x2: x, y2: y, stroke: 'rgba(120,140,255,.12)' }));
    const [lx, ly] = pt(i, R + 18);
    const tx = svgEl('text', { x: lx, y: ly + 4, 'text-anchor': 'middle', fill: '#8b92c4', 'font-size': 11 }); tx.textContent = ax; svg.appendChild(tx);
  });
  let d = '';
  values.forEach((v, i) => { const [x, y] = pt(i, R * clamp(v, 0, 100) / 100); d += (i ? 'L' : 'M') + x + ' ' + y + ' '; });
  d += 'Z';
  const poly = svgEl('path', { d, fill: color + '33', stroke: color, 'stroke-width': 2, filter: `drop-shadow(0 0 6px ${color})` });
  svg.appendChild(poly);
  poly.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 700, easing: 'cubic-bezier(.2,1.2,.3,1)', transformOrigin: `${cx}px ${cy}px` });
  values.forEach((v, i) => { const [x, y] = pt(i, R * clamp(v, 0, 100) / 100); svg.appendChild(svgEl('circle', { cx: x, cy: y, r: 3.5, fill: '#05060f', stroke: color, 'stroke-width': 2 })); });
}

/* horizontal donut-ish stacked bar for study mix */
function mixChart(container, parts) {
  const total = parts.reduce((a, p) => a + p.value, 0);
  if (!total) return emptyChart(container, 'Log study minutes to see your mix.');
  const w = 280, h = 240, cx = w / 2, cy = h / 2, R = 80, r = 48;
  const svg = mountSVG(container, w, h);
  let ang = -Math.PI / 2;
  parts.forEach(p => {
    const frac = p.value / total, a2 = ang + frac * 2 * Math.PI;
    const large = frac > 0.5 ? 1 : 0;
    const x1 = cx + R * Math.cos(ang), y1 = cy + R * Math.sin(ang);
    const x2 = cx + R * Math.cos(a2), y2 = cy + R * Math.sin(a2);
    const xi1 = cx + r * Math.cos(a2), yi1 = cy + r * Math.sin(a2);
    const xi2 = cx + r * Math.cos(ang), yi2 = cy + r * Math.sin(ang);
    const d = `M ${x1} ${y1} A ${R} ${R} 0 ${large} 1 ${x2} ${y2} L ${xi1} ${yi1} A ${r} ${r} 0 ${large} 0 ${xi2} ${yi2} Z`;
    const seg = svgEl('path', { d, fill: p.color, opacity: .9 });
    const tt = svgEl('title', {}); tt.textContent = `${p.label}: ${p.value} min (${Math.round(frac*100)}%)`; seg.appendChild(tt);
    svg.appendChild(seg);
    ang = a2;
  });
  const t1 = svgEl('text', { x: cx, y: cy - 4, 'text-anchor': 'middle', fill: '#e9ecff', 'font-size': 22, 'font-family': 'Orbitron' });
  t1.textContent = (total / 60).toFixed(1) + 'h'; svg.appendChild(t1);
  const t2 = svgEl('text', { x: cx, y: cy + 14, 'text-anchor': 'middle', fill: '#8b92c4', 'font-size': 10 });
  t2.textContent = 'last 7 days'; svg.appendChild(t2);
}

/* circular progress ring. pct 0..100, returns DOM node */
function progressRing(pct, color, size = 120, label = '', sub = '') {
  pct = clamp(Math.round(pct), 0, 100);
  const stroke = size * 0.11, r = (size - stroke) / 2, c = 2 * Math.PI * r, cx = size / 2;
  const wrap = document.createElement('div'); wrap.className = 'ring';
  const svg = svgEl('svg', { viewBox: `0 0 ${size} ${size}`, width: size, height: size });
  const gid = 'rg' + Math.random().toString(36).slice(2, 6);
  const defs = svgEl('defs', {});
  const lg = svgEl('linearGradient', { id: gid, x1: 0, y1: 0, x2: 1, y2: 1 });
  lg.appendChild(svgEl('stop', { offset: '0%', 'stop-color': color }));
  lg.appendChild(svgEl('stop', { offset: '100%', 'stop-color': '#ffffff', 'stop-opacity': .55 }));
  defs.appendChild(lg); svg.appendChild(defs);
  svg.appendChild(svgEl('circle', { cx, cy: cx, r, fill: 'none', stroke: 'rgba(120,140,255,.12)', 'stroke-width': stroke }));
  const arc = svgEl('circle', { cx, cy: cx, r, fill: 'none', stroke: `url(#${gid})`, 'stroke-width': stroke, 'stroke-linecap': 'round', transform: `rotate(-90 ${cx} ${cx})`, 'stroke-dasharray': c, 'stroke-dashoffset': c, filter: `drop-shadow(0 0 5px ${color})` });
  svg.appendChild(arc);
  const t = svgEl('text', { x: cx, y: cx + size * 0.06, 'text-anchor': 'middle', fill: '#e9ecff', 'font-size': size * 0.26, 'font-weight': 700 });
  t.textContent = pct + '%'; svg.appendChild(t);
  arc.animate([{ strokeDashoffset: c }, { strokeDashoffset: c * (1 - pct / 100) }], { duration: 1000, fill: 'forwards', easing: 'cubic-bezier(.2,1,.3,1)' });
  wrap.appendChild(svg);
  if (label) { const l = document.createElement('div'); l.className = 'ring-lbl'; l.style.color = color; l.textContent = label; wrap.appendChild(l); }
  if (sub) { const s = document.createElement('div'); s.className = 'ring-sub'; s.textContent = sub; wrap.appendChild(s); }
  return wrap;
}

/* ============================================================
   ANALYTICS
   ============================================================ */
const secAcc = (s) => (s.attempt > 0 ? Math.round((s.correct / s.attempt) * 100) : 0);

function streak() {
  if (!state.daily.length) return 0;
  const days = new Set(state.daily.filter(d => (d.varc + d.dilr + d.qa) > 0).map(d => d.date));
  let count = 0, cur = new Date(todayISO());
  // allow streak to count from today or yesterday
  if (!days.has(cur.toISOString().slice(0, 10))) cur.setDate(cur.getDate() - 1);
  while (days.has(cur.toISOString().slice(0, 10))) { count++; cur.setDate(cur.getDate() - 1); }
  return count;
}

function last7Minutes() {
  const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - 6);
  const out = { varc: 0, dilr: 0, qa: 0 };
  state.daily.forEach(d => { if (new Date(d.date) >= cutoff) { out.varc += d.varc; out.dilr += d.dilr; out.qa += d.qa; } });
  return out;
}

function sortedMocks() { return [...state.mocks].sort((a, b) => new Date(a.date) - new Date(b.date)); }

/* XP: 1 XP per study minute + 150 per mock + 40 per streak day + 8 per completed task */
const LEVEL_TITLES = ['Rookie', 'Grinder', 'Sharpshooter', 'Strategist', 'Topper', 'Percentile Beast', 'CAT Slayer'];
function tasksCompletedCount() {
  let n = 0;
  Object.values(state.dailyDone || {}).forEach(day => n += Object.values(day).filter(Boolean).length);
  Object.values(state.planner || {}).forEach(list => n += list.filter(t => t.done).length);
  return n;
}
function planXP() {
  return PLAN_ITEMS.reduce((a, it) => a + (state.planDone[it.id] || 0) * planItemXP(it), 0);
}
function xpStats() {
  const mins = state.daily.reduce((a, d) => a + d.varc + d.dilr + d.qa, 0);
  const xp = Math.round(mins + state.mocks.length * 150 + streak() * 40 + tasksCompletedCount() * 8 + planXP());
  const per = 1000; // xp per level
  const level = Math.floor(xp / per) + 1;
  const into = xp % per;
  const title = LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)];
  return { xp, level, into, per, title };
}

/* ============================================================
   MOTIVATION ENGINE
   ============================================================ */
let _qIdx = -1;
function nextQuote() {
  const name = state.settings.name || DEFAULT_NAME;
  let i; do { i = Math.floor(Math.random() * QUOTES.length); } while (i === _qIdx && QUOTES.length > 1);
  _qIdx = i;
  const { q, a } = QUOTES[i];
  const text = q.replace(/\{name\}/g, name);
  // topbar mini quote
  const tb = el('quote');
  if (tb) { tb.style.opacity = 0; setTimeout(() => { tb.textContent = '“' + text + '”'; tb.style.opacity = 1; }, 300); }
  // hero banner
  const mq = el('motiv-quote'), ma = el('motiv-author');
  if (mq) {
    mq.classList.add('swap');
    setTimeout(() => { mq.textContent = text; if (ma) ma.textContent = '— ' + a; mq.classList.remove('swap'); }, 320);
  }
}

/* ============================================================
   RENDERERS
   ============================================================ */
function renderHeader() {
  const s = state.settings;
  el('greeting').textContent = `Welcome back, ${s.name || DEFAULT_NAME}`;
  el('today-str').textContent = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  // countdown
  const days = daysBetween(todayISO(), s.examDate);
  el('cd-days').textContent = days >= 0 ? days : 'GO!';
  el('cd-date').textContent = new Date(s.examDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  el('streak-count').textContent = streak();
  // level / xp
  const xs = xpStats();
  el('level-badge').textContent = 'Lv ' + xs.level;
  el('level-title').textContent = xs.title;
  el('xp-fill').style.width = (xs.into / xs.per * 100) + '%';
  el('xp-text').textContent = `${xs.xp.toLocaleString()} XP · ${xs.per - xs.into} to Lv ${xs.level + 1}`;
}

function renderDashboard() {
  const mins = last7Minutes();
  const totalH = ((mins.varc + mins.dilr + mins.qa) / 60).toFixed(1);
  el('s-hours').textContent = totalH + 'h';
  el('s-mocks').textContent = state.mocks.length;
  const ms = sortedMocks();
  const latest = ms[ms.length - 1];
  el('s-pct').textContent = latest && latest.overall != null ? latest.overall : '--';
  el('s-target').textContent = state.settings.target ?? '--';

  // target progress ring
  const tgt = $('#ring-target'); tgt.innerHTML = '';
  if (latest && latest.overall != null && state.settings.target) {
    const prog = clamp(latest.overall / state.settings.target * 100, 0, 100);
    tgt.appendChild(progressRing(prog, OVERALL_COLOR, 150, latest.overall + ' %ile', 'goal: ' + state.settings.target));
  } else { emptyChart(tgt, 'Set a target %ile and log a mock.'); }

  // section mastery rings — accuracy if attempts logged, else fall back to section %ile
  const sr = $('#ring-sections'); sr.innerHTML = '';
  if (latest) {
    SECTIONS.forEach(s => {
      const sec = latest[s.key];
      const hasAcc = sec.attempt > 0;
      const val = hasAcc ? secAcc(sec) : (sec.pct ?? 0);
      const sub = hasAcc ? `${secAcc(sec)}% acc · ${sec.pct ?? '--'} %ile` : `${sec.pct ?? '--'} %ile`;
      sr.appendChild(progressRing(val, s.color, 120, s.label, sub));
    });
  } else { emptyChart(sr, 'Log a mock to see section mastery.'); }

  // trend chart
  if (ms.length) {
    const labels = ms.map(m => fmtDate(m.date));
    const mk = (key, color, label) => ({ label, color, data: ms.map((m, i) => ({ x: labels[i], y: key === 'overall' ? (m.overall ?? null) : (m[key].pct ?? null) })) });
    lineChart($('#chart-trend'), [
      mk('overall', OVERALL_COLOR, 'Overall'),
      mk('varc', SECTIONS[0].color, 'VARC'),
      mk('dilr', SECTIONS[1].color, 'DILR'),
      mk('qa', SECTIONS[2].color, 'QA'),
    ]);
    $('#trend-legend').innerHTML = [['Overall', OVERALL_COLOR], ['VARC', SECTIONS[0].color], ['DILR', SECTIONS[1].color], ['QA', SECTIONS[2].color]]
      .map(([l, c]) => `<span><i style="background:${c}"></i>${l}</span>`).join('');
  } else {
    emptyChart($('#chart-trend'), 'Log mocks in the Mock Lab to chart your trajectory.');
    $('#trend-legend').innerHTML = '';
  }

  // personal bests
  const bb = $('#bests-box');
  if (ms.length) {
    const bestOverall = Math.max(...ms.map(m => m.overall ?? 0));
    const rows = [['Overall', OVERALL_COLOR, bestOverall || '--']]
      .concat(SECTIONS.map(s => [s.label, s.color, Math.max(...ms.map(m => m[s.key].pct ?? 0)) || '--']));
    bb.innerHTML = rows.map(([l, c, v]) => `<div class="best-row"><span class="bl"><i class="best-dot" style="background:${c}"></i>${l}</span><span class="best-val" style="color:${c}">${v}</span></div>`).join('');
  } else { bb.innerHTML = '<div class="empty">No mocks yet — your peaks will show here 🥇</div>'; }

  mixChart($('#chart-mix'), SECTIONS.map(s => ({ label: s.label, color: s.color, value: mins[s.key] })));
  renderCoachSnapshot();
}

function renderCoachSnapshot() {
  const ms = sortedMocks();
  const box = $('#coach-snapshot');
  if (!ms.length) { box.innerHTML = 'Log a mock to unlock your personalized read-out.'; return; }
  const latest = ms[ms.length - 1];
  const prev = ms[ms.length - 2];
  const secStats = SECTIONS.map(s => ({ ...s, pct: latest[s.key].pct, acc: secAcc(latest[s.key]), att: latest[s.key].attempt }));
  const weak = [...secStats].sort((a, b) => (a.pct ?? 999) - (b.pct ?? 999))[0];
  const strong = [...secStats].sort((a, b) => (b.pct ?? -1) - (a.pct ?? -1))[0];
  let trend = '';
  if (prev && latest.overall != null && prev.overall != null) {
    const diff = (latest.overall - prev.overall).toFixed(1);
    trend = diff >= 0
      ? `<span class="pill" style="background:rgba(109,255,158,.15);color:#6dff9e">▲ +${diff} %ile vs last mock</span>`
      : `<span class="pill" style="background:rgba(255,93,122,.15);color:#ff5d7a">▼ ${diff} %ile vs last mock</span>`;
  }
  const gap = state.settings.target && latest.overall != null ? (state.settings.target - latest.overall).toFixed(1) : null;
  box.innerHTML = `
    <p style="margin-bottom:10px"><b>${latest.name}</b> · ${latest.overall ?? '--'} %ile ${trend}</p>
    <p>🛡️ <b>Strongest:</b> <span class="pill" style="background:rgba(34,227,255,.15);color:#22e3ff">${strong.label} · ${strong.pct ?? '--'} %ile</span></p>
    <p style="margin-top:6px">⚠️ <b>Priority focus:</b> <span class="pill" style="background:rgba(255,206,77,.15);color:#ffce4d">${weak.label} · ${weak.pct ?? '--'} %ile · ${weak.acc}% acc</span></p>
    ${gap != null ? `<p style="margin-top:10px">🎯 You are <b style="color:${gap<=0?'#6dff9e':'#ffce4d'}">${gap <= 0 ? 'AT/ABOVE' : gap + ' %ile below'}</b> your ${state.settings.target} target.</p>` : ''}
    <p style="margin-top:10px;color:#8b92c4;font-size:13px">→ Full breakdown &amp; weekly plan in <b>Analysis &amp; Plan</b>.</p>`;
}

/* ---------------- daily ---------------- */
function renderDaily() {
  const list = $('#daily-list');
  el('daily-total-tag').textContent = state.daily.length + ' entries';
  if (!state.daily.length) { list.innerHTML = '<div class="empty">No days logged yet. Start your streak above 🔥</div>'; return; }
  const moods = { 5: '🔥', 4: '🙂', 3: '😐', 2: '😴', 1: '😵' };
  list.innerHTML = [...state.daily].sort((a, b) => new Date(b.date) - new Date(a.date)).map(d => {
    const tot = d.varc + d.dilr + d.qa;
    return `<div class="log-item">
      <div class="li-left">
        <b>${fmtDate(d.date)} ${moods[d.mood] || ''}</b>
        <div class="li-meta">${(tot / 60).toFixed(1)}h total${d.topics ? ' · ' + d.topics : ''}${d.notes ? ' · <i>' + d.notes + '</i>' : ''}</div>
        <div class="li-chips">
          <span class="chip varc">VARC ${d.varc}m</span>
          <span class="chip dilr">DILR ${d.dilr}m</span>
          <span class="chip qa">QA ${d.qa}m</span>
        </div>
      </div>
      <button class="del-btn" data-del-daily="${d.id}">✕</button>
    </div>`;
  }).join('');
  $$('[data-del-daily]', list).forEach(b => b.onclick = () => {
    state.daily = state.daily.filter(x => x.id !== b.dataset.delDaily); persist(); renderAll(); toast('Entry removed');
  });
}

/* ---------------- mocks ---------------- */
function renderMocks() {
  const list = $('#mock-list');
  el('mock-total-tag').textContent = state.mocks.length + ' mocks';
  if (!state.mocks.length) { list.innerHTML = '<div class="empty">No mocks yet. Add one to unlock analysis ⚡</div>'; return; }
  list.innerHTML = [...state.mocks].sort((a, b) => new Date(b.date) - new Date(a.date)).map(m => `
    <div class="mock-item">
      <div class="mock-top">
        <div><b>${m.name}</b><div class="mock-date">${fmtDate(m.date)}${m.notes ? ' · ' + m.notes : ''}</div></div>
        <div style="text-align:right"><div class="mock-overall">${m.overall ?? '--'}</div><div class="mock-date">overall %ile</div></div>
      </div>
      <div class="mock-secs">
        ${SECTIONS.map(s => {
          const sec = m[s.key], acc = secAcc(sec);
          const barPct = sec.attempt > 0 ? acc : (sec.pct ?? 0);
          const accLine = sec.attempt > 0 ? `${sec.correct}/${sec.attempt} · ${acc}% acc` : `${sec.score ?? 0} marks`;
          return `<div class="msec">
            <div class="ms-name">${s.label}</div>
            <div class="ms-pct" style="color:${s.color}">${sec.pct ?? '--'}</div>
            <div class="ms-acc">${accLine}</div>
            <div class="ms-bar"><i style="width:${barPct}%;background:${s.color}"></i></div>
          </div>`;
        }).join('')}
      </div>
      <div style="text-align:right;margin-top:8px"><button class="del-btn" data-del-mock="${m.id}">✕ delete</button></div>
    </div>`).join('');
  $$('[data-del-mock]', list).forEach(b => b.onclick = () => {
    state.mocks = state.mocks.filter(x => x.id !== b.dataset.delMock); persist(); renderAll(); toast('Mock removed');
  });
}

/* ---------------- analysis & plan ---------------- */
function renderAnalysis() {
  const ms = sortedMocks();
  const out = $('#plan-output');
  if (!ms.length) { out.innerHTML = '<div class="empty">Log at least one mock to generate your tailored plan.</div>'; emptyChart($('#chart-acc'), 'No data'); emptyChart($('#weakness-map'), 'No data'); return; }
  const latest = ms[ms.length - 1];
  el('plan-source').textContent = latest.name;
  out.innerHTML = buildPlan(ms);

  // accuracy vs attempts (latest)
  barChart($('#chart-acc'), SECTIONS.map(s => s.label), [
    { label: 'Accuracy %', color: '#22e3ff', data: SECTIONS.map(s => secAcc(latest[s.key])) },
    { label: 'Attempts', color: '#9b5cff', data: SECTIONS.map(s => latest[s.key].attempt) },
  ]);
  // weakness map = average percentile per section across all mocks (lower = weaker)
  const avg = SECTIONS.map(s => {
    const vals = ms.map(m => m[s.key].pct).filter(v => v != null);
    return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
  });
  barChart($('#weakness-map'), SECTIONS.map(s => s.label), [{ label: 'Avg %ile', color: '#6dff9e', data: avg }], { maxY: 100 });
}

function buildPlan(ms) {
  const latest = ms[ms.length - 1];
  const prev = ms[ms.length - 2];
  const target = state.settings.target || 99;
  const daysLeft = daysBetween(todayISO(), state.settings.examDate);

  const stats = SECTIONS.map(s => {
    const sec = latest[s.key];
    const acc = secAcc(sec);
    const prevPct = prev ? prev[s.key].pct : null;
    const delta = (prevPct != null && sec.pct != null) ? +(sec.pct - prevPct).toFixed(1) : null;
    return { ...s, sec, acc, pct: sec.pct, att: sec.attempt, cor: sec.correct, delta };
  });
  const ranked = [...stats].sort((a, b) => (a.pct ?? 999) - (b.pct ?? 999));
  const weak = ranked[0], mid = ranked[1], strong = ranked[2];

  let html = '';

  /* --- 1. verdict --- */
  let verdict = 'good', vIcon = '✅', vMsg = '';
  if (latest.overall != null) {
    const gap = target - latest.overall;
    if (gap <= 0) { vMsg = `You hit <b>${latest.overall} %ile</b> — at/above your ${target} target. Lock in this form and push the ceiling.`; }
    else if (gap <= 3) { verdict = 'good'; vMsg = `<b>${latest.overall} %ile</b> — just <b>${gap.toFixed(1)}</b> short of your ${target} target. You're in striking distance.`; }
    else if (gap <= 8) { verdict = 'warn'; vIcon = '⚠️'; vMsg = `<b>${latest.overall} %ile</b> — <b>${gap.toFixed(1)} %ile</b> below target. Closeable with sharper section strategy.`; }
    else { verdict = 'bad'; vIcon = '🚨'; vMsg = `<b>${latest.overall} %ile</b> — <b>${gap.toFixed(1)} %ile</b> below your ${target} target. Time to restructure prep around your weak link.`; }
  } else { vMsg = 'No overall percentile entered — add it for sharper guidance. Section read-out below.'; }
  let trendLine = '';
  if (prev && latest.overall != null && prev.overall != null) {
    const d = +(latest.overall - prev.overall).toFixed(1);
    trendLine = d >= 0 ? ` Momentum is <b style="color:#6dff9e">up +${d}</b> since ${prev.name}.` : ` You <b style="color:#ff5d7a">dropped ${Math.abs(d)}</b> from ${prev.name} — diagnose what changed.`;
  }
  html += `<div class="plan-block ${verdict}"><h4>${vIcon} THE VERDICT</h4><p>${vMsg}${trendLine}</p>
    ${daysLeft >= 0 ? `<p style="margin-top:8px;color:#8b92c4">⏳ <b>${daysLeft} days</b> to CAT — roughly <b>${Math.max(0, Math.floor(daysLeft / 7))} weeks</b> of runway.</p>` : ''}</div>`;

  /* --- 2. section diagnosis --- */
  let diag = stats.map(s => {
    const tags = [];
    if (s.acc < 70 && s.att > 0) tags.push(`<span style="color:#ff5d7a">selection leak — only ${s.acc}% of attempts landed</span>`);
    else if (s.acc >= 85) tags.push(`<span style="color:#6dff9e">surgical ${s.acc}% accuracy</span>`);
    else tags.push(`${s.acc}% accuracy`);
    if (s.delta != null) tags.push(s.delta >= 0 ? `<span style="color:#6dff9e">▲ +${s.delta}</span>` : `<span style="color:#ff5d7a">▼ ${s.delta}</span>`);
    return `<li><b style="color:${s.color}">${s.label}</b> — ${s.pct ?? '--'} %ile · ${s.cor}/${s.att} correct · ${tags.join(' · ')}</li>`;
  }).join('');
  html += `<div class="plan-block"><h4>🔬 SECTION DIAGNOSIS</h4><ul>${diag}</ul></div>`;

  /* --- 3. where you're going wrong --- */
  const issues = [];
  stats.forEach(s => {
    if (s.att === 0) { issues.push(`You attempted <b>0</b> in <b>${s.label}</b> — log attempt/correct counts so the engine can diagnose selection vs accuracy.`); return; }
    if (s.acc < 65) issues.push(`<b>${s.label}:</b> accuracy is <b style="color:#ff5d7a">${s.acc}%</b> — you're attempting too many low-confidence questions. <b>Attempt fewer, pick smarter.</b> Aim 80%+ accuracy before chasing volume.`);
    else if (s.acc < 78) issues.push(`<b>${s.label}:</b> ${s.acc}% accuracy means ~1 in 4 attempts is a negative. Tighten question selection in the first read-through.`);
    if (s.acc >= 85 && s.att > 0 && s.pct != null && s.pct < 80) issues.push(`<b>${s.label}:</b> great ${s.acc}% accuracy but %ile is only ${s.pct} — you're <b>too conservative</b>. Push <b>more attempts</b>; you can afford the risk.`);
  });
  // overall consistency across mocks
  if (ms.length >= 3) {
    const overalls = ms.map(m => m.overall).filter(v => v != null);
    if (overalls.length >= 3) {
      const range = Math.max(...overalls) - Math.min(...overalls);
      if (range > 12) issues.push(`Your overall %ile swings <b>${range.toFixed(0)} points</b> across mocks — <b>consistency</b> is the next unlock. Standardize your test-day routine &amp; section time-splits.`);
    }
  }
  if (!issues.length) issues.push('No major leaks detected this mock — you’re executing clean. Now push the ceiling on your strongest section and shave time per question.');
  html += `<div class="plan-block ${weak.acc < 70 ? 'bad' : 'warn'}"><h4>🎯 WHERE YOU'RE GOING WRONG</h4><ul>${issues.map(i => `<li>${i}</li>`).join('')}</ul></div>`;

  /* --- 4. the 7-day plan --- */
  // weight study toward weak section
  const w = { [weak.key]: 45, [mid.key]: 32, [strong.key]: 23 };
  const dailyH = state.settings.dailyGoal || 4;
  const focusTasks = {
    varc: ['3 RC passages (timed, 7 min each)', 'VA set: para-jumble + summary + odd-one-out', 'Read 1 editorial, note inference logic'],
    dilr: ['2 full DILR sets (40 min, then review)', '1 set untimed — focus on set selection', 'Drill: arrangements + games on grids'],
    qa: ['25 mixed QA problems (timed)', 'Concept revision: Arithmetic / Algebra', '15 problems from your weak topic + error log'],
  };
  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  const rotation = [weak.key, mid.key, weak.key, strong.key, mid.key, weak.key, 'review'];
  const weekHtml = days.map((d, i) => {
    const f = rotation[i];
    if (f === 'review') return `<div class="pw-day"><b>${d}</b>📋 Take a full mock OR deep-review last mock + error log</div>`;
    const sec = SECTIONS.find(s => s.key === f);
    return `<div class="pw-day"><b>${d}</b><span style="color:${sec.color}">${sec.label} focus</span><br>${focusTasks[f][i % focusTasks[f].length]}</div>`;
  }).join('');
  html += `<div class="plan-block good"><h4>🗓️ YOUR NEXT 7 DAYS (~${dailyH}h/day)</h4>
    <p>Priority weighting → <b style="color:${weak.color}">${weak.label} ${w[weak.key]}%</b> · <span style="color:${mid.color}">${mid.label} ${w[mid.key]}%</span> · <span style="color:${strong.color}">${strong.label} ${w[strong.key]}%</span> (maintain).</p>
    <div class="plan-week">${weekHtml}</div></div>`;

  /* --- 5. action checklist --- */
  const actions = [
    `Maintain an <b>error log</b>: every wrong answer → why (concept / silly / selection / time).`,
    `Before next mock, do <b>1 focused session</b> on <b style="color:${weak.color}">${weak.label}</b>'s weakest topic.`,
    `Lock a <b>section time-split</b> (e.g. 40-40-40) and rehearse it.`,
    weak.acc < 75 ? `Practice <b>question selection</b>: in ${weak.label}, mark questions to skip in the first 60s.` : `In ${weak.label}, push 2-3 more attempts next mock to lift %ile.`,
    `Schedule your <b>next mock</b> within 3-4 days while this analysis is fresh.`,
  ];
  html += `<div class="plan-block"><h4>✅ ACTION CHECKLIST</h4><ul>${actions.map(a => `<li>${a}</li>`).join('')}</ul></div>`;

  return html;
}

/* ---------------- goals ---------------- */
function renderGoals() {
  const s = state.settings;
  el('g-name').value = s.name || '';
  el('g-date').value = s.examDate || DEFAULT_EXAM;
  el('g-target').value = s.target ?? '';
  el('g-daily').value = s.dailyGoal ?? '';
  el('g-dream').value = s.dream || '';
}

function renderAll() {
  renderHeader();
  renderDashboard();
  renderDaily();
  renderPlanner();
  renderPlan();
  renderMocks();
  renderAnalysis();
  renderGoals();
}

/* ============================================================
   PLANNER  (daily recurring checklist + weekly dated tasks)
   ============================================================ */
let _weekOffset = 0; // 0 = current week
const DOW = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
function mondayOf(d) { const x = new Date(d); const day = (x.getDay() + 6) % 7; x.setDate(x.getDate() - day); x.setHours(0, 0, 0, 0); return x; }
function weekDates(offset) {
  const start = mondayOf(new Date()); start.setDate(start.getDate() + offset * 7);
  return Array.from({ length: 7 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return isoLocal(d); });
}

function renderPlanner() {
  // ---- today's mission (recurring checklist) ----
  const today = todayISO();
  el('mission-date').textContent = new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const doneToday = state.dailyDone[today] || {};
  const tasks = state.dailyTasks || [];
  const doneN = tasks.filter(t => doneToday[t]).length;
  el('mission-fill').style.width = (tasks.length ? doneN / tasks.length * 100 : 0) + '%';
  el('mission-status').textContent = `${doneN} / ${tasks.length} done` + (tasks.length && doneN === tasks.length ? '  🎉 all clear!' : '');
  const cl = el('daily-checklist');
  cl.innerHTML = tasks.length ? '' : '<div class="empty">No daily tasks yet — add one below.</div>';
  tasks.forEach(t => {
    const done = !!doneToday[t];
    const row = document.createElement('div');
    row.className = 'check-item' + (done ? ' done' : '');
    row.innerHTML = `<span class="check-box">${done ? '✓' : ''}</span><span class="ci-text"></span><button class="ci-del" title="Remove task">✕</button>`;
    row.querySelector('.ci-text').textContent = t;
    row.querySelector('.check-box').onclick = row.querySelector('.ci-text').onclick = () => toggleDailyTask(t);
    row.querySelector('.ci-del').onclick = (e) => { e.stopPropagation(); removeDailyTask(t); };
    cl.appendChild(row);
  });

  // ---- weekly grid ----
  const dates = weekDates(_weekOffset);
  el('wk-label').textContent = _weekOffset === 0 ? 'This week' : (_weekOffset < 0 ? `${-_weekOffset} wk ago` : `+${_weekOffset} wk`);
  const grid = el('week-grid'); grid.innerHTML = '';
  dates.forEach((date, i) => {
    const list = state.planner[date] || [];
    const isToday = date === today;
    const dd = new Date(date + 'T00:00:00');
    const cell = document.createElement('div');
    cell.className = 'wk-day' + (isToday ? ' is-today' : '');
    cell.innerHTML = `
      <div class="wk-day-head"><div class="wk-dow">${DOW[i]}</div><div class="wk-date">${dd.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div></div>
      <div class="wk-tasks"></div>
      <form class="wk-add"><input type="text" placeholder="+ task" maxlength="60" /><button type="submit">＋</button></form>`;
    const tasksWrap = cell.querySelector('.wk-tasks');
    list.forEach(t => {
      const item = document.createElement('div');
      item.className = 'wk-task' + (t.done ? ' done' : '');
      item.innerHTML = `<span class="wk-cb">${t.done ? '✓' : ''}</span><span></span>`;
      item.querySelector('span:last-child').textContent = t.text;
      item.onclick = () => togglePlannerTask(date, t.id);
      item.oncontextmenu = (e) => { e.preventDefault(); removePlannerTask(date, t.id); };
      tasksWrap.appendChild(item);
    });
    cell.querySelector('.wk-add').onsubmit = (e) => {
      e.preventDefault(); const inp = e.target.querySelector('input'); const v = inp.value.trim();
      if (v) { addPlannerTask(date, v); }
    };
    grid.appendChild(cell);
  });
}

function toggleDailyTask(name) {
  const today = todayISO();
  if (!state.dailyDone[today]) state.dailyDone[today] = {};
  state.dailyDone[today][name] = !state.dailyDone[today][name];
  persist(); renderPlanner(); renderHeader();
}
function removeDailyTask(name) {
  state.dailyTasks = state.dailyTasks.filter(t => t !== name);
  persist(); renderPlanner();
}
function addDailyTask(name) {
  if (!name || state.dailyTasks.includes(name)) return;
  state.dailyTasks.push(name); persist(); renderPlanner();
}
function addPlannerTask(date, text) {
  if (!state.planner[date]) state.planner[date] = [];
  state.planner[date].push({ id: uid(), text, done: false });
  persist(); renderPlanner();
}
function togglePlannerTask(date, id) {
  const t = (state.planner[date] || []).find(x => x.id === id);
  if (t) { t.done = !t.done; persist(); renderPlanner(); renderHeader(); }
}
function removePlannerTask(date, id) {
  state.planner[date] = (state.planner[date] || []).filter(x => x.id !== id);
  if (!state.planner[date].length) delete state.planner[date];
  persist(); renderPlanner();
}

/* ============================================================
   PRACTICE PLAN  (test inventory → weekly schedule + XP rewards)
   ============================================================ */
function planDeadline() {
  const d = new Date(state.settings.examDate + 'T00:00:00');
  d.setDate(d.getDate() - PLAN_BUFFER_DAYS);
  return d;
}
function planWeeksLeft() {
  const ms = planDeadline() - new Date(todayISO() + 'T00:00:00');
  return Math.max(1, Math.ceil(ms / (7 * 86400000)));
}
function planTotals() {
  let total = 0, done = 0;
  PLAN_ITEMS.forEach(it => { total += it.total; done += Math.min(state.planDone[it.id] || 0, it.total); });
  return { total, done, left: total - done };
}

function renderPlan() {
  const wrap = el('plan-body'); if (!wrap) return;
  const weeks = planWeeksLeft();
  const t = planTotals();
  const deadline = planDeadline();
  const perWeek = Math.ceil(t.left / weeks);

  // header stats
  el('plan-deadline').textContent = deadline.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  el('plan-weeks').textContent = weeks;
  el('plan-pace').textContent = '~' + perWeek + ' / wk';
  el('plan-progress-fill').style.width = (t.total ? t.done / t.total * 100 : 0) + '%';
  el('plan-progress-txt').textContent = `${t.done} / ${t.total} tests done · ${t.left} to go`;

  // ---- weekly schedule (aggregate by type, distributed across remaining weeks) ----
  const byType = { mock: 0, sec: 0, pyq: 0 };
  PLAN_ITEMS.forEach(it => { byType[it.type] += Math.max(0, it.total - (state.planDone[it.id] || 0)); });
  const pace = { mock: Math.ceil(byType.mock / weeks), sec: Math.ceil(byType.sec / weeks), pyq: Math.ceil(byType.pyq / weeks) };
  const startMon = mondayOf(new Date());
  let rows = '';
  for (let w = 0; w < weeks; w++) {
    const s = new Date(startMon); s.setDate(startMon.getDate() + w * 7);
    const e = new Date(s); e.setDate(s.getDate() + 6);
    const lo = (n, per) => Math.max(0, Math.min(per, n - per * w));
    const m = lo(byType.mock, pace.mock), sc = lo(byType.sec, pace.sec), p = lo(byType.pyq, pace.pyq);
    if (m + sc + p === 0) continue;
    const range = `${s.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${e.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
    rows += `<tr class="${w === 0 ? 'wk-now' : ''}"><td>${w === 0 ? '▶ ' : ''}W${w + 1}<br><span class="pw-range">${range}</span></td>
      <td>${m || '–'}</td><td>${sc || '–'}</td><td>${p || '–'}</td><td><b>${m + sc + p}</b></td></tr>`;
  }
  el('plan-schedule').innerHTML = rows || '<tr><td colspan="5" class="empty">All tests completed! 🎉</td></tr>';

  // ---- inventory tracker (per provider / item, with steppers) ----
  wrap.innerHTML = '';
  PLAN_GROUPS.forEach(g => {
    const gTotal = g.items.reduce((a, i) => a + i.total, 0);
    const gDone = g.items.reduce((a, i) => a + Math.min(state.planDone[i.id] || 0, i.total), 0);
    const card = document.createElement('div');
    card.className = 'plan-card';
    card.innerHTML = `<div class="plan-card-head"><h4 style="color:${g.color}">${g.provider}</h4>
      <span class="plan-card-sub">${gDone}/${gTotal} · +${PLAN_XP[g.items[0].type]} XP each</span></div>`;
    g.items.forEach(it => {
      const done = Math.min(state.planDone[it.id] || 0, it.total);
      const pct = Math.round(done / it.total * 100);
      const row = document.createElement('div');
      row.className = 'plan-item' + (done >= it.total ? ' complete' : '');
      row.innerHTML = `
        <div class="pi-info"><span class="pi-label">${it.label}</span>
          <span class="pi-xp">+${planItemXP(it)} XP</span></div>
        <div class="pi-bar"><i style="width:${pct}%;background:${g.color}"></i></div>
        <div class="pi-ctrl">
          <button class="pi-btn" data-dec="${it.id}">−</button>
          <span class="pi-count">${done}/${it.total}</span>
          <button class="pi-btn pi-add" data-inc="${it.id}">＋</button>
        </div>`;
      card.appendChild(row);
    });
    wrap.appendChild(card);
  });
  wrap.querySelectorAll('[data-inc]').forEach(b => b.onclick = () => planStep(b.dataset.inc, 1));
  wrap.querySelectorAll('[data-dec]').forEach(b => b.onclick = () => planStep(b.dataset.dec, -1));
}

function planStep(id, delta) {
  const it = PLAN_ITEMS.find(x => x.id === id); if (!it) return;
  const cur = state.planDone[id] || 0;
  const next = clamp(cur + delta, 0, it.total);
  if (next === cur) return;
  state.planDone[id] = next;
  persist(); renderPlan(); renderHeader();
  if (delta > 0) toast(`✅ ${it.label} done · +${planItemXP(it)} XP`);
}

/* ============================================================
   LOGIN NUDGE  (daily checklist greeting + 5-day mock reminder)
   ============================================================ */
function daysSinceLastMock() {
  if (!state.mocks.length) return Infinity;
  const last = sortedMocks()[state.mocks.length - 1];
  return daysBetween(last.date, todayISO());
}
function maybeNudge() {
  if (DB.load('nudgeDate', '') === todayISO()) return; // already nudged today on this device
  const today = todayISO();
  const tasks = state.dailyTasks || [];
  const doneToday = state.dailyDone[today] || {};
  const pending = tasks.filter(t => !doneToday[t]);
  const gap = daysSinceLastMock();
  const needMock = gap >= 5;
  if (!pending.length && !needMock) return; // nothing worth interrupting for

  const name = state.settings.name || DEFAULT_NAME;
  let html = `<p class="nudge-hello">Hey ${name} 👋</p><p class="nudge-sub">Here's your check-in for ${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}.</p>`;

  if (needMock) {
    const msg = gap === Infinity
      ? `You haven't logged a mock yet. Take one to unlock your analysis & battle plan.`
      : `It's been <b>${gap} days</b> since your last mock. Time to test yourself — aim for one every few days.`;
    html += `<div class="nudge-card alert"><h4>🚨 Mock reminder</h4><p>${msg}</p>
      <div class="nudge-actions"><button class="btn-primary" id="nudge-mock">Log a mock</button></div></div>`;
  }

  if (pending.length) {
    html += `<div class="nudge-card tasks"><h4>✅ Today's mission (${tasks.length - pending.length}/${tasks.length})</h4>
      <p>${pending.length} task${pending.length > 1 ? 's' : ''} still to go:</p><div class="nudge-mini-list" id="nudge-tasks"></div>
      <div class="nudge-actions"><button class="btn-ghost" id="nudge-planner">Open planner</button></div></div>`;
  } else if (needMock) {
    html += `<div class="nudge-card tasks"><h4>✅ Today's mission</h4><p>All daily tasks done — nice. 🎉</p></div>`;
  }

  const content = el('nudge-content'); content.innerHTML = html;
  // interactive mini checklist
  if (pending.length) {
    const wrap = el('nudge-tasks');
    pending.forEach(t => {
      const row = document.createElement('div');
      row.className = 'check-item';
      row.innerHTML = `<span class="check-box"></span><span class="ci-text"></span>`;
      row.querySelector('.ci-text').textContent = t;
      row.onclick = () => { toggleDailyTask(t); row.classList.add('done'); row.querySelector('.check-box').textContent = '✓'; row.style.pointerEvents = 'none'; };
      wrap.appendChild(row);
    });
  }
  const mockBtn = el('nudge-mock'); if (mockBtn) mockBtn.onclick = () => { closeNudge(); gotoView('mocks'); };
  const planBtn = el('nudge-planner'); if (planBtn) planBtn.onclick = () => { closeNudge(); gotoView('planner'); };

  el('nudge-overlay').classList.add('show');
  DB.save('nudgeDate', today);
}
function closeNudge() { el('nudge-overlay').classList.remove('show'); }
function gotoView(view) {
  $$('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === view));
  $$('.view').forEach(v => v.classList.remove('active'));
  el('view-' + view).classList.add('active');
  renderAll();
}

/* ============================================================
   FORM HANDLERS
   ============================================================ */
el('daily-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const date = el('d-date').value;
  const entry = {
    id: uid(), date,
    varc: num(el('d-varc').value), dilr: num(el('d-dilr').value), qa: num(el('d-qa').value),
    topics: el('d-topics').value.trim(), notes: el('d-notes').value.trim(), mood: +el('d-mood').value,
  };
  // merge if same date exists
  const existing = state.daily.findIndex(d => d.date === date);
  if (existing >= 0) state.daily[existing] = { ...state.daily[existing], ...entry, id: state.daily[existing].id };
  else state.daily.push(entry);
  persist(); e.target.reset(); el('d-date').value = todayISO();
  renderAll(); toast('Day logged 🔥 streak: ' + streak());
});

el('mock-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const sec = (p) => ({
    score: num(el(`m-${p}-score`).value),
    attempt: num(el(`m-${p}-att`).value),
    correct: num(el(`m-${p}-cor`).value),
    pct: el(`m-${p}-pct`).value === '' ? null : num(el(`m-${p}-pct`).value),
  });
  const mock = {
    id: uid(),
    name: el('m-name').value.trim(),
    date: el('m-date').value,
    overall: el('m-overall').value === '' ? null : num(el('m-overall').value),
    varc: sec('varc'), dilr: sec('dilr'), qa: sec('qa'),
    notes: el('m-notes').value.trim(),
  };
  state.mocks.push(mock); persist(); e.target.reset(); el('m-date').value = todayISO();
  renderAll();
  // jump to analysis
  $$('.nav-btn').forEach(b => b.classList.remove('active'));
  $$('.view').forEach(v => v.classList.remove('active'));
  $('[data-view="analysis"]').classList.add('active');
  el('view-analysis').classList.add('active');
  renderAnalysis();
  el('view-analysis').scrollIntoView({ behavior: 'smooth' });
  toast('Mock logged — battle plan generated ⚡');
});

el('goal-form').addEventListener('submit', (e) => {
  e.preventDefault();
  state.settings = {
    name: el('g-name').value.trim(),
    examDate: el('g-date').value || DEFAULT_EXAM,
    target: el('g-target').value === '' ? null : num(el('g-target').value),
    dailyGoal: num(el('g-daily').value) || 4,
    dream: el('g-dream').value.trim(),
  };
  persist(); renderAll(); toast('Mission locked in 🎯');
});

/* ---------------- data vault ---------------- */
el('export-btn').onclick = () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'cat-ascend-backup.json'; a.click();
  toast('Data exported');
};
el('import-file').onchange = (e) => {
  const file = e.target.files[0]; if (!file) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result);
      if (d.settings) state.settings = d.settings;
      if (d.daily) state.daily = d.daily;
      if (d.mocks) state.mocks = d.mocks;
      persist(); renderAll(); toast('Data imported ✓');
    } catch { toast('Invalid file'); }
  };
  r.readAsText(file);
};
el('reset-btn').onclick = () => {
  if (!confirm('Erase ALL local data (daily logs, mocks, goals)? This cannot be undone.')) return;
  localStorage.removeItem('cat_settings'); localStorage.removeItem('cat_daily'); localStorage.removeItem('cat_mocks');
  ['cat_dailyTasks', 'cat_dailyDone', 'cat_planner', 'cat_planDone'].forEach(k => localStorage.removeItem(k));
  state = { settings: { name: DEFAULT_NAME, examDate: DEFAULT_EXAM, target: 99, dailyGoal: 4, dream: '' }, daily: [], mocks: [], dailyTasks: DEFAULT_TASKS.slice(), dailyDone: {}, planner: {}, planDone: {} };
  persist(); renderAll(); toast('All data reset');
};

/* ============================================================
   PARTICLE BACKDROP
   ============================================================ */
(function backdrop() {
  const c = el('bg-canvas'), ctx = c.getContext('2d');
  let W, H, parts;
  function resize() { W = c.width = innerWidth; H = c.height = innerHeight; init(); }
  function init() {
    parts = Array.from({ length: Math.min(70, Math.floor(W / 22)) }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35,
      r: Math.random() * 1.8 + .5,
    }));
  }
  function tick() {
    ctx.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fillStyle = 'rgba(34,227,255,.6)'; ctx.fill();
    }
    for (let i = 0; i < parts.length; i++) for (let j = i + 1; j < parts.length; j++) {
      const a = parts[i], b = parts[j], dx = a.x - b.x, dy = a.y - b.y, dist = Math.hypot(dx, dy);
      if (dist < 120) {
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = `rgba(120,140,255,${(1 - dist / 120) * .18})`; ctx.lineWidth = 1; ctx.stroke();
      }
    }
    requestAnimationFrame(tick);
  }
  addEventListener('resize', resize); resize(); tick();
})();

/* ============================================================
   SUPABASE CLOUD SYNC  (shared row → two-way sync across devices)
   Dormant until config.js provides SUPABASE_URL + SUPABASE_ANON_KEY.
   ============================================================ */
let _sb = null, _pushT = null;
// Production (the live GitHub Pages site) uses the real "shared" row.
// Local dev / testing (localhost or ?dev) uses a separate "dev" row, so development
// and feature testing can NEVER overwrite Ishita's real data.
const IS_DEV = ['localhost', '127.0.0.1'].includes(location.hostname) || location.search.includes('dev');
const ROW_ID = IS_DEV ? 'dev' : 'shared';
const CLIENT_ID = Math.random().toString(36).slice(2); // unique per page load — used to ignore our own echoes
const cloudConfigured = () => window.SUPABASE_URL && window.SUPABASE_ANON_KEY && window.supabase;
const snapshot = () => ({ settings: state.settings, daily: state.daily, mocks: state.mocks, dailyTasks: state.dailyTasks, dailyDone: state.dailyDone, planner: state.planner, planDone: state.planDone });
const localBlob = () => JSON.stringify(snapshot());

function applyRemote(remote) {
  if (!remote) return;
  if (remote._rev && remote._rev.split(':')[0] === CLIENT_ID) return; // our own write echoed back — ignore
  const r = {
    settings: remote.settings || state.settings,
    daily: remote.daily || [],
    mocks: remote.mocks || [],
    dailyTasks: remote.dailyTasks || DEFAULT_TASKS.slice(),
    dailyDone: remote.dailyDone || {},
    planner: remote.planner || {},
    planDone: remote.planDone || {},
  };
  if (JSON.stringify(r) === localBlob()) return; // genuinely no change
  Object.assign(state, r);
  persistLocal();
  renderAll();
  toast('☁️ Updated from another device');
}

function persistLocal() {
  DB.save('settings', state.settings); DB.save('daily', state.daily); DB.save('mocks', state.mocks);
  DB.save('dailyTasks', state.dailyTasks); DB.save('dailyDone', state.dailyDone); DB.save('planner', state.planner);
  DB.save('planDone', state.planDone);
}

let _dirty = false;
async function rawPush() {
  if (!_sb) return;
  const payload = { ...snapshot(), _rev: CLIENT_ID + ':' + Date.now() };
  try { await _sb.from('tracker').upsert({ id: ROW_ID, data: payload, updated_at: new Date().toISOString() }); _dirty = false; }
  catch (e) { console.warn('cloud push failed', e); }
}
function debouncedPush() { _dirty = true; clearTimeout(_pushT); _pushT = setTimeout(rawPush, 500); }

// Flush any pending change synchronously when the tab is hidden/closed, so a
// quickly-added task can never be lost to the save delay. Uses fetch keepalive
// (allows the required auth headers, unlike sendBeacon).
function flushPush() {
  if (!_sb || !_dirty) return;
  _dirty = false;
  const payload = { ...snapshot(), _rev: CLIENT_ID + ':' + Date.now() };
  try {
    fetch(`${window.SUPABASE_URL}/rest/v1/tracker`, {
      method: 'POST', keepalive: true,
      headers: { apikey: window.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + window.SUPABASE_ANON_KEY, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates' },
      body: JSON.stringify({ id: ROW_ID, data: payload }),
    });
  } catch (e) { /* best effort */ }
}
window.addEventListener('pagehide', flushPush);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushPush(); });

async function cloudInit() {
  const dot = el('sync-dot'), lbl = el('sync-text');
  if (!cloudConfigured()) { if (lbl) lbl.textContent = 'Local only'; return; }
  try {
    _sb = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
    const { data, error } = await _sb.from('tracker').select('data').eq('id', ROW_ID).maybeSingle();
    if (error) throw error;
    if (data && data.data) applyRemote(data.data);  // remote wins on load
    else await rawPush();                             // first run: seed cloud from local
    cloudPush = debouncedPush;
    _sb.channel('tracker-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tracker' },
        (p) => { if (p.new && p.new.data) applyRemote(p.new.data); })
      .subscribe();
    if (dot) dot.classList.add('on'); if (lbl) lbl.textContent = IS_DEV ? 'Synced ☁️ (dev)' : 'Synced ☁️';
  } catch (e) {
    console.warn('cloud sync unavailable', e);
    if (lbl) lbl.textContent = 'Sync error (local only)';
  }
}

/* ============================================================
   BOOT
   ============================================================ */
el('d-date').value = todayISO();
el('m-date').value = todayISO();
renderAll();

// planner controls
el('dailytask-form').addEventListener('submit', (e) => {
  e.preventDefault(); const inp = el('dailytask-input'); const v = inp.value.trim();
  if (v) { addDailyTask(v); inp.value = ''; }
});
el('wk-prev').addEventListener('click', () => { _weekOffset--; renderPlanner(); });
el('wk-next').addEventListener('click', () => { _weekOffset++; renderPlanner(); });
el('wk-today').addEventListener('click', () => { _weekOffset = 0; renderPlanner(); });

// login nudge controls
el('nudge-close').addEventListener('click', closeNudge);
el('nudge-overlay').addEventListener('click', (e) => { if (e.target === el('nudge-overlay')) closeNudge(); });

// sync, then greet with the daily nudge once cloud data has loaded
cloudInit().finally(() => setTimeout(maybeNudge, 1500));

// motivation: show one now, rotate every 9s, manual refresh button
nextQuote();
setInterval(nextQuote, 9000);
el('motiv-next').addEventListener('click', nextQuote);

setTimeout(() => el('boot').classList.add('gone'), 1400);
