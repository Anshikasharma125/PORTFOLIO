// "Ask about Anshika": keyword matching in the browser. Nothing is stored or sent.
(() => {
  const MAIL = 'anshikakush1333@gmail.com';
  // Every answer repeats facts already on the site.
  const QA = [
    { q: 'Skills', chip: false, keys: /\b(payroll|attendance|leave|compliance|posh|epf|esi|gratuity|grievance|engagement)\b/,
      a: 'Her skills include payroll input coordination, attendance and leave management, statutory compliance (POSH, EPF, ESI, Gratuity), policy communication, query and grievance handling, and employee engagement support.' },
    { q: 'Policy formulation', keys: /\b(polic(y|ies)|formulat\w*)\b/,
      a: 'At Zee, she formulated the leave policy and the reimbursement policy with its checklist-based claims process, led it hands-on after approval from the Zonal Head and Cluster Head, and brought monthly reimbursement cost from Rs 30–35 lakh to about Rs 25 lakh.' },
    { q: 'Experience', keys: /\b(experience|years?|work(ed)? (at|history)|compan(y|ies)|roles?|background)\b/,
      a: 'Anshika has 4+ years of experience in HR: Hexaview Technologies (Jun–Sep 2026), AGITSS (Feb–May 2026), Liberium Global Resources for Zee Group (Oct 2023 – Feb 2026) and Aaideology (Jun 2022 – Jul 2023), preceded by a 3-month HR internship at Visudh Ajivam (2021).' },
    { q: 'HRMS tools', keys: /\b(hrms|hris|zoho|keka|spine|tools?|software|systems?|excel|power ?bi)\b/,
      a: 'Anshika works with Zoho People, Keka and Spine HR. For reporting, she uses Advanced Excel (macros, Power Query, XLOOKUP, pivot tables), Power BI and Google Sheets.' },
    { q: 'Onboarding and exits', keys: /\b(on ?boarding|joining|bgv|verification|exits?|off ?boarding|f ?& ?f|fnf|clearance|relieving)\b/,
      a: 'Her onboarding work covers joining formalities, pre-onboarding checks, document collection and background-verification tracking. On the Zee account, she handled 40+ exits: resignation acceptance, no-dues clearance, exit interviews, F&F inputs, letters and HRMS updates.' },
    { q: 'Reimbursement result', keys: /\b(reimburse\w*|claims?|results?|achievements?|cost|turnaround|errors?)\b/,
      a: 'At Zee, for a process handling about 500 claims a month, she introduced a policy and checklist-based approach. Monthly reimbursement cost fell from Rs 30–35 lakh to about Rs 25 lakh, errors by 80% and turnaround from 24 to 15 days.' },
    { q: 'AI skills', keys: /\b(ai|artificial|claude|chatgpt|gemini|copilot|prompt\w*|automat\w*|agents?)\b/,
      a: 'She automates reports with Excel macros, Power Query and AI tools, reducing preparation time by about 60%. She works with Claude, ChatGPT, Gemini and Copilot, and directs a team of AI agents that she set up on Claude.' },
    { q: 'Certifications', keys: /\b(certif\w*|courses?|diploma)\b/,
      a: 'Her certifications include Labour Laws and Statutory Compliances (Udemy), Microsoft Excel (Udemy), Power BI (Simplilearn), Generative AI (AWS), Claude Code in Action and Claude 101 (Anthropic), LinkedIn Recruiter (LinkedIn) and Certified Recruiter (Joboholic).' },
    { q: 'How to contact', keys: /\b(contact|e-?mail|mail|reach|linkedin|hire|connect|resume|cv)\b/,
      a: `You can write to Anshika at ${MAIL} or connect on LinkedIn. Her resume is available to download in the Contact section.` }
  ];
  const FALLBACK = `That detail isn't covered here. Please write to Anshika at ${MAIL}, and she will be happy to help.`;
  // Salary questions (English, Hinglish, Hindi) get one fixed reply; phone is never given.
  const PAY = /\b(sal+ar(y|ies)|sal+ery|ctc|c\.t\.c|pay|package|compensation|stipend|in ?hand|earn(s|ing|ings)?|lpa|ta?n[kh]+h?a|tankh?w?a+h?|vetan|pagaar|pagar|kamai|kama(te|ti|ta)|paise? kit+n\w*|kit+n\w* paise?)\b|\bexpect|how much.*(want|earn|paid|charge)|सैलरी|सेलरी|वेतन|तनख|पगार|सीटीसी|पैकेज|कमा/i;
  const PAY_REPLY = `Compensation is best discussed directly with Anshika. Please write to ${MAIL}, and she will be glad to take the conversation forward.`;
  const PHONE = /\b(phone|mobile|whats ?app|call)\b|\b(contact|her|their|your) number\b|\bnumber (do|de|dedo|batao|chahiye|kya)\b|फोन|फ़ोन|नंबर|मोबाइल/i;
  const PHONE_REPLY = `For privacy, the contact number isn't listed here. Drop Anshika a line at ${MAIL} and she will be happy to share it with you.`;
  // Other topics the site does not cover go straight to email.
  const OFF = /\b(notice|relocat\w*|address|age|married)\b/;
  const answer = text => {
    const t = text.toLowerCase();
    if (PAY.test(t)) return PAY_REPLY;
    if (PHONE.test(t)) return PHONE_REPLY;
    if (OFF.test(t)) return FALLBACK;
    const hit = QA.find(x => x.keys.test(t));
    if (hit) return hit.a;
    return /\bskills?\b/.test(t) ? QA[0].a : FALLBACK;
  };

  const box = document.createElement('div');
  box.className = 'bot';
  box.innerHTML = `
    <button type="button" class="bot-open" aria-expanded="false" aria-controls="bot-panel">Ask about Anshika</button>
    <section id="bot-panel" class="bot-panel" aria-label="Automated assistant" hidden>
      <header><div><b>Ask about Anshika</b><small>Automated assistant, not a person. Your questions are not saved or sent.</small></div>
        <button type="button" class="bot-close" aria-label="Close">×</button></header>
      <div class="bot-log" role="log" aria-live="polite"><p>Welcome. Choose a question below, or type your own.</p></div>
      <div class="bot-chips"></div>
      <form><input aria-label="Your question" placeholder="Type your question" maxlength="120" autocomplete="off"><button>Ask</button></form>
    </section>`;
  document.body.appendChild(box);
  const [openBtn, panel, log, chips, form] = ['.bot-open', '.bot-panel', '.bot-log', '.bot-chips', 'form'].map(s => box.querySelector(s));
  const say = (text, who) => {
    const p = document.createElement('p');
    // The email address in a reply is a tappable link.
    text.split(MAIL).forEach((part, n) => {
      if (n) p.appendChild(Object.assign(document.createElement('a'), { href: 'mailto:' + MAIL, textContent: MAIL }));
      p.appendChild(document.createTextNode(part));
    });
    if (who) p.className = who;
    log.appendChild(p);
    return p;
  };
  const ask = text => {
    const mine = say(text, 'me');
    say(answer(text));
    log.scrollTop = mine.offsetTop - log.offsetTop - 8;
  };
  QA.filter(x => x.chip !== false).forEach(x => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = x.q;
    b.addEventListener('click', () => ask(x.q));
    chips.appendChild(b);
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const input = form.querySelector('input');
    const text = input.value.trim();
    if (text) ask(text);
    input.value = '';
  });
  const show = on => {
    panel.hidden = !on;
    openBtn.hidden = on;
    openBtn.setAttribute('aria-expanded', on);
    (on ? box.querySelector('.bot-close') : openBtn).focus({ preventScroll: true });
  };
  // On small screens the button sits in the header, so it never covers page content.
  const small = window.matchMedia('(max-width: 600px)');
  const place = () => {
    if (small.matches) document.querySelector('.top').insertBefore(openBtn, document.getElementById('theme'));
    else box.prepend(openBtn);
    openBtn.textContent = small.matches ? 'Ask' : 'Ask about Anshika';
    openBtn.setAttribute('aria-label', 'Ask about Anshika');
  };
  small.addEventListener('change', place);
  place();
  openBtn.addEventListener('click', () => show(true));
  box.querySelector('.bot-close').addEventListener('click', () => show(false));
  panel.addEventListener('keydown', e => { if (e.key === 'Escape') show(false); });
})();
