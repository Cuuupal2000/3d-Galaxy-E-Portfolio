import { PROJECTS, SKILLS_CONSTELLATION } from './data.js';

const KNOWLEDGE = [
  {
    id: 'greeting',
    keywords: ['hi', 'hello', 'hey', 'kumusta', 'good morning', 'good afternoon', 'good evening', 'yo', 'sup'],
    reply: () => ({
      text: "Hi! I'm Jhemuel's portfolio assistant. Ask me about his 5 projects, frontend & backend skills, education, certifications, or OJT availability.",
      actions: [
        { label: 'View Projects', cmd: 'projects' },
        { label: 'Skills & Stack', cmd: 'skills' },
        { label: 'OJT & Contact', cmd: 'contact' }
      ]
    })
  },
  {
    id: 'who',
    keywords: ['who are you', 'who made you', 'who is jhemuel', 'about jhemuel', 'introduce', 'yourself', 'about him', 'creator', 'bio'],
    reply: () => ({
      text: "Jhemuel Lloyd Dulla is a fourth-year BS Information Technology student at Foundation University Dumaguete. He focuses on frontend web interfaces and dashboards, with supporting backend experience in PHP, CodeIgniter 4, Java, Spring Boot, MySQL, and REST APIs, plus hands-on IT support. He is ready immediately for a 600-hour OJT placement in Frontend, Web Development, or IT Support.",
      actions: [
        { label: 'Go to About Me', nav: 'about' },
        { label: 'Open Resume PDF', href: 'resume/resume.pdf' }
      ]
    })
  },
  {
    id: 'synapse',
    keywords: ['synapse', 'capstone', 'clinic', 'guidance', 'codeigniter', 'rbac', 'audit', 'dev core'],
    reply: () => {
      const p = PROJECTS.find((x) => x.id === 'synapse');
      return {
        text: `SYNAPSE (Planet 01 · Capstone): ${p.summary} Tech: ${p.technologies.join(', ')}.`,
        actions: [{ label: 'Inspect SYNAPSE & Video →', planet: 'synapse' }]
      };
    }
  },
  {
    id: 'jarvis',
    keywords: ['jarvis', 'j.a.r.v.i.s', 'neural', 'ai assistant', 'gemini', 'spring boot', 'voice'],
    reply: () => {
      const p = PROJECTS.find((x) => x.id === 'jarvis-assistant');
      return {
        text: `J.A.R.V.I.S. Neural Command (Planet 04): ${p.summary} Includes 7 Gemini Function Calling tools and a narrated demo video.`,
        actions: [{ label: 'Inspect J.A.R.V.I.S. & Demo →', planet: 'jarvis-assistant' }]
      };
    }
  },
  {
    id: 'pulsewatch',
    keywords: ['pulsewatch', 'pulse', 'uptime', 'monitor', 'status page', 'webhook', 'observability', 'latency'],
    reply: () => {
      const p = PROJECTS.find((x) => x.id === 'pulsewatch');
      return {
        text: `PulseWatch (Planet 05): ${p.summary} Features 30s scheduled health checks, automatic incident detection, and HMAC-SHA256 signed webhooks.`,
        actions: [{ label: 'Inspect PulseWatch & Demo →', planet: 'pulsewatch' }]
      };
    }
  },
  {
    id: 'flower',
    keywords: ['flower', 'shop', 'ecommerce', 'e-commerce', 'firebase', 'gcash', 'rider', 'seller', 'buyer'],
    reply: () => {
      const p = PROJECTS.find((x) => x.id === 'my-flower-shop');
      return {
        text: `My Flower Shop (Planet 03): ${p.summary} Tech: ${p.technologies.join(', ')}.`,
        actions: [{ label: 'Inspect My Flower Shop →', planet: 'my-flower-shop' }]
      };
    }
  },
  {
    id: 'sales',
    keywords: ['sales', 'inventory', 'northwind', 'pdo', 'orders', 'products', 'reports'],
    reply: () => {
      const p = PROJECTS.find((x) => x.id === 'sales-inventory');
      return {
        text: `Sales & Inventory System (Planet 02): ${p.summary} Tech: ${p.technologies.join(', ')}.`,
        actions: [{ label: 'Inspect Sales & Inventory →', planet: 'sales-inventory' }]
      };
    }
  },
  {
    id: 'projects',
    keywords: ['project', 'projects', 'planet', 'planets', 'portfolio', 'work', 'built', 'apps', 'systems', 'demo'],
    reply: () => ({
      text: 'Jhemuel has 5 featured systems orbiting his 3D galaxy: 01 SYNAPSE (Capstone), 02 Sales & Inventory System, 03 My Flower Shop, 04 J.A.R.V.I.S. Neural Command, and 05 PulseWatch. Pick any planet below to inspect it:',
      actions: [
        { label: '01 SYNAPSE', planet: 'synapse' },
        { label: '04 J.A.R.V.I.S.', planet: 'jarvis-assistant' },
        { label: '05 PulseWatch', planet: 'pulsewatch' },
        { label: 'Launch 3D Galaxy', galaxy: true }
      ]
    })
  },
  {
    id: 'skills',
    keywords: ['skill', 'skills', 'tech', 'stack', 'language', 'languages', 'framework', 'frontend', 'backend', 'java', 'php', 'sql', 'mysql', 'react', 'javascript', 'git', 'networking', 'hardware'],
    reply: () => ({
      text: 'Frontend & UI: HTML, CSS, JavaScript, React 19, Vite, SVG Charts. Backend & Data: PHP, CodeIgniter 4, Java 21, Spring Boot 3, MySQL, SQL, PDO, REST APIs, Firebase. Tools & IT: Git/GitHub, PC hardware repair, Windows troubleshooting, and Basic networking.',
      actions: [{ label: 'View Skills Constellation', nav: 'skills' }]
    })
  },
  {
    id: 'education',
    keywords: ['education', 'school', 'college', 'university', 'foundation', 'systems plus', 'maria clara', 'eulogio', 'degree', 'bsit', 'study', 'student', 'year'],
    reply: () => ({
      text: 'Educational Journey: College (Current, 4th Year BSIT) at Foundation University Dumaguete · Senior High at Systems Plus College · High School at Maria Clara High School · Elementary at Eulogio Rodriguez Elementary School.',
      actions: [{ label: 'View Education Rocket', nav: 'about' }]
    })
  },
  {
    id: 'certs',
    keywords: ['cert', 'certification', 'certifications', 'philnits', 'cisco', 'hackerrank', 'cyber', 'badge', 'achievement'],
    reply: () => ({
      text: 'Jhemuel holds 4 certifications: Cyber Threat Management (Cisco, Mar 2025), PhilNITS Level 1 (Passed Oct 2026), Java (Basic) (HackerRank), and SQL (Basic) (HackerRank).',
      actions: [
        { label: 'View Certifications', nav: 'certs' },
        { label: 'PhilNITS Passers List ↗', href: 'https://philnits.org/passers-ip/' }
      ]
    })
  },
  {
    id: 'resume',
    keywords: ['resume', 'cv', 'pdf', 'download'],
    reply: () => ({
      text: 'You can open or download Jhemuel’s updated 1-page Resume PDF directly here — it includes all 5 projects, education, skills, and certifications.',
      actions: [{ label: 'Open Resume PDF ↗', href: 'resume/resume.pdf' }]
    })
  },
  {
    id: 'contact',
    keywords: ['contact', 'email', 'phone', 'number', 'call', 'facebook', 'hire', 'ojt', 'intern', 'internship', 'location', 'dumaguete', 'reach', 'available', 'hours', '600', 'it support', 'support', 'immediately'],
    reply: () => ({
      text: 'Jhemuel is ready immediately for a 600-hour OJT placement in Frontend Development, Web Development, or IT Support (On-site in Dumaguete, Hybrid, or Remote). Email: jhemuellloyddulla012@gmail.com · Phone: 0967 072 7280.',
      actions: [
        { label: 'Copy Email', copy: 'jhemuellloyddulla012@gmail.com' },
        { label: 'Copy Phone', copy: '0967 072 7280' },
        { label: 'Go to Contact', nav: 'contact' }
      ]
    })
  },
  {
    id: 'galaxy',
    keywords: ['galaxy', '3d', 'universe', 'explore', 'space', 'sun'],
    reply: () => ({
      text: 'Ready to explore the interactive 3D galaxy? You can drag to orbit, scroll to zoom, and click any of the 5 planets or the central Sun.',
      actions: [{ label: 'Launch 3D Galaxy →', galaxy: true }]
    })
  },
  {
    id: 'thanks',
    keywords: ['thank', 'thanks', 'salamat', 'awesome', 'cool', 'nice', 'great'],
    reply: () => ({
      text: 'You’re welcome! Let me know if you want to inspect any project, copy Jhemuel’s email, or open his resume.',
      actions: [{ label: 'Open Resume PDF ↗', href: 'resume/resume.pdf' }]
    })
  }
];

function matchIntent(query) {
  const clean = query.toLowerCase().replace(/[^a-z0-9.\s-]/g, ' ').trim();
  if (!clean) return null;

  let best = null;
  let bestScore = 0;

  for (const item of KNOWLEDGE) {
    let score = 0;
    for (const kw of item.keywords) {
      if (clean === kw) {
        score += 10;
      } else if (clean.includes(kw)) {
        score += kw.length > 4 ? 5 : 3;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  }

  // Fallback check against individual skill names
  if (!best) {
    const matchedSkill = SKILLS_CONSTELLATION.find((s) => clean.includes(s.name.toLowerCase()));
    if (matchedSkill) {
      return {
        text: `${matchedSkill.name} (${matchedSkill.group}): ${matchedSkill.tip}`,
        actions: [{ label: 'View Skills Constellation', nav: 'skills' }]
      };
    }
  }

  if (best) return best.reply();

  return {
    text: "I can help with Jhemuel's 5 projects (SYNAPSE, J.A.R.V.I.S., PulseWatch, My Flower Shop, Sales & Inventory), his skills, education, certifications, resume, or OJT contact info. Try picking a topic below:",
    actions: [
      { label: 'Projects', cmd: 'projects' },
      { label: 'Skills', cmd: 'skills' },
      { label: 'Education', cmd: 'education' },
      { label: 'OJT & Contact', cmd: 'contact' }
    ]
  };
}

export function initPortfolioChatbot(callbacks = {}) {
  const launcher = document.getElementById('chat-launcher');
  const drawer = document.getElementById('chat-drawer');
  const closeBtn = document.getElementById('chat-close');
  const messagesEl = document.getElementById('chat-messages');
  const form = document.getElementById('chat-form');
  const input = document.getElementById('chat-input');
  const quickBtns = document.querySelectorAll('.chat-quick');

  if (!launcher || !drawer || !messagesEl) return null;

  let isOpen = false;
  let isBusy = false;
  let previousInteractionId = null;

  function suggestActions(userText, replyText) {
    const combined = `${userText} ${replyText}`.toLowerCase();
    const actions = [];
    if (combined.includes('synapse') || combined.includes('capstone')) {
      actions.push({ label: 'Inspect SYNAPSE →', planet: 'synapse' });
    }
    if (combined.includes('jarvis') || combined.includes('j.a.r.v.i.s')) {
      actions.push({ label: 'Inspect J.A.R.V.I.S. →', planet: 'jarvis-assistant' });
    }
    if (combined.includes('pulsewatch') || combined.includes('uptime')) {
      actions.push({ label: 'Inspect PulseWatch →', planet: 'pulsewatch' });
    }
    if (combined.includes('flower') || combined.includes('blossom')) {
      actions.push({ label: 'Inspect My Flower Shop →', planet: 'my-flower-shop' });
    }
    if (combined.includes('northwind') || combined.includes('inventory')) {
      actions.push({ label: 'Inspect Sales & Inventory →', planet: 'sales-inventory' });
    }
    if (combined.includes('resume') || combined.includes('cv') || combined.includes('pdf')) {
      actions.push({ label: 'Open Resume PDF ↗', href: 'resume/resume.pdf' });
    }
    if (combined.includes('ojt') || combined.includes('email') || combined.includes('contact') || combined.includes('hire') || combined.includes('600')) {
      actions.push({ label: 'Copy Email', copy: 'jhemuellloyddulla012@gmail.com' });
      actions.push({ label: 'Go to Contact', nav: 'contact' });
    }
    return actions.slice(0, 3);
  }

  async function askGeminiApi(text) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    try {
      const resp = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          previousInteractionId
        }),
        signal: controller.signal
      });
      if (!resp.ok) return null;
      const data = await resp.json();
      if (!data?.text) return null;
      if (data.interactionId) previousInteractionId = data.interactionId;
      return data.text;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  function setOpen(next) {
    isOpen = next;
    drawer.classList.toggle('open', isOpen);
    drawer.setAttribute('aria-hidden', String(!isOpen));
    launcher.setAttribute('aria-expanded', String(isOpen));
    if (isOpen) {
      setTimeout(() => input?.focus(), 120);
    }
  }

  function appendMessage(role, text, actions = []) {
    const wrap = document.createElement('div');
    wrap.className = `cb-msg cb-${role}`;

    const p = document.createElement('p');
    p.textContent = text;
    wrap.appendChild(p);

    if (actions.length) {
      const actRow = document.createElement('div');
      actRow.className = 'cb-actions';
      actions.forEach((act) => {
        if (act.href) {
          const a = document.createElement('a');
          a.className = 'cb-act-btn';
          a.href = act.href;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.textContent = act.label;
          actRow.appendChild(a);
        } else {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'cb-act-btn';
          btn.textContent = act.label;
          btn.addEventListener('click', () => {
            if (act.cmd) {
              handleQuery(act.cmd);
            } else if (act.planet) {
              setOpen(false);
              callbacks.onSelectPlanet?.(act.planet);
            } else if (act.galaxy) {
              setOpen(false);
              callbacks.onLaunchGalaxy?.();
            } else if (act.nav) {
              setOpen(false);
              callbacks.onNavigate?.(act.nav);
            } else if (act.copy) {
              callbacks.onCopy?.(act.copy);
            }
          });
          actRow.appendChild(btn);
        }
      });
      wrap.appendChild(actRow);
    }

    messagesEl.appendChild(wrap);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  async function handleQuery(rawText) {
    const text = rawText.trim();
    if (!text || isBusy) return;
    isBusy = true;
    appendMessage('user', text);

    const typingEl = document.createElement('div');
    typingEl.className = 'cb-msg cb-bot cb-typing';
    typingEl.innerHTML = '<span></span><span></span><span></span>';
    messagesEl.appendChild(typingEl);
    messagesEl.scrollTop = messagesEl.scrollHeight;

    const aiReply = await askGeminiApi(text);
    typingEl.remove();

    if (aiReply) {
      appendMessage('bot', aiReply, suggestActions(text, aiReply));
    } else {
      const res = matchIntent(text);
      if (res) appendMessage('bot', res.text, res.actions || []);
    }
    isBusy = false;
  }

  launcher.addEventListener('click', () => setOpen(!isOpen));
  closeBtn?.addEventListener('click', () => setOpen(false));

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!input) return;
    const val = input.value;
    input.value = '';
    handleQuery(val);
  });

  quickBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const q = btn.dataset.q;
      if (q) handleQuery(q);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) setOpen(false);
  });

  return { open: () => setOpen(true), close: () => setOpen(false) };
}
