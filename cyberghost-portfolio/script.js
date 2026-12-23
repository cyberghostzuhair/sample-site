(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';

  if (hasGSAP) {
    window.gsap.registerPlugin(window.ScrollTrigger);
  }

  /* ==================== YEAR ==================== */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ==================== PRELOADER ==================== */
  const preloader = document.getElementById('preloader');
  const loaderNumber = document.getElementById('loaderNumber');
  const loaderLine = document.getElementById('loaderLine');
  const skipPreloader = document.getElementById('skipPreloader');

  let heroAnimated = false;
  const runHeroIntro = () => {
    if (heroAnimated) return;
    heroAnimated = true;
    if (!hasGSAP || reduceMotion) return;
    const tl = window.gsap.timeline({ defaults: { ease: 'power4.out' } });
    tl.from('.hero-title .title-inner', { yPercent: 110, duration: 0.95, stagger: 0.12 })
      .from('.hero-anim', { opacity: 0, y: 20, duration: 0.75, stagger: 0.08 }, '-=0.65');
  };

  let loaderFinished = false;
  const finishLoader = () => {
    if (loaderFinished) return;
    loaderFinished = true;
    if (preloader) preloader.classList.add('is-done');
    window.setTimeout(runHeroIntro, 120);
  };

  if (preloader) {
    if (reduceMotion) {
      finishLoader();
    } else {
      const start = performance.now();
      const duration = 820;
      const tick = (now) => {
        if (loaderFinished) return;
        const p = Math.min(1, (now - start) / duration);
        const pct = Math.round(p * 100);
        if (loaderNumber) loaderNumber.textContent = `${String(pct).padStart(2, '0')}%`;
        if (loaderLine) loaderLine.style.width = `${pct}%`;
        if (p < 1) requestAnimationFrame(tick);
        else window.setTimeout(finishLoader, 160);
      };
      requestAnimationFrame(tick);
      if (skipPreloader) skipPreloader.addEventListener('click', finishLoader);
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !loaderFinished) finishLoader();
      });
    }
  } else {
    runHeroIntro();
  }

  /* ==================== HEADER & SCROLL PROGRESS ==================== */
  const siteHeader = document.getElementById('siteHeader');
  const progressBar = document.getElementById('progressBar');
  let scrollQueued = false;

  const updateScrollUI = () => {
    const y = window.scrollY;
    if (siteHeader) siteHeader.classList.toggle('is-scrolled', y > 32);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, Math.max(0, (y / max) * 100)) : 0;
    if (progressBar) progressBar.style.width = `${pct}%`;
    scrollQueued = false;
  };
  window.addEventListener('scroll', () => {
    if (!scrollQueued) {
      scrollQueued = true;
      requestAnimationFrame(updateScrollUI);
    }
  }, { passive: true });
  updateScrollUI();

  /* ==================== ACTIVE NAV INDICATOR + SLIDING GLASS PILL ==================== */
  const navLinks = [...document.querySelectorAll('.site-nav a[data-nav]')];
  const navIndicator = document.getElementById('navIndicator');
  const sections = [...document.querySelectorAll('main section[id]')];

  const moveNavIndicator = (activeLink) => {
    if (!navIndicator || !activeLink || window.innerWidth <= 960 || window.scrollY < 180 || activeLink.classList.contains('nav-contact')) {
      if (navIndicator) navIndicator.style.opacity = '0';
      return;
    }
    const navRect = activeLink.parentElement.getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();
    navIndicator.style.width = `${linkRect.width}px`;
    navIndicator.style.transform = `translate(${linkRect.left - navRect.left}px, -50%)`;
    navIndicator.style.opacity = '1';
  };

  window.addEventListener('scroll', () => {
    if (window.scrollY < 180 && navIndicator) {
      navIndicator.style.opacity = '0';
      navLinks.forEach((l) => l.classList.remove('is-active'));
    }
  }, { passive: true });

  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          let matched = null;
          navLinks.forEach((link) => {
            const active = link.dataset.nav === id;
            link.classList.toggle('is-active', active);
            if (active) matched = link;
          });
          moveNavIndicator(matched);
        }
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach((s) => navObserver.observe(s));
  }
  window.addEventListener('resize', () => {
    const current = navLinks.find((l) => l.classList.contains('is-active'));
    moveNavIndicator(current);
  });

  /* ==================== MOBILE MENU ==================== */
  const menuToggle = document.getElementById('menuToggle');
  const siteNav = document.getElementById('siteNav');
  const closeMenu = () => {
    if (!menuToggle || !siteNav) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
    siteNav.classList.remove('is-open');
    document.body.classList.remove('menu-open');
  };
  if (menuToggle && siteNav) {
    menuToggle.addEventListener('click', () => {
      const open = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!open));
      menuToggle.setAttribute('aria-label', open ? 'Open navigation' : 'Close navigation');
      siteNav.classList.toggle('is-open', !open);
      document.body.classList.toggle('menu-open', !open);
    });
    siteNav.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
  }

  /* ==================== SCROLL REVEALS ==================== */
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  /* ==================== GSAP PARALLAX ==================== */
  if (hasGSAP && !reduceMotion) {
    window.gsap.utils.toArray('[data-parallax]').forEach((el) => {
      const speed = parseFloat(el.dataset.parallax) || 0.04;
      window.gsap.to(el, {
        y: () => -window.innerHeight * speed * 2.2,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true
        }
      });
    });

    window.gsap.to('.hero-bg-img', {
      yPercent: 12,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    });
  }

  /* ==================== INTERESTS INTERACTIVE EXPLORER ==================== */
  const INTEREST_DATA = {
    cyber: {
      index: 'FOCUS / 01',
      title: 'Cybersecurity — Understanding how connected tech stays safe',
      body: 'Drawn to digital security, privacy, and how modern connected systems protect people and ideas online. Explored as an ongoing personal interest and curiosity.',
      tags: ['Digital Security', 'Privacy', 'Connected Systems']
    },
    ai: {
      index: 'FOCUS / 02',
      title: 'Artificial Intelligence — Exploring emerging tools & ideas',
      body: 'Following AI workflows, intelligent systems, and how emerging tools reshape creativity, productivity, and visual storytelling.',
      tags: ['AI Tools', 'Creative Workflows', 'Emerging Tech']
    },
    web: {
      index: 'FOCUS / 03',
      title: 'Web Development — Turning ideas into digital experiences',
      body: 'Enjoying how websites are designed, structured, animated, and brought to life for the browser — pairing clean code with visual clarity.',
      tags: ['Web Design', 'Frontend', 'Interactive UI']
    },
    tech: {
      index: 'FOCUS / 04',
      title: 'Technology & Computers — Learning how systems fit together',
      body: 'Always curious about computers, software, creator hardware, and the tools that power everyday digital exploration.',
      tags: ['Hardware', 'Software', 'Digital Tools']
    },
    travel: {
      index: 'FOCUS / 05',
      title: 'Travel & Exploration — Stories across Sri Lanka',
      body: 'Discovering misty hills in Haputale, viewpoints above Ambuluwawa, and quiet mornings in Jayamalapura with camera gear in hand.',
      tags: ['Sri Lanka', 'Highlands', 'Exploration']
    },
    aerial: {
      index: 'FOCUS / 06',
      title: 'Aerial Cinematography — Seeing familiar places from above',
      body: 'Flying the DJI Mini 5 Pro to uncover scale, symmetry, and sweeping motion across landscapes, events, and architecture.',
      tags: ['DJI Mini 5 Pro', 'Perspective', 'SkyGhost']
    },
    editing: {
      index: 'FOCUS / 07',
      title: 'Video Editing & Color Grading — Shaping raw clips into mood',
      body: 'Cutting pacing and crafting cinema-inspired tones inside DaVinci Resolve — from moody teal recreations to natural highland grades.',
      tags: ['DaVinci Resolve', 'Color Grade', 'Storytelling']
    }
  };

  const interestTabs = document.querySelectorAll('.interest-card');
  const threadChips = document.querySelectorAll('.thread-chip');
  const interestPanel = document.getElementById('interestPanel');
  const interestIndex = document.getElementById('interestIndex');
  const interestHeading = document.getElementById('interestHeading');
  const interestBody = document.getElementById('interestBody');
  const interestTags = document.getElementById('interestTags');

  const selectInterest = (key) => {
    const data = INTEREST_DATA[key];
    if (!data) return;
    interestTabs.forEach((t) => {
      const active = t.dataset.interest === key;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });
    threadChips.forEach((c) => c.classList.toggle('is-active', c.dataset.interest === key));
    if (interestIndex) interestIndex.textContent = data.index;
    if (interestHeading) interestHeading.textContent = data.title;
    if (interestBody) interestBody.textContent = data.body;
    if (interestPanel) {
      const matchingTab = [...interestTabs].find((t) => t.dataset.interest === key);
      if (matchingTab) interestPanel.setAttribute('aria-labelledby', matchingTab.id);
    }
    if (interestTags) {
      interestTags.innerHTML = data.tags.map((t) => `<span>${t}</span>`).join('');
    }
    if (interestPanel && hasGSAP && !reduceMotion) {
      window.gsap.fromTo(interestPanel, { opacity: 0.55, y: 6 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' });
    }
  };

  interestTabs.forEach((btn) => btn.addEventListener('click', () => selectInterest(btn.dataset.interest)));
  threadChips.forEach((btn) => btn.addEventListener('click', () => selectInterest(btn.dataset.interest)));

  /* ==================== SKYGHOST SERVICE SHOWCASE ==================== */
  const SERVICES = {
    weddings: {
      code: '01 — WEDDING, ENGAGEMENT & WALIMAH',
      frameTop: 'SGZ / SERVICE — 01',
      frameCenter: 'UPLOAD WEDDING STILL FOR THIS SLOT',
      frameBottom: 'GAMPOLA & ACROSS SRI LANKA',
      desc: 'Atmospheric coverage crafted with sweeping aerial reveals and intimate ceremony framing. Book at least one week ahead for drone flight coordination.',
      img: 'assets/skyghost/pilot-porch-launch.jpg',
      alt: 'SkyGhost Zuhair pilot preparing drone controller'
    },
    events: {
      code: '02 — EVENT & SCHOOL COVERAGE',
      frameTop: 'SGZ / SERVICE — 02',
      frameCenter: 'UPLOAD EVENT HIGHLIGHT STILL',
      frameBottom: 'PACKAGES FROM RS. 15,000 (SCHOOL EVENTS)',
      desc: 'Coverage for school events, sports meets, celebrations and public gatherings — balancing crisp ground movement with aerial perspective.',
      img: 'assets/skyghost/dji-rc-controller.jpg',
      alt: 'DJI RC controller displaying live flight feed'
    },
    travel: {
      code: '03 — TRAVEL & TOURISM FILMS',
      frameTop: 'SGZ / SERVICE — 03',
      frameCenter: 'REAL REEL — AMBULUWAWA, LK',
      frameBottom: 'HIGHLANDS • COASTS • LANDMARKS',
      desc: 'Cinematic aerial storytelling across Sri Lanka’s most memorable landscapes — from Ambuluwawa and Haputale to Gampola.',
      img: 'assets/skyghost/ambuluwawa-aerial.jpg',
      alt: 'High-angle aerial shot of Ambuluwawa tower in Sri Lanka'
    },
    property: {
      code: '04 — RESORTS & REAL ESTATE',
      frameTop: 'SGZ / SERVICE — 04',
      frameCenter: 'UPLOAD PROPERTY / RESORT STILL',
      frameBottom: 'ARCHITECTURE & SURROUNDING LAND',
      desc: 'Elevated real estate and resort cinematography showcasing site layout, surrounding scenery, and architectural presence.',
      img: 'assets/thumbnails/color-grade-mountains-clean.jpg',
      alt: 'Misty highland landscape graded for cinematic aerial tone'
    },
    aerial: {
      code: '05 — AERIAL DRONE CINEMATOGRAPHY & PROMOS',
      frameTop: 'SGZ / SERVICE — 05',
      frameCenter: 'REAL EQUIPMENT — DJI MINI 5 PRO',
      frameBottom: '1 WEEK MINIMUM BOOKING NOTICE',
      desc: 'Dedicated aerial footage and promotional visuals captured on the DJI Mini 5 Pro and colour graded in DaVinci Resolve.',
      img: 'assets/skyghost/dji-mini-hover.jpg',
      alt: 'DJI Mini 5 Pro drone hovering against forest backdrop'
    }
  };

  const serviceBtns = document.querySelectorAll('.service-row');
  const servicePreview = document.getElementById('servicePreview');
  const svcPreviewImg = document.getElementById('svcPreviewImg');
  const svcFrameTop = document.getElementById('svcFrameTop');
  const svcFrameCenter = document.getElementById('svcFrameCenter');
  const svcFrameBottom = document.getElementById('svcFrameBottom');
  const svcMetaCode = document.getElementById('svcMetaCode');
  const svcMetaDesc = document.getElementById('svcMetaDesc');

  serviceBtns.forEach((btn) => {
    const activate = () => {
      const s = SERVICES[btn.dataset.service];
      if (!s) return;
      serviceBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      if (servicePreview && btn.id) servicePreview.setAttribute('aria-labelledby', btn.id);
      if (svcPreviewImg) { svcPreviewImg.src = s.img; svcPreviewImg.alt = s.alt; }
      if (svcFrameTop) svcFrameTop.textContent = s.frameTop;
      if (svcFrameCenter) svcFrameCenter.textContent = s.frameCenter;
      if (svcFrameBottom) svcFrameBottom.textContent = s.frameBottom;
      if (svcMetaCode) svcMetaCode.textContent = s.code;
      if (svcMetaDesc) svcMetaDesc.textContent = s.desc;
    };
    btn.addEventListener('click', activate);
  });

  /* ==================== PORTFOLIO DATA & LIGHTBOX ==================== */
  const WORKS = [
    {
      cat: 'AERIAL / TRAVEL',
      title: 'Ambuluwawa — Where the Sky Meets the Soul',
      desc: 'High-angle vertical aerial drone shot looking down at Ambuluwawa’s spiral tower surrounded by deep-green Central Highland forest in Sri Lanka.',
      meta: 'Ambuluwawa, Sri Lanka · Nov 9, 2026 · @skyghost.zuhair',
      asset: 'assets/skyghost/ambuluwawa-aerial.jpg',
      img: 'assets/skyghost/ambuluwawa-aerial.jpg',
      url: 'https://www.instagram.com/skyghost.zuhair/reel/DfiTcvmygkI/',
      cta: 'WATCH REEL ON INSTAGRAM'
    },
    {
      cat: 'CINEMATIC EDITS / AERIAL',
      title: 'What If… Doomsday in Jamalapura',
      desc: 'Creative mirrored aerial recreation inspired by cinema trailers — captured in Jamalapura with the DJI Mini 5 Pro and graded in DaVinci Resolve.',
      meta: 'Jamalapura, Sri Lanka · Dec 21, 2026 · @cyberghost.zuhair',
      asset: 'assets/thumbnails/doomsday-jamalapura.jpg',
      img: 'assets/thumbnails/doomsday-jamalapura.jpg',
      url: 'https://www.instagram.com/cyberghost.zuhair/reel/DhNKmCcBRxD/',
      cta: 'WATCH REEL ON INSTAGRAM'
    },
    {
      cat: 'LANDSCAPES & PHOTOGRAPHY',
      title: 'Nature Frame — Gampola',
      desc: 'Clean wildlife & nature photograph capturing a small bird perched amid crimson palm stems and dark fruit clusters. Shot on iPhone 14 Pro (77mm, f/2.8, ISO 250).',
      meta: 'Gampola, Sri Lanka · Nov 23, 2026 · @cyberghost.zuhair',
      asset: 'assets/cyberghost/nature-bird-gampola.jpg',
      img: 'assets/cyberghost/nature-bird-gampola.jpg',
      url: 'https://www.instagram.com/cyberghost.zuhair/p/DgFMHJtoQ15/',
      cta: 'VIEW POST ON INSTAGRAM'
    },
    {
      cat: 'CINEMATIC EDITS',
      title: 'Misty Ridges — Before & After Color Grade',
      desc: 'A film-inspired color grading breakdown in DaVinci Resolve transforming raw DJI Mini 5 Pro aerial footage over misty mountain ridges.',
      meta: 'Sri Lanka Highlands · Dec 5, 2026 · Collab Reel',
      asset: 'assets/thumbnails/color-grade-mountains-clean.jpg',
      img: 'assets/thumbnails/color-grade-mountains-clean.jpg',
      url: 'https://www.instagram.com/cyberghost.zuhair/reel/DglQeSXTqAF/',
      cta: 'WATCH REEL ON INSTAGRAM'
    },
    {
      cat: 'BEHIND THE FLIGHT',
      title: 'Bodhi Kalpak — Live DJI RC Flight POV',
      desc: 'Behind-the-scenes aerial operation displaying live camera telemetry and smooth framing directly on the DJI RC screen controller.',
      meta: 'Dec 10, 2026 · @skyghost.zuhair × @cyberghost.zuhair',
      asset: 'assets/skyghost/dji-rc-controller.jpg',
      img: 'assets/skyghost/dji-rc-controller.jpg',
      url: 'https://www.instagram.com/cyberghost.zuhair/reel/DgyVnzPS9LW/',
      cta: 'WATCH REEL ON INSTAGRAM'
    },
    {
      cat: 'PORTRAIT / EXPERIMENTS',
      title: 'Cool Teal Atmospheric Portrait',
      desc: 'Personal editorial portrait exploring negative sky space and cool teal-slate color tones.',
      meta: 'Sri Lanka · Oct 4, 2025 · @cyberghost.zuhair',
      asset: 'assets/cyberghost/portrait-outdoor.jpg',
      img: 'assets/cyberghost/portrait-outdoor.jpg',
      url: 'https://www.instagram.com/cyberghost.zuhair/p/DPZQZ5LAu9A/',
      cta: 'VIEW POST ON INSTAGRAM'
    }
  ];

  const lightbox = document.getElementById('lightbox');
  const lightboxCat = document.getElementById('lightboxCat');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxDesc = document.getElementById('lightboxDesc');
  const lightboxMetaInfo = document.getElementById('lightboxMetaInfo');
  const lightboxAssetPath = document.getElementById('lightboxAssetPath');
  const lightboxMedia = document.getElementById('lightboxMedia');
  const lightboxLink = document.getElementById('lightboxLink');
  const lightboxLinkLabel = document.getElementById('lightboxLinkLabel');
  const lightboxClose = document.getElementById('lightboxClose');
  let lastTrigger = null;

  const openModal = (idx, triggerEl) => {
    const item = WORKS[idx];
    if (!item || !lightbox) return;
    lastTrigger = triggerEl || document.activeElement;
    if (lightboxCat) lightboxCat.textContent = item.cat;
    if (lightboxTitle) lightboxTitle.textContent = item.title;
    if (lightboxDesc) lightboxDesc.textContent = item.desc;
    if (lightboxMetaInfo) lightboxMetaInfo.textContent = item.meta;
    if (lightboxAssetPath) lightboxAssetPath.textContent = `FILE: ${item.asset}`;
    if (lightboxLink) lightboxLink.href = item.url;
    if (lightboxLinkLabel) lightboxLinkLabel.textContent = item.cta;
    if (lightboxMedia) {
      lightboxMedia.innerHTML = `<img src="${item.img}" alt="${item.title}">`;
    }
    lightbox.hidden = false;
    document.body.classList.add('modal-open');
    if (lightboxClose) lightboxClose.focus();
  };

  const closeModal = () => {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
  };

  document.querySelectorAll('[data-open-modal]').forEach((btn) => {
    btn.addEventListener('click', () => openModal(Number(btn.dataset.openModal), btn));
  });
  document.querySelectorAll('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', closeModal);
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  /* ==================== HORIZONTAL GALLERY + FILTERS (NATIVE STICKY) ==================== */
  const workPinWrapper = document.getElementById('workPinWrapper');
  const workTrack = document.getElementById('workTrack');
  const workSticky = document.getElementById('workSticky');
  const workCards = [...document.querySelectorAll('.work-card')];
  const filterBtns = document.querySelectorAll('.filter-btn');
  const workCounter = document.getElementById('workCounter');
  const workProgressFill = document.getElementById('workProgressFill');
  const workPrev = document.getElementById('workPrev');
  const workNext = document.getElementById('workNext');

  let maxHorizontalDist = 0;
  let galleryProgress = 0;
  let galleryTicking = false;

  const getMaxScroll = () => {
    if (!workTrack || !workSticky) return 0;
    return Math.max(0, workTrack.scrollWidth - workSticky.clientWidth + 24);
  };

  const updateGalleryMeta = (progress, visibleCount) => {
    const count = Math.max(1, visibleCount);
    const activeIdx = Math.min(count, Math.max(1, Math.round(progress * (count - 1)) + 1));
    if (workCounter) workCounter.textContent = `${String(activeIdx).padStart(2, '0')} / ${String(count).padStart(2, '0')}`;
    if (workProgressFill) workProgressFill.style.width = `${Math.max(14, Math.min(100, progress * 100))}%`;
  };

  const syncStickyGallery = () => {
    galleryTicking = false;
    if (!workPinWrapper || !workTrack || !workSticky) return;
    const visibleCards = workCards.filter((c) => !c.classList.contains('is-hidden'));
    if (window.innerWidth <= 820 || reduceMotion || maxHorizontalDist <= 40) {
      workTrack.style.transform = '';
      updateGalleryMeta(0, visibleCards.length);
      return;
    }
    const rect = workPinWrapper.getBoundingClientRect();
    const stickyTop = 84;
    const traveled = stickyTop - rect.top;
    const progress = Math.min(1, Math.max(0, traveled / maxHorizontalDist));
    galleryProgress = progress;
    workTrack.style.transform = `translate3d(${-progress * maxHorizontalDist}px, 0, 0)`;
    updateGalleryMeta(progress, visibleCards.length);
  };

  const setupHorizontalScroll = () => {
    if (!workPinWrapper || !workTrack || !workSticky) return;
    workTrack.style.transform = '';
    const visibleCards = workCards.filter((c) => !c.classList.contains('is-hidden'));
    maxHorizontalDist = getMaxScroll();

    if (window.innerWidth > 820 && !reduceMotion && maxHorizontalDist > 40) {
      const stickyHeight = workSticky.offsetHeight || 500;
      workPinWrapper.style.height = `${stickyHeight + maxHorizontalDist}px`;
    } else {
      workPinWrapper.style.height = 'auto';
    }
    syncStickyGallery();
    updateGalleryMeta(0, visibleCards.length);
  };

  window.addEventListener('scroll', () => {
    if (!galleryTicking) {
      galleryTicking = true;
      requestAnimationFrame(syncStickyGallery);
    }
  }, { passive: true });

  const stepGallery = (dir) => {
    const visibleCards = workCards.filter((c) => !c.classList.contains('is-hidden'));
    const maxDist = getMaxScroll();
    if (maxDist <= 10 || !workPinWrapper) return;

    if (window.innerWidth <= 820 || reduceMotion) {
      workSticky.scrollBy({ left: dir * 340, behavior: 'smooth' });
      return;
    }

    const step = 1 / Math.max(1, visibleCards.length - 1);
    const targetProgress = Math.min(1, Math.max(0, galleryProgress + dir * step));
    const wrapperTop = window.scrollY + workPinWrapper.getBoundingClientRect().top - 84;
    window.scrollTo({ top: wrapperTop + targetProgress * maxDist, behavior: 'smooth' });
  };

  if (workPrev) workPrev.addEventListener('click', () => stepGallery(-1));
  if (workNext) workNext.addEventListener('click', () => stepGallery(1));

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      workCards.forEach((card) => {
        const cats = (card.dataset.category || '').split(' ');
        const match = filter === 'all' || cats.includes(filter);
        card.classList.toggle('is-hidden', !match);
      });
      if (workSticky) workSticky.scrollLeft = 0;
      setupHorizontalScroll();
      // Reset scroll cleanly to the start of the filtered gallery if scrolled deep into it
      if (window.innerWidth > 820 && workPinWrapper) {
        const rect = workPinWrapper.getBoundingClientRect();
        if (rect.top < 84) {
          const resetY = window.scrollY + rect.top - 84;
          window.scrollTo({ top: resetY, behavior: 'smooth' });
        }
      }
      if (hasGSAP) window.ScrollTrigger.refresh();
    });
  });

  window.addEventListener('load', () => {
    setupHorizontalScroll();
    if (hasGSAP) window.ScrollTrigger.refresh();
  });
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      setupHorizontalScroll();
      if (hasGSAP) window.ScrollTrigger.refresh();
    }, 180);
  });

  /* ==================== ENQUIRY BUILDER ==================== */
  const ENQUIRIES = {
    Wedding: {
      dest: 'TO: @SKYGHOST.ZUHAIR (VIDEOGRAPHY)',
      msg: "Hi SkyGhost Zuhair, I'd like to enquire about wedding / engagement / walimah cinematography in Sri Lanka. Date & location: [add details].",
      href: 'https://www.instagram.com/skyghost.zuhair/',
      label: 'OPEN @SKYGHOST'
    },
    Event: {
      dest: 'TO: @SKYGHOST.ZUHAIR (VIDEOGRAPHY)',
      msg: "Hi SkyGhost Zuhair, I'd like to enquire about event or school event videography coverage in Sri Lanka. Event date & venue: [add details].",
      href: 'https://www.instagram.com/skyghost.zuhair/',
      label: 'OPEN @SKYGHOST'
    },
    Travel: {
      dest: 'TO: @SKYGHOST.ZUHAIR (VIDEOGRAPHY)',
      msg: "Hi SkyGhost Zuhair, I'm interested in travel / tourism aerial cinematography in Sri Lanka. Location & dates: [add details].",
      href: 'https://www.instagram.com/skyghost.zuhair/',
      label: 'OPEN @SKYGHOST'
    },
    Property: {
      dest: 'TO: @SKYGHOST.ZUHAIR (VIDEOGRAPHY)',
      msg: "Hi SkyGhost Zuhair, I'd like to enquire about a real estate / resort drone shoot in Sri Lanka. Property location: [add details].",
      href: 'https://www.instagram.com/skyghost.zuhair/',
      label: 'OPEN @SKYGHOST'
    },
    Aerial: {
      dest: 'TO: @SKYGHOST.ZUHAIR (WHATSAPP / IG)',
      msg: "Hi SkyGhost Zuhair, I'd like to discuss custom aerial drone footage (minimum 1 week notice noted). Location & idea: [add details].",
      href: 'https://wa.me/94785401673',
      label: 'OPEN WHATSAPP'
    },
    Personal: {
      dest: 'TO: @CYBERGHOST.ZUHAIR (PERSONAL / TECH)',
      msg: "Hi Cyberghost Zuhair! Reaching out about a creative collaboration or tech conversation: [add details].",
      href: 'https://www.instagram.com/cyberghost.zuhair/',
      label: 'OPEN @CYBERGHOST'
    }
  };

  const enquiryPills = document.querySelectorAll('.enquiry-pill');
  const enquiryDest = document.getElementById('enquiryDestination');
  const enquiryMsg = document.getElementById('enquiryMessage');
  const enquiryDirectBtn = document.getElementById('enquiryDirectBtn');
  const enquiryDirectLabel = document.getElementById('enquiryDirectLabel');
  const copyEnquiryBtn = document.getElementById('copyEnquiryBtn');
  const copyEnquiryLabel = document.getElementById('copyEnquiryLabel');
  const enquiryStatus = document.getElementById('enquiryStatus');

  enquiryPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const data = ENQUIRIES[pill.dataset.enquiry];
      if (!data) return;
      enquiryPills.forEach((p) => p.classList.toggle('is-active', p === pill));
      if (enquiryDest) enquiryDest.textContent = data.dest;
      if (enquiryMsg) enquiryMsg.textContent = data.msg;
      if (enquiryDirectBtn) enquiryDirectBtn.href = data.href;
      if (enquiryDirectLabel) enquiryDirectLabel.textContent = data.label;
      if (enquiryStatus) enquiryStatus.textContent = '';
    });
  });

  if (copyEnquiryBtn && enquiryMsg) {
    copyEnquiryBtn.addEventListener('click', async () => {
      const text = enquiryMsg.textContent.trim();
      try {
        await navigator.clipboard.writeText(text);
        if (copyEnquiryLabel) copyEnquiryLabel.textContent = 'COPIED ✓';
        if (enquiryStatus) enquiryStatus.textContent = 'Message copied — paste it into Instagram DM or WhatsApp.';
      } catch {
        if (enquiryStatus) enquiryStatus.textContent = 'Select and copy the message text above manually.';
      }
      window.setTimeout(() => {
        if (copyEnquiryLabel) copyEnquiryLabel.textContent = 'COPY MESSAGE';
      }, 2200);
    });
  }

  /* ==================== CUSTOM CURSOR & MAGNETIC BUTTONS ==================== */
  const cursorDot = document.getElementById('cursorDot');
  const cursorLabel = document.getElementById('cursorLabel');

  if (cursorDot && finePointer && !reduceMotion) {
    let cx = 0;
    let cy = 0;
    let tx = 0;
    let ty = 0;
    window.addEventListener('mousemove', (e) => {
      tx = e.clientX;
      ty = e.clientY;
      cursorDot.classList.add('is-visible');
    }, { passive: true });
    document.addEventListener('mouseleave', () => cursorDot.classList.remove('is-visible'));

    const moveCursor = () => {
      cx += (tx - cx) * 0.22;
      cy += (ty - cy) * 0.22;
      cursorDot.style.left = `${cx}px`;
      cursorDot.style.top = `${cy}px`;
      requestAnimationFrame(moveCursor);
    };
    requestAnimationFrame(moveCursor);

    document.querySelectorAll('a, button').forEach((el) => {
      el.addEventListener('mouseenter', () => {
        const label = el.dataset.cursor;
        if (label && cursorLabel) {
          cursorLabel.textContent = label;
          cursorDot.classList.add('has-label');
        } else {
          cursorDot.classList.add('is-hover');
        }
      });
      el.addEventListener('mouseleave', () => {
        cursorDot.classList.remove('has-label', 'is-hover');
        if (cursorLabel) cursorLabel.textContent = '';
      });
    });

    // Restrained magnetic effect
    document.querySelectorAll('.magnetic').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.16;
        const y = (e.clientY - r.top - r.height / 2) * 0.16;
        el.style.transform = `translate(${x}px, ${y}px)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });

    // Liquid glass pointer-tracking specular sheen
    document.querySelectorAll('.glass-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      }, { passive: true });
    });

    // Subtle 3D perspective tilt on hero & toolkit glass cards
    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(1000px) rotateX(${-py * 6}deg) rotateY(${px * 7}deg) translateZ(0)`;
      }, { passive: true });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ==================== VELOCITY-REACTIVE MARQUEE ==================== */
  if (!reduceMotion && hasGSAP) {
    window.gsap.to('.marquee-track', {
      xPercent: -6,
      ease: 'none',
      scrollTrigger: {
        trigger: '.intro-band',
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.6
      }
    });
  }
})();
