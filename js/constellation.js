import { SKILLS_CONSTELLATION } from './data.js';

const GROUP_COLORS = {
  'Backend Core': '#7eb6e6',
  'Web & APIs': '#d9a441',
  'Systems & IT': '#c8553d'
};

export function initConstellation() {
  const svg = document.getElementById('constellation-svg');
  const nodesWrap = document.getElementById('constellation-nodes');
  const tipTitle = document.getElementById('tip-title');
  const tipDesc = document.getElementById('tip-desc');
  const tipBubble = document.getElementById('constellation-tooltip');
  const astroAvatar = document.getElementById('astro-avatar');
  const filterBtns = document.querySelectorAll('.const-filter');

  if (!svg || !nodesWrap) return;

  const skillMap = new Map(SKILLS_CONSTELLATION.map((s) => [s.id, s]));
  const drawnPairs = new Set();
  const lineElements = [];
  const nodeElements = new Map();
  let activeFilter = 'all';

  // Draw SVG constellation lines + animated signal pulse lines
  SKILLS_CONSTELLATION.forEach((skill) => {
    skill.links.forEach((targetId) => {
      const pairKey = [skill.id, targetId].sort().join('--');
      if (drawnPairs.has(pairKey)) return;
      drawnPairs.add(pairKey);

      const target = skillMap.get(targetId);
      if (!target) return;

      const x1 = String(skill.x * 1000);
      const y1 = String(skill.y * 520);
      const x2 = String(target.x * 1000);
      const y2 = String(target.y * 520);

      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', x1);
      line.setAttribute('y1', y1);
      line.setAttribute('x2', x2);
      line.setAttribute('y2', y2);
      line.classList.add('constellation-line');
      svg.appendChild(line);

      const pulse = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      pulse.setAttribute('x1', x1);
      pulse.setAttribute('y1', y1);
      pulse.setAttribute('x2', x2);
      pulse.setAttribute('y2', y2);
      pulse.classList.add('constellation-pulse');
      pulse.style.animationDelay = `${(lineElements.length * 0.45) % 4}s`;
      svg.appendChild(pulse);

      lineElements.push({
        line,
        pulse,
        a: skill.id,
        b: targetId,
        groupA: skill.group,
        groupB: target.group
      });
    });
  });

  function applyFilter(group) {
    activeFilter = group;
    filterBtns.forEach((btn) => {
      const match = btn.dataset.group === group;
      btn.classList.toggle('active', match);
      btn.setAttribute('aria-pressed', String(match));
    });

    nodeElements.forEach((el, id) => {
      const skill = skillMap.get(id);
      const dim = group !== 'all' && skill.group !== group;
      el.classList.toggle('dimmed', dim);
    });

    lineElements.forEach(({ line, pulse, groupA, groupB }) => {
      const dim = group !== 'all' && groupA !== group && groupB !== group;
      line.classList.toggle('dimmed', dim);
      pulse.classList.toggle('dimmed', dim);
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => applyFilter(btn.dataset.group || 'all'));
  });

  function activateSkill(skill) {
    nodeElements.forEach((el, id) => {
      const connected = id === skill.id || skill.links.includes(id);
      el.classList.toggle('active', connected);
    });
    lineElements.forEach(({ line, pulse, a, b }) => {
      const active = a === skill.id || b === skill.id;
      line.classList.toggle('active', active);
      pulse.classList.toggle('active', active);
    });
    if (tipTitle && tipDesc) {
      tipTitle.textContent = `${skill.name} · ${skill.group}`;
      tipDesc.textContent = skill.tip;
    }
    if (tipBubble) {
      tipBubble.classList.remove('pop');
      void tipBubble.offsetWidth;
      tipBubble.classList.add('pop');
    }
    if (astroAvatar) {
      astroAvatar.classList.remove('speaking');
      void astroAvatar.offsetWidth;
      astroAvatar.classList.add('speaking');
    }
  }

  function clearActive() {
    nodeElements.forEach((el) => el.classList.remove('active'));
    lineElements.forEach(({ line, pulse }) => {
      line.classList.remove('active');
      pulse.classList.remove('active');
    });
  }

  // Create interactive star nodes
  SKILLS_CONSTELLATION.forEach((skill) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'star-node';
    btn.style.left = `${skill.x * 100}%`;
    btn.style.top = `${skill.y * 100}%`;
    btn.style.setProperty('--star-color', GROUP_COLORS[skill.group] || '#7eb6e6');
    btn.setAttribute('aria-label', `${skill.name}: ${skill.tip}`);

    btn.innerHTML = `<span class="star-core" style="transform:scale(${skill.size})"></span><span class="star-label">${skill.name}</span>`;

    btn.addEventListener('mouseenter', () => activateSkill(skill));
    btn.addEventListener('focus', () => activateSkill(skill));
    btn.addEventListener('click', () => activateSkill(skill));
    btn.addEventListener('mouseleave', clearActive);

    nodesWrap.appendChild(btn);
    nodeElements.set(skill.id, btn);
  });
}
