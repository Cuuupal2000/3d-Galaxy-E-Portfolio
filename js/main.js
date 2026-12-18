import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROJECTS } from './data.js';
import { GalaxyUniverse } from './universe.js';
import { initConstellation } from './constellation.js';
import { initPortfolioChatbot } from './chatbot.js';

gsap.registerPlugin(ScrollTrigger);

(function () {
  const canvas = document.getElementById('universe-canvas');
  const labelContainer = document.getElementById('planet-labels');
  const loader = document.getElementById('loader');
  const loaderFill = document.getElementById('loader-fill');
  const galaxyHud = document.getElementById('galaxy-hud');
  const planetPanel = document.getElementById('planet-panel');
  const motionToggle = document.getElementById('motion-toggle');
  const menuToggle = document.getElementById('menu-toggle');
  const navLinks = document.getElementById('nav-links');
  const toast = document.getElementById('toast');

  const mediaReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let reducedMotion = mediaReduced;

  // Planet detail panel elements
  const panelDesignation = document.getElementById('panel-designation');
  const panelTitle = document.getElementById('panel-title');
  const panelRole = document.getElementById('panel-role');
  const panelDesc = document.getElementById('panel-desc');
  const panelHighlights = document.getElementById('panel-highlights');
  const panelTags = document.getElementById('panel-tags');
  const galleryImg = document.getElementById('gallery-img');
  const galleryVid = document.getElementById('gallery-vid');
  const panelGallery = document.getElementById('panel-gallery');
  const galleryCounter = document.getElementById('gallery-counter');
  const galleryThumbs = document.getElementById('gallery-thumbs');
  const galleryPrev = document.getElementById('gallery-prev');
  const galleryNext = document.getElementById('gallery-next');
  const panelClose = document.getElementById('panel-close');
  const panelReturn = document.getElementById('panel-return');

  let currentMedia = [];
  let mediaIndex = 0;
  let toastTimer = null;

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
  }

  function syncMotionUI() {
    document.body.classList.toggle('reduced-motion', reducedMotion);
    if (motionToggle) {
      motionToggle.setAttribute('aria-pressed', String(reducedMotion));
    }
  }
  syncMotionUI();

  // Initialize Three.js Galaxy Universe
  const universe = new GalaxyUniverse(canvas, {
    labelContainer,
    reducedMotion,
    onProgress: (pct) => {
      if (loaderFill) loaderFill.style.width = `${pct}%`;
    },
    onReady: () => {
      if (loaderFill) loaderFill.style.width = '100%';
      setTimeout(() => loader?.classList.add('done'), 260);
    },
    onPlanetSelect: (projectId) => {
      enterGalaxyMode(false);
      openPlanetPanel(projectId);
    },
    onSunSelect: () => {
      navLockUntil = Date.now() + 950;
      exitGalaxyMode('about');
      document.getElementById('about')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      universe.focusSection('about');
    }
  });

  let navLockUntil = 0;

  function setDockActive(target) {
    document.querySelectorAll('.dock-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.target === target);
    });
  }

  function setNavActive(navName) {
    document.querySelectorAll('.nav-links a').forEach((a) => {
      a.classList.toggle('active', a.dataset.nav === navName);
    });
  }

  function getVisibleNavTarget() {
    const mid = window.innerHeight * 0.4;
    const ids = ['home', 'about', 'skills', 'certs', 'contact'];
    for (const id of ids) {
      const el = document.getElementById(id);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (r.top <= mid && r.bottom >= mid) return id;
    }
    return 'home';
  }

  function enterGalaxyMode(focusOverview = true) {
    document.body.classList.add('galaxy-mode');
    galaxyHud?.classList.add('active');
    galaxyHud?.setAttribute('aria-hidden', 'false');
    setNavActive('galaxy');
    if (focusOverview) {
      closePlanetPanel(false);
      universe.focusGalaxy();
      setDockActive('overview');
    }
  }

  function exitGalaxyMode(targetNav = null) {
    closePlanetPanel(false);
    document.body.classList.remove('galaxy-mode');
    galaxyHud?.classList.remove('active');
    galaxyHud?.setAttribute('aria-hidden', 'true');
    setNavActive(targetNav || getVisibleNavTarget());
    universe.focusHero();
  }

  function renderGalleryItem() {
    const item = currentMedia[mediaIndex];
    if (!item) return;

    galleryVid.pause();
    if (item.type === 'video') {
      galleryImg.hidden = true;
      galleryVid.hidden = false;
      galleryVid.poster = item.poster || '';
      if (galleryVid.getAttribute('src') !== item.src) {
        galleryVid.preload = 'metadata';
        galleryVid.src = item.src;
        galleryVid.load();
      }
    } else {
      galleryVid.hidden = true;
      galleryImg.hidden = false;
      galleryImg.src = item.src;
      galleryImg.alt = item.alt || '';
    }

    galleryCounter.textContent = `${mediaIndex + 1} / ${currentMedia.length}`;
    galleryThumbs.querySelectorAll('.thumb-btn').forEach((btn, idx) => {
      btn.classList.toggle('active', idx === mediaIndex);
    });
  }

  function openPlanetPanel(projectId) {
    const project = PROJECTS.find((p) => p.id === projectId);
    if (!project) return;

    universe.focusPlanet(projectId);
    setDockActive(projectId);

    panelDesignation.textContent = project.designation;
    panelTitle.textContent = project.planetName;
    if (panelRole) panelRole.textContent = project.role || '';
    panelDesc.textContent = project.summary;
    if (panelHighlights) {
      panelHighlights.innerHTML = (project.highlights || []).map((h) => `<li>${h}</li>`).join('');
    }
    panelTags.innerHTML = project.technologies.map((t) => `<span>${t}</span>`).join('');

    currentMedia = project.media || [];
    mediaIndex = 0;

    if (panelGallery) panelGallery.hidden = currentMedia.length === 0;

    galleryThumbs.innerHTML = '';
    currentMedia.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'thumb-btn';
      btn.setAttribute('aria-label', `View media ${idx + 1}`);
      const thumbSrc = item.type === 'video' ? item.poster : item.src;
      btn.innerHTML = `<img src="${thumbSrc}" alt="" loading="lazy">${
        item.type === 'video' ? '<span class="thumb-video-badge">▶</span>' : ''
      }`;
      btn.addEventListener('click', () => {
        mediaIndex = idx;
        renderGalleryItem();
      });
      galleryThumbs.appendChild(btn);
    });

    if (currentMedia.length) renderGalleryItem();
    planetPanel.classList.add('open');
    planetPanel.setAttribute('aria-hidden', 'false');
    panelClose?.focus();
  }

  function closePlanetPanel(returnToOverview = true) {
    galleryVid.pause();
    galleryVid.removeAttribute('src');
    galleryVid.load();
    planetPanel.classList.remove('open');
    planetPanel.setAttribute('aria-hidden', 'true');
    if (returnToOverview && document.body.classList.contains('galaxy-mode')) {
      universe.focusGalaxy();
      setDockActive('overview');
    }
  }

  // Gallery navigation
  galleryPrev?.addEventListener('click', () => {
    if (!currentMedia.length) return;
    mediaIndex = (mediaIndex - 1 + currentMedia.length) % currentMedia.length;
    renderGalleryItem();
  });

  galleryNext?.addEventListener('click', () => {
    if (!currentMedia.length) return;
    mediaIndex = (mediaIndex + 1) % currentMedia.length;
    renderGalleryItem();
  });

  panelClose?.addEventListener('click', () => closePlanetPanel(true));
  panelReturn?.addEventListener('click', () => closePlanetPanel(true));

  document.addEventListener('keydown', (e) => {
    if (planetPanel.classList.contains('open')) {
      if (e.key === 'Escape') closePlanetPanel(true);
      if (e.key === 'ArrowLeft') galleryPrev?.click();
      if (e.key === 'ArrowRight') galleryNext?.click();
    } else if (document.body.classList.contains('galaxy-mode') && e.key === 'Escape') {
      exitGalaxyMode();
    }
  });

  // Hero & Galaxy launch buttons
  document.getElementById('explore-btn')?.addEventListener('click', () => enterGalaxyMode(true));
  document.getElementById('launch-galaxy-btn')?.addEventListener('click', () => enterGalaxyMode(true));
  document.getElementById('exit-galaxy')?.addEventListener('click', () => exitGalaxyMode());

  // Planet dock buttons
  document.querySelectorAll('.dock-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.target;
      if (target === 'overview') {
        closePlanetPanel(true);
      } else if (target === 'sun') {
        navLockUntil = Date.now() + 950;
        exitGalaxyMode('about');
        document.getElementById('about')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
        universe.focusSection('about');
      } else {
        openPlanetPanel(target);
      }
    });
  });

  // Direct project cards in scrollable section
  document.querySelectorAll('.planet-card').forEach((card) => {
    const pid = card.dataset.project;
    card.addEventListener('click', () => {
      enterGalaxyMode(false);
      openPlanetPanel(pid);
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        enterGalaxyMode(false);
        openPlanetPanel(pid);
      }
    });
  });

  // Top navigation links
  document.querySelectorAll('[data-nav]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const target = link.dataset.nav;
      navLinks?.classList.remove('open');
      menuToggle?.setAttribute('aria-expanded', 'false');

      if (target === 'galaxy') {
        e.preventDefault();
        enterGalaxyMode(true);
        return;
      }

      navLockUntil = Date.now() + 950;
      if (document.body.classList.contains('galaxy-mode')) {
        exitGalaxyMode(target);
      } else {
        setNavActive(target);
      }
      if (target === 'home') {
        universe.focusHero();
      } else {
        universe.focusSection(target);
      }
    });
  });

  // Mobile menu toggle
  menuToggle?.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') !== 'true';
    menuToggle.setAttribute('aria-expanded', String(open));
    navLinks?.classList.toggle('open', open);
  });

  // Reduced motion toggle
  motionToggle?.addEventListener('click', () => {
    reducedMotion = !reducedMotion;
    syncMotionUI();
    universe.setReducedMotion(reducedMotion);
    showToast(reducedMotion ? 'Reduced motion enabled' : 'Full cosmic motion enabled');
  });

  // Active nav highlight on scroll
  const sections = ['home', 'projects', 'about', 'skills', 'certs', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      if (document.body.classList.contains('galaxy-mode')) return;
      if (Date.now() < navLockUntil) return;
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          document.querySelectorAll('.nav-links a').forEach((a) => {
            a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
          });
        }
      });
    },
    { rootMargin: '-30% 0px -55% 0px' }
  );
  sections.forEach((sec) => sectionObserver.observe(sec));

  // Copy-to-clipboard for email & phone
  document.querySelectorAll('.copy-link').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const val = el.dataset.copy;
      if (!val) return;
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(val).then(
          () => showToast(`Copied: ${val}`),
          () => showToast(`Contact: ${val}`)
        );
      } else {
        showToast(`Contact: ${val}`);
      }
    });
  });

  // Interactive Zero-Gravity Orbital Core Pass (Drag-to-Sway Spring Physics + Click-to-Flip 180°)
  const profileCard = document.getElementById('profile-3d-card');
  const profileInner = document.getElementById('profile-3d-inner');
  const profileGlare = document.getElementById('profile-glare');
  if (profileCard && profileInner) {
    let isFlipped = false;
    let isDragging = false;
    let dragStart = { x: 0, y: 0 };
    let dragDist = 0;

    // Spring physics state (position + velocity) — sleeps when settled for 60fps efficiency
    let tx = 0, ty = 0, rx = 0, ry = 0;
    let vx = 0, vy = 0, vrx = 0, vry = 0;
    let targetTx = 0, targetTy = 0, targetRx = 0, targetRy = 0;
    let springRaf = null;

    function tickCorePass() {
      const targetBaseY = isFlipped ? 180 : 0;
      const stiffness = isDragging ? 0.24 : 0.11;
      const damping = isDragging ? 0.72 : 0.78;

      vx = (vx + (targetTx - tx) * stiffness) * damping;
      vy = (vy + (targetTy - ty) * stiffness) * damping;
      vrx = (vrx + (targetRx - rx) * stiffness) * damping;
      vry = (vry + (targetBaseY + targetRy - ry) * stiffness) * damping;

      tx += vx;
      ty += vy;
      rx += vrx;
      ry += vry;

      profileInner.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;

      const settled =
        !isDragging &&
        Math.abs(vx) < 0.01 &&
        Math.abs(vy) < 0.01 &&
        Math.abs(vrx) < 0.01 &&
        Math.abs(vry) < 0.01 &&
        Math.abs(targetTx - tx) < 0.05 &&
        Math.abs(targetTy - ty) < 0.05 &&
        Math.abs(targetRx - rx) < 0.05 &&
        Math.abs(targetBaseY + targetRy - ry) < 0.05;

      if (settled) {
        springRaf = null;
      } else {
        springRaf = requestAnimationFrame(tickCorePass);
      }
    }

    const wakeSpring = () => {
      if (!springRaf) springRaf = requestAnimationFrame(tickCorePass);
    };

    profileCard.querySelectorAll('.back-actions a, .back-actions button').forEach((ctrl) => {
      ctrl.addEventListener('pointerdown', (e) => e.stopPropagation());
      ctrl.addEventListener('pointerup', (e) => e.stopPropagation());
    });

    profileCard.addEventListener('pointerdown', (e) => {
      if (e.target.closest('a, button')) return;
      isDragging = true;
      dragDist = 0;
      dragStart = { x: e.clientX, y: e.clientY };
      profileCard.classList.add('dragging');
      profileCard.setPointerCapture(e.pointerId);
      wakeSpring();
    });

    profileCard.addEventListener('pointermove', (e) => {
      if (reducedMotion) return;
      const rect = profileCard.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;

      if (isDragging) {
        const dx = e.clientX - dragStart.x;
        const dy = e.clientY - dragStart.y;
        dragDist = Math.hypot(dx, dy);
        targetTx = Math.max(-42, Math.min(42, dx * 0.45));
        targetTy = Math.max(-32, Math.min(32, dy * 0.4));
        targetRy = Math.max(-28, Math.min(28, dx * 0.22));
        targetRx = Math.max(-22, Math.min(22, -dy * 0.18));
      } else {
        targetRy = (px - 0.5) * 18;
        targetRx = (0.5 - py) * 15;
      }
      wakeSpring();

      if (profileGlare && !isFlipped) {
        profileGlare.style.opacity = '1';
        profileGlare.style.background = `radial-gradient(circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(240,201,117,0.28), rgba(126,182,230,0.12) 34%, transparent 68%)`;
      }
    });

    const releaseDrag = () => {
      if (!isDragging) return;
      isDragging = false;
      profileCard.classList.remove('dragging');
      targetTx = 0;
      targetTy = 0;
      targetRx = 0;
      targetRy = 0;
      if (dragDist < 8) {
        isFlipped = !isFlipped;
        profileCard.classList.toggle('flipped', isFlipped);
      }
      wakeSpring();
    };

    profileCard.addEventListener('pointerup', releaseDrag);
    profileCard.addEventListener('pointercancel', releaseDrag);
    profileCard.addEventListener('pointerleave', () => {
      if (!isDragging) {
        targetRx = 0;
        targetRy = 0;
        wakeSpring();
      }
      if (profileGlare) profileGlare.style.opacity = '0';
    });
  }

  // Back to top button
  document.getElementById('back-top-btn')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    universe.focusHero();
  });

  // Cursor-Tracking Warm-Gold Spotlight on Bento & Glass Cards (rAF-throttled)
  document.querySelectorAll('.planet-card, .glass-card').forEach((card) => {
    let rafPending = false;
    let lastX = 0;
    let lastY = 0;
    card.addEventListener(
      'pointermove',
      (e) => {
        if (reducedMotion) return;
        const rect = card.getBoundingClientRect();
        lastX = e.clientX - rect.left;
        lastY = e.clientY - rect.top;
        if (rafPending) return;
        rafPending = true;
        requestAnimationFrame(() => {
          card.style.setProperty('--mx', `${lastX.toFixed(1)}px`);
          card.style.setProperty('--my', `${lastY.toFixed(1)}px`);
          rafPending = false;
        });
      },
      { passive: true }
    );
  });

  // GSAP ScrollTrigger: Staggered Section Reveals (background 3D camera stays steady)
  if (!reducedMotion) {
    document.querySelectorAll('.section').forEach((sec) => {
      const items = sec.querySelectorAll('.section-head, .planet-card, .glass-card');
      if (!items.length) return;
      gsap.from(items, {
        y: 26,
        opacity: 0,
        duration: 0.72,
        stagger: 0.1,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sec,
          start: 'top 84%',
          once: true
        }
      });
    });
  }

  // Interactive + Auto-Flowing Understand -> Deliver Cosmic Pipeline
  const workflowList = document.getElementById('workflow-steps');
  const workflowPipeline = document.getElementById('workflow-pipeline');
  const builderStatus = document.getElementById('builder-status');
  const astroBuilder = document.getElementById('astro-builder');
  if (workflowList && builderStatus) {
    const stepItems = Array.from(workflowList.querySelectorAll('li'));
    let currentIdx = 0;
    let boostTimer = null;
    let autoTimer = null;

    const activateStep = (idx, boost = true) => {
      currentIdx = idx;
      const item = stepItems[idx];
      if (!item) return;

      stepItems.forEach((li, i) => {
        li.classList.toggle('active-step', i === idx);
        li.classList.toggle('passed-step', i < idx);
      });

      const pct = stepItems.length > 1 ? (idx / (stepItems.length - 1)) * 100 : 0;
      if (workflowPipeline) {
        workflowPipeline.style.setProperty('--pipe-pct', `${pct}%`);
      }

      builderStatus.textContent = item.dataset.status || '// BUILDING SYSTEM...';
      if (astroBuilder && boost) {
        astroBuilder.classList.add('boosting');
        clearTimeout(boostTimer);
        boostTimer = setTimeout(() => astroBuilder.classList.remove('boosting'), 900);
      }
    };

    const startCycle = () => {
      if (reducedMotion) return;
      clearInterval(autoTimer);
      autoTimer = setInterval(() => {
        activateStep((currentIdx + 1) % stepItems.length, true);
      }, 2200);
    };

    activateStep(0, false);
    startCycle();

    stepItems.forEach((item, idx) => {
      item.addEventListener('mouseenter', () => {
        clearInterval(autoTimer);
        activateStep(idx, true);
      });
      item.addEventListener('click', () => {
        clearInterval(autoTimer);
        activateStep(idx, true);
      });
    });

    workflowList.addEventListener('mouseleave', startCycle);
  }

  // Interactive Ascending Rocket Ship in Educational Journey
  const eduStages = document.getElementById('edu-stages');
  const eduRocket = document.getElementById('edu-rocket');
  const rocketPill = document.getElementById('rocket-stage-pill');
  if (eduStages && eduRocket) {
    const stops = Array.from(eduStages.querySelectorAll('.edu-stop'));
    if (!reducedMotion) eduRocket.classList.add('auto-launch');

    const flyToStop = (stop) => {
      eduRocket.classList.remove('auto-launch');
      stops.forEach((s) => s.classList.toggle('edu-current', s === stop));
      const y = stop.dataset.rocketY || '10';
      eduRocket.style.setProperty('--rocket-y', `${y}%`);
      if (rocketPill && stop.dataset.alt) {
        rocketPill.textContent = stop.dataset.alt;
      }
    };

    stops.forEach((stop) => {
      stop.addEventListener('mouseenter', () => flyToStop(stop));
      stop.addEventListener('click', () => flyToStop(stop));
    });

    eduStages.addEventListener('mouseleave', () => {
      if (!reducedMotion) {
        eduRocket.classList.add('auto-launch');
      }
    });
  }

  // Boost astronaut subspace radio waves when hovering contact links
  const astroComms = document.getElementById('astro-comms');
  if (astroComms) {
    document.querySelectorAll('.contact-links .signal-link').forEach((link) => {
      link.addEventListener('mouseenter', () => astroComms.classList.add('transmitting'));
      link.addEventListener('mouseleave', () => astroComms.classList.remove('transmitting'));
    });
  }

  // Initialize lightweight Portfolio AI Assistant Chatbot
  initPortfolioChatbot({
    onSelectPlanet: (pid) => {
      enterGalaxyMode(false);
      openPlanetPanel(pid);
    },
    onLaunchGalaxy: () => enterGalaxyMode(true),
    onNavigate: (sectionId) => {
      navLockUntil = Date.now() + 950;
      if (document.body.classList.contains('galaxy-mode')) {
        exitGalaxyMode(sectionId);
      } else {
        setNavActive(sectionId);
      }
      document.getElementById(sectionId)?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      universe.focusSection(sectionId);
    },
    onCopy: (val) => {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(val).then(
          () => showToast(`Copied: ${val}`),
          () => showToast(`Contact: ${val}`)
        );
      } else {
        showToast(`Contact: ${val}`);
      }
    }
  });

  // 10-Second Recruiter OJT Snapshot Modal
  const ojtModal = document.getElementById('ojt-modal');
  const ojtModalClose = document.getElementById('ojt-modal-close');

  function openOjtModal() {
    if (!ojtModal) return;
    ojtModal.classList.add('open');
    ojtModal.setAttribute('aria-hidden', 'false');
    ojtModalClose?.focus();
  }

  function closeOjtModal() {
    if (!ojtModal) return;
    ojtModal.classList.remove('open');
    ojtModal.setAttribute('aria-hidden', 'true');
  }

  document.getElementById('open-ojt-brief-hero')?.addEventListener('click', openOjtModal);
  document.getElementById('open-ojt-brief-contact')?.addEventListener('click', openOjtModal);
  ojtModalClose?.addEventListener('click', closeOjtModal);
  ojtModal?.addEventListener('click', (e) => {
    if (e.target === ojtModal) closeOjtModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && ojtModal?.classList.contains('open')) closeOjtModal();
  });

  // Interactive Resume PDF Preview Modal (intercepts all resume/resume.pdf links unless data-resume-direct)
  const resumeModal = document.getElementById('resume-modal');
  const resumeModalClose = document.getElementById('resume-modal-close');
  const resumeIframe = document.getElementById('resume-iframe');

  function openResumeModal() {
    if (!resumeModal) return;
    closeOjtModal();
    if (resumeIframe && !resumeIframe.getAttribute('src')) {
      resumeIframe.src = 'resume/resume.pdf#view=FitH';
    }
    resumeModal.classList.add('open');
    resumeModal.setAttribute('aria-hidden', 'false');
    resumeModalClose?.focus();
  }

  function closeResumeModal() {
    if (!resumeModal) return;
    resumeModal.classList.remove('open');
    resumeModal.setAttribute('aria-hidden', 'true');
  }

  document.addEventListener('click', (e) => {
    const link = e.target.closest?.('a[href="resume/resume.pdf"]');
    if (!link || link.hasAttribute('data-resume-direct')) return;
    e.preventDefault();
    openResumeModal();
  });

  resumeModalClose?.addEventListener('click', closeResumeModal);
  resumeModal?.addEventListener('click', (e) => {
    if (e.target === resumeModal) closeResumeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && resumeModal?.classList.contains('open')) closeResumeModal();
  });

  // Interactive, Non-Intrusive "RECRUIT ME!" Rocket Ship Flyby Scheduler
  const roamingRocket = document.getElementById('roaming-astro');
  if (roamingRocket) {
    let flightTimer = null;
    let activeFlightTween = null;

    const launchRandomFlyby = () => {
      const chatOpen = document.getElementById('chat-drawer')?.classList.contains('open');
      if (document.body.classList.contains('galaxy-mode') || chatOpen || document.hidden) {
        flightTimer = setTimeout(launchRandomFlyby, 8000);
        return;
      }

      // Stick to calm upper or lower peripheral lanes so it never blocks reading center text
      const upperLane = Math.random() < 0.55;
      const startY = upperLane ? Math.round(13 + Math.random() * 11) : Math.round(70 + Math.random() * 10);
      const endY = upperLane ? Math.round(11 + Math.random() * 12) : Math.round(66 + Math.random() * 12);
      const tilt = Math.max(-10, Math.min(10, (endY - startY) * 0.4));
      const duration = 11.5 + Math.random() * 3;

      gsap.killTweensOf(roamingRocket);
      gsap.set(roamingRocket, {
        x: -220,
        y: (startY / 100) * window.innerHeight,
        rotation: tilt,
        opacity: 0,
        scale: window.innerWidth < 680 ? 0.84 : 0.94
      });

      gsap.to(roamingRocket, {
        opacity: 0.95,
        duration: 0.6,
        ease: 'power1.out'
      });

      activeFlightTween = gsap.to(roamingRocket, {
        x: window.innerWidth + 240,
        y: (endY / 100) * window.innerHeight,
        rotation: tilt * 0.5,
        duration,
        ease: 'none',
        onComplete: () => {
          activeFlightTween = null;
          gsap.set(roamingRocket, { opacity: 0 });
          // Calm 20–30s quiet interval between flybys so it feels charming, never annoying
          const nextDelay = 20000 + Math.random() * 10000;
          flightTimer = setTimeout(launchRandomFlyby, nextDelay);
        }
      });
    };

    // First appearance 2.2s after load
    flightTimer = setTimeout(launchRandomFlyby, 2200);

    // Pause cleanly on hover so visitors can easily read & click it
    roamingRocket.addEventListener('pointerenter', () => {
      activeFlightTween?.pause();
      gsap.to(roamingRocket, { scale: window.innerWidth < 680 ? 0.92 : 1.06, duration: 0.2 });
    });

    roamingRocket.addEventListener('pointerleave', () => {
      gsap.to(roamingRocket, { scale: window.innerWidth < 680 ? 0.84 : 0.94, duration: 0.2 });
      activeFlightTween?.resume();
    });

    roamingRocket.addEventListener('click', () => {
      activeFlightTween?.kill();
      activeFlightTween = null;
      gsap.to(roamingRocket, {
        x: '+=180',
        opacity: 0,
        duration: 0.45,
        ease: 'power2.in'
      });
      openOjtModal();
      clearTimeout(flightTimer);
      flightTimer = setTimeout(launchRandomFlyby, 25000);
    });
  }

  // Initialize interactive Skills Constellation
  initConstellation();

  // Clean up WebGL resources on page unload
  window.addEventListener('beforeunload', () => universe.dispose());
})();
