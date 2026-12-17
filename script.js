// Shared by all pages. No external requests, no tracking.
const root = document.documentElement;
root.classList.remove('no-js');
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Theme toggle (remembered on this device when storage is available)
const store = {
  get: () => { try { return localStorage.getItem('theme'); } catch { return null; } },
  set: v => { try { localStorage.setItem('theme', v); } catch { /* storage blocked */ } }
};
const themeButton = document.createElement('button');
themeButton.id = 'theme';
const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches);
const paint = () => {
  themeButton.textContent = isDark() ? '☀' : '☾';
  themeButton.setAttribute('aria-label', isDark() ? 'Switch to light mode' : 'Switch to dark mode');
};
if (store.get()) root.dataset.theme = store.get();
themeButton.addEventListener('click', () => {
  root.dataset.theme = isDark() ? 'light' : 'dark';
  store.set(root.dataset.theme);
  paint();
});
document.querySelector('.top').insertBefore(themeButton, document.getElementById('menu'));
paint();

// Mobile menu
const menu = document.getElementById('menu');
const nav = document.getElementById('nav');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', e => { if (e.target.tagName === 'A') setMenu(false); });

// Counting numbers: the real value stays in the page until a frame actually runs
function count(el) {
  const to = Number(el.dataset.count), pre = el.dataset.prefix || '', post = el.dataset.suffix || '';
  const final = pre + to + post;
  let start;
  const step = now => {
    start = start ?? now;
    const t = Math.min((now - start) / 1200, 1);
    el.textContent = t < 1 ? pre + Math.round(to * (1 - Math.pow(1 - t, 3))) + post : final;
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
if (!calm) document.querySelectorAll('[data-count]').forEach(count);

// Scroll reveal
if ('IntersectionObserver' in window && !calm) {
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
} else {
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('seen'));
}

// Hire-to-retire journey
const steps = document.querySelectorAll('.steps button[data-step]');
const showStep = id => {
  steps.forEach(b => b.setAttribute('aria-pressed', b.dataset.step === id));
  document.querySelectorAll('.panel').forEach(p => { p.hidden = p.id !== id; });
};
if (steps.length) {
  steps.forEach(b => b.addEventListener('click', () => showStep(b.dataset.step)));
  showStep('s1');
}

// Reimbursement before / after
const toggles = document.querySelectorAll('.toggle button');
toggles.forEach(btn => btn.addEventListener('click', () => {
  toggles.forEach(b => b.setAttribute('aria-pressed', b === btn));
  const view = btn.dataset.state;
  document.querySelector('.ba').dataset.view = view;
  document.querySelectorAll('.ba b').forEach(v => { v.textContent = v.dataset[view]; });
}));

// Skills explorer: every "where" line comes from the resume
const HEX = 'Hexaview (Jun–Sep 2026)', AG = 'AGITSS (Feb–May 2026)', ZEE = 'Liberium, Zee Group (Oct 2023 – Feb 2026)', AAI = 'Aaideology (Jun 2022 – Jul 2023)';
const SKILLS = {
  'Onboarding': [[HEX, 'Onboarding, documentation and compliance tracking.'], [AG, 'Post-offer onboarding coordination and document collection.'], [ZEE, 'Offer rollout, joining formalities and pre-onboarding checks.']],
  'BGV tracking': [[AG, 'Background-verification tracking in Keka.']],
  'Exits and F&F inputs': [[ZEE, '40+ exits: clearance, exit interviews, F&F inputs, letters and HRMS updates.']],
  'Employee records': [[HEX, 'Employee and recruitment records in Zoho People.'], [ZEE, 'Standardised data entry to keep HR data clean.']],
  'Advanced Excel': [[AG, 'Macros and pivot tables to automate weekly and monthly reports.'], [ZEE, '4+ recurring MIS reports automated with macros and Power Query.']],
  'MIS dashboards': [[AG, '10+ KPIs tracked for leadership.'], [ZEE, 'Time-to-hire, conversion rate and offer-to-joining dashboards.'], [AAI, 'Weekly and monthly MIS reports.']],
  'Power BI': [['Project', 'HR analytics reports on headcount, hiring and onboarding data.']],
  'Zoho People': [[HEX, 'Employee and recruitment records.']],
  'Keka': [[AG, 'Post-offer HR operations.']],
  'Spine HR': [[ZEE, 'Tracking joining formalities and pre-onboarding checks.']],
  'AI tools': [[HEX, 'Recruitment MIS reports and screening summaries.'], [AG, 'Report automation.'], [ZEE, 'AI-assisted templates; recognised for driving AI adoption.']],
  'Vendor management': [[AG, '10+ empanelled vendors with SLA compliance.']],
  'Policy formulation': [[ZEE, 'Formulated the reimbursement policy, with Zonal Head and Cluster Head approval.']],
  'Reimbursement policy': [[ZEE, 'About 500 claims a month; policy and checklist cut errors by 80%.']],
  'Recruitment': [[HEX, 'IT recruitment.'], [ZEE, 'Hiring support for 50+ roles.'], [AAI, 'Data-driven sourcing and campus hiring.']]
};
const pick = document.getElementById('pick');
if (pick) {
  const where = document.getElementById('where');
  const open = name => {
    pick.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.textContent === name));
    where.innerHTML = `<h3>${name}</h3>` + SKILLS[name].map(([place, what]) => `<div class="use"><b>${place}</b><p>${what}</p></div>`).join('');
  };
  Object.keys(SKILLS).forEach(name => {
    const b = document.createElement('button');
    b.textContent = name;
    b.addEventListener('click', () => open(name));
    pick.appendChild(b);
  });
  open('Onboarding');
}

// Policy formulation stages: each policy card switches on its own
document.querySelectorAll('.pol-steps').forEach(group => {
  const card = group.closest('article');
  const buttons = group.querySelectorAll('button');
  const show = id => {
    buttons.forEach(b => b.setAttribute('aria-pressed', b.dataset.pol === id));
    card.querySelectorAll('.pol-view').forEach(v => { v.hidden = v.id !== id; });
  };
  buttons.forEach(b => b.addEventListener('click', () => show(b.dataset.pol)));
  show(buttons[0].dataset.pol);
});
