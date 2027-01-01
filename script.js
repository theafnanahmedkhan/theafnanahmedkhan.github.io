(function () {
  var root = document.documentElement;
  root.classList.add('js-anim');

  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  var menuToggle = document.getElementById('menuToggle');
  var mobileNav = document.getElementById('mobileNav');
  var copyBtn = document.getElementById('copyEmailBtn');
  var toastEl = document.getElementById('toast');
  var scrollProgress = document.getElementById('scrollProgress');
  var siteHeader = document.getElementById('siteHeader');
  var heroIso = document.getElementById('heroIso');

  var toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.hidden = true;
    }, 2400);
  }

  // Mobile Menu Toggle
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', function () {
      var isOpen = !mobileNav.hidden;
      mobileNav.hidden = isOpen;
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
    });

    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mobileNav.hidden = true;
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Copy Email CTA + Toast
  if (copyBtn) {
    var defaultLabel = copyBtn.textContent;
    copyBtn.addEventListener('click', function () {
      var email = copyBtn.getAttribute('data-email') || 'theafnanahmed@gmail.com';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(function () {
          copyBtn.textContent = 'Copied email';
          showToast('Copied ' + email + ' to clipboard');
          setTimeout(function () {
            copyBtn.textContent = defaultLabel;
          }, 2000);
        });
      }
    });
  }

  // Nav & Chapter Rail Section Tracking
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  var railDots = Array.prototype.slice.call(document.querySelectorAll('.rail-dot[data-section]'));
  var trackedSections = navLinks
    .map(function (link) {
      var id = link.getAttribute('href')?.slice(1) || '';
      var el = id ? document.getElementById(id) : null;
      return el ? { link: link, el: el } : null;
    })
    .filter(Boolean);

  // 3D Motion Scrolling Targets
  var hero = document.querySelector('.hero');
  var depthCards = Array.prototype.slice.call(
    document.querySelectorAll('.hero-facts > div, .project-card, .panel, .contact-box')
  );
  var revealTargets = document.querySelectorAll('.section-head, .project-card, .panel, .contact-box');

  revealTargets.forEach(function (el, idx) {
    el.setAttribute('data-reveal', '');
    var delay = (idx % 3) * 70;
    el.style.setProperty('--reveal-delay', delay + 'ms');
  });

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  var rafPending = false;

  function renderScrollFrame() {
    rafPending = false;
    var scrollTop = window.scrollY || window.pageYOffset || 0;
    var vh = window.innerHeight || 800;
    var docHeight = Math.max(1, document.documentElement.scrollHeight - vh);

    root.style.setProperty('--scroll-y', scrollTop.toFixed(1) + 'px');

    if (scrollProgress) {
      var pct = clamp((scrollTop / docHeight) * 100, 0, 100);
      scrollProgress.style.width = pct.toFixed(2) + '%';
    }

    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', scrollTop > 16);
    }

    // Active section tracking for both Top Nav and Right Chapter Rail
    var currentId = 'top';
    var offset = scrollTop + 160;
    trackedSections.forEach(function (item) {
      if (item.el.offsetTop <= offset) {
        currentId = item.el.id;
      }
    });
    if (scrollTop + vh >= document.documentElement.scrollHeight - 24 && trackedSections.length > 0) {
      currentId = trackedSections[trackedSections.length - 1].el.id;
    }

    trackedSections.forEach(function (item) {
      if (!item.link.classList.contains('nav-cta')) {
        item.link.classList.toggle('is-active', item.el.id === currentId);
      }
    });

    railDots.forEach(function (dot) {
      dot.classList.toggle('is-active', dot.getAttribute('data-section') === currentId);
    });

    if (reducedMotion) return;

    // 1. Hero 3D Scroll Dolly & Isometric Layer Explosion
    var heroRatio = clamp(scrollTop / 420, 0, 1);
    root.style.setProperty('--explode', heroRatio.toFixed(3));

    if (hero) {
      hero.style.setProperty('--hero-tz', (-heroRatio * 54).toFixed(1) + 'px');
      hero.style.setProperty('--hero-ty', (-heroRatio * 14).toFixed(1) + 'px');
      hero.style.setProperty('--hero-rx', (heroRatio * 4.5).toFixed(2) + 'deg');
    }

    // 2. Scrubbed 3D Viewport Depth Progression & Card Layer Pop
    var centerY = vh * 0.52;
    depthCards.forEach(function (card) {
      var rect = card.getBoundingClientRect();
      if (rect.bottom < -200 || rect.top > vh + 200) return;

      var cardCenter = rect.top + rect.height * 0.5;
      var progress = clamp((cardCenter - centerY) / (vh * 0.68), -1, 1);
      var absP = Math.abs(progress);

      var rx = progress * -5.4;
      var tz = -absP * absP * 44;
      var ty = progress * 14;
      var scale = 1 - absP * absP * 0.025;
      var layerPop = (1 - absP) * 10;

      card.style.setProperty('--scroll-rx', rx.toFixed(2) + 'deg');
      card.style.setProperty('--scroll-tz', tz.toFixed(1) + 'px');
      card.style.setProperty('--scroll-ty', ty.toFixed(1) + 'px');
      card.style.setProperty('--scroll-scale', scale.toFixed(4));
      card.style.setProperty('--layer-pop', layerPop.toFixed(1) + 'px');
    });

    // 3. Fast-jump reveal safeguard
    revealTargets.forEach(function (el) {
      if (!el.classList.contains('is-visible')) {
        var r = el.getBoundingClientRect();
        if (r.top < vh * 0.96) {
          el.classList.add('is-visible');
        }
      }
    });
  }

  function scheduleScrollFrame() {
    if (!rafPending) {
      rafPending = true;
      window.requestAnimationFrame(renderScrollFrame);
    }
  }

  window.addEventListener('scroll', scheduleScrollFrame, { passive: true });
  window.addEventListener('resize', scheduleScrollFrame, { passive: true });
  renderScrollFrame();

  // Interactive 3D Pointer Tilt on Isometric Hero Assembly
  if (heroIso && finePointer && !reducedMotion) {
    heroIso.addEventListener('pointermove', function (e) {
      var rect = heroIso.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      var nx = clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      var ny = clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
      heroIso.style.setProperty('--iso-tilt-x', (-ny * 7).toFixed(2) + 'deg');
      heroIso.style.setProperty('--iso-tilt-y', (nx * 10).toFixed(2) + 'deg');
    });

    heroIso.addEventListener('pointerleave', function () {
      heroIso.style.setProperty('--iso-tilt-x', '0deg');
      heroIso.style.setProperty('--iso-tilt-y', '0deg');
    });
  }

  // Interactive 3D Pointer Tilt + Spotlight Glow on Cards
  var interactiveCards = document.querySelectorAll('.project-card, .panel, .contact-box, .hero-facts > div');
  interactiveCards.forEach(function (card) {
    card.addEventListener('pointermove', function (e) {
      var rect = card.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var y = e.clientY - rect.top;
      card.style.setProperty('--mx', x.toFixed(1) + 'px');
      card.style.setProperty('--my', y.toFixed(1) + 'px');

      if (!reducedMotion && finePointer && rect.width > 0 && rect.height > 0) {
        var nx = clamp((x / rect.width) * 2 - 1, -1, 1);
        var ny = clamp((y / rect.height) * 2 - 1, -1, 1);
        var maxTilt = card.classList.contains('project-card') ? 4.4 : 2.2;
        card.style.setProperty('--tilt-rx', (-ny * maxTilt).toFixed(2) + 'deg');
        card.style.setProperty('--tilt-ry', (nx * maxTilt).toFixed(2) + 'deg');
      }
    });

    card.addEventListener('pointerleave', function () {
      card.style.setProperty('--tilt-rx', '0deg');
      card.style.setProperty('--tilt-ry', '0deg');
    });
  });

  // Scroll-Triggered Opacity / Focus Reveal
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    revealTargets.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    revealTargets.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  // System Architecture Case Study Modal
  var CASE_STUDIES = {
    smartledger: {
      domain: 'smartledger.ai · 2026 – Present',
      title: 'SmartLedger.AI — AI-Native Accounting & GST Compliance',
      summary: 'Working as a Junior Forward Deployed Engineer on an AI-native financial intelligence platform for CA firms and enterprises—automating bookkeeping, document OCR ingestion, GST reconciliation, and two-way ERP sync with human verification gates.',
      stack: 'AI Accounting · OCR Queue · Tally / Zoho / GSTN Sync · FDE',
      tags: ['AI Compliance', 'OCR Ingestion', 'Tally · Zoho Books', 'GSTN 2-Way Sync', 'REST APIs', 'Human-in-Loop'],
      ctaLabel: 'Visit Live Platform',
      url: 'https://smartledger.ai',
      flow: [
        { step: '01', name: 'SmartUploads Queue', desc: 'Parses invoices, bank PDFs & GSTR JSONs into structured entries' },
        { step: '02', name: 'SmartAuditor AI', desc: 'Drafts vouchers & flags GSTR-1/2B/3B ITC mismatches' },
        { step: '03', name: 'Human Verify Gate', desc: 'CA / operator reviews flagged items before ledger posting' },
        { step: '04', name: 'Two-Way ERP Sync', desc: 'Syncs ledgers & KPIs across Tally, Zoho Books, GSTN & WhatsApp' }
      ],
      points: [
        'Supports SmartUploads multi-format document ingestion (invoices, bills, bank PDFs/CSVs, and GSTR-2B JSONs) into structured ledgers.',
        'Drives SmartAuditor AI-assisted voucher drafting and GSTR-1/2B/3B ITC mismatch checks paired with explicit human sign-off gates.',
        'Integrates two-way accounting connectors across Tally, Zoho Books, GSTN, and WhatsApp alongside real-time financial KPIs in SmartInsights.',
        'Delivers client-ready REST API integrations, workflow automation, and full-stack fixes from operational requirements to production deployment.'
      ]
    },
    ztmh: {
      domain: 'ztmh.techorbitpvt.com · 2026',
      title: 'ZTMH Traders — WhatsApp Automation & Custom Dashboard',
      summary: 'Built and deployed an end-to-end B2B WhatsApp wholesale ordering system integrated with the Meta Developer App (WhatsApp Business Cloud API) so buyers can register shops, check live stock, and place repeat orders while operations manage fulfillment from a PHP/MySQL admin suite.',
      stack: 'PHP 8 · MySQL · WhatsApp Cloud API · Botpress · REST APIs',
      tags: ['PHP 8', 'MySQL (PDO)', 'WhatsApp Cloud API', 'Botpress', 'REST APIs', 'Tailwind CSS'],
      ctaLabel: 'Visit Live System',
      url: 'https://ztmh.techorbitpvt.com',
      flow: [
        { step: '01', name: 'WhatsApp Entry', desc: 'Customer messages business via Meta Cloud API' },
        { step: '02', name: 'Botpress Flow', desc: 'Repeat-buyer lookup & live catalog validation' },
        { step: '03', name: 'PHP REST Router', desc: 'Token-verified onboarding & PDO MySQL sync' },
        { step: '04', name: 'Admin & Invoice', desc: 'Order tracking, stock sync & PDF/image billing' }
      ],
      points: [
        'Automated returning-buyer detection pulls saved shop profiles and 4-tier address records for 1-click WhatsApp reorders.',
        'Secured customer onboarding links using time-bound AES-256 + HMAC-SHA256 tokens and constant-time API key verification.',
        'Built real-time two-way inventory synchronization so active, in-stock product counts always match the WhatsApp catalog.',
        'Integrated custom GD image and native PDF tax invoice generation alongside a 4-tab admin panel for Orders, Analytics, Inventory, and Verified Shops.'
      ]
    },
    offlo: {
      domain: 'offlo.techorbitpvt.com · 2026',
      title: 'Offlo — Offline-First Kanban & Project Management Tool',
      summary: 'Engineered a collaborative agile sprint and Kanban workspace across web (PWA) and Google Play Store (Android), built around local-first task writes so teams stay fast even with unstable internet connectivity.',
      stack: 'JavaScript · Offline-First PWA · PHP · MySQL · Android App',
      tags: ['JavaScript', 'PHP', 'MySQL', 'Offline-First PWA', 'Android', 'REST APIs'],
      ctaLabel: 'Visit Live Platform',
      url: 'https://offlo.techorbitpvt.com',
      flow: [
        { step: '01', name: 'Local UI Execution', desc: 'Instant task edits written directly in browser/app' },
        { step: '02', name: 'Mutation Queue', desc: 'Sequential encrypted queue retains offline changes' },
        { step: '03', name: 'Sync Reconciler', desc: 'Background MySQL sync once network reconnects' },
        { step: '04', name: 'Multi-View & Alerts', desc: 'Kanban, Calendar, Planner & email triggers' }
      ],
      points: [
        'Local-first write pipeline avoids waiting on network round-trips before updating board state.',
        'Supports unlimited boards with Kanban, Calendar, and Planner views plus instant JSON/CSV data export.',
        'Enforces restricted card visibility controls and scheduled email triggers for deadline reminders and task completions.',
        'Paired with Google OAuth authentication and a lightweight Android companion build (~7.1 MB) with AssetLinks support.'
      ]
    }
  };

  var caseModal = document.getElementById('caseModal');
  var caseTitle = document.getElementById('caseModalTitle');
  var caseDomain = document.getElementById('caseModalDomain');
  var caseSummary = document.getElementById('caseModalSummary');
  var caseFlow = document.getElementById('caseModalFlow');
  var casePoints = document.getElementById('caseModalPoints');
  var caseTags = document.getElementById('caseModalTags');
  var caseStack = document.getElementById('caseModalStack');
  var caseLink = document.getElementById('caseModalLink');
  var caseClose = document.getElementById('caseModalClose');
  var lastFocusedEl = null;

  function openCaseStudy(key) {
    var data = CASE_STUDIES[key];
    if (!data || !caseModal) return;

    lastFocusedEl = document.activeElement;
    if (caseDomain) caseDomain.textContent = data.domain;
    if (caseTitle) caseTitle.textContent = data.title;
    if (caseSummary) caseSummary.textContent = data.summary;
    if (caseStack) caseStack.textContent = data.stack;
    if (caseLink) {
      caseLink.href = data.url;
      caseLink.textContent = data.ctaLabel || 'Open Live System';
    }

    if (caseFlow) {
      caseFlow.textContent = '';
      data.flow.forEach(function (node) {
        var box = document.createElement('div');
        box.className = 'arch-node';
        var st = document.createElement('span');
        st.className = 'arch-step mono';
        st.textContent = node.step;
        var titleEl = document.createElement('strong');
        titleEl.textContent = node.name;
        var descEl = document.createElement('span');
        descEl.textContent = node.desc;
        box.appendChild(st);
        box.appendChild(titleEl);
        box.appendChild(descEl);
        caseFlow.appendChild(box);
      });
    }

    if (casePoints) {
      casePoints.textContent = '';
      data.points.forEach(function (pt) {
        var li = document.createElement('li');
        li.textContent = pt;
        casePoints.appendChild(li);
      });
    }

    if (caseTags) {
      caseTags.textContent = '';
      (data.tags || []).forEach(function (tag) {
        var span = document.createElement('span');
        span.textContent = tag;
        caseTags.appendChild(span);
      });
    }

    caseModal.hidden = false;
    document.body.style.overflow = 'hidden';
    if (caseClose) caseClose.focus();
  }

  function closeCaseStudy() {
    if (!caseModal || caseModal.hidden) return;
    caseModal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  document.querySelectorAll('[data-case-study]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      openCaseStudy(btn.getAttribute('data-case-study'));
    });
  });

  document.querySelectorAll('[data-case-study-card]').forEach(function (card) {
    card.addEventListener('click', function (e) {
      if (e.target.closest('a, button')) return;
      openCaseStudy(card.getAttribute('data-case-study-card'));
    });
  });

  if (caseModal) {
    caseModal.querySelectorAll('[data-close-modal]').forEach(function (el) {
      el.addEventListener('click', closeCaseStudy);
    });
    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !caseModal.hidden) {
        closeCaseStudy();
      }
    });
  }

  // Dark-Emerald Resume PDF Showcase Modal (PDF.js Canvas Viewer)
  var RESUME_PDF_URL = 'assets/Afnan_Ahmed_Khan_Resume.pdf';
  var PDFJS_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
  var PDFJS_WORKER = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

  var resumeModal = document.getElementById('resumeModal');
  var resumeClose = document.getElementById('resumeModalClose');
  var resumeStage = document.getElementById('resumeStage');
  var resumePages = document.getElementById('resumePages');
  var resumeStatus = document.getElementById('resumeStatus');
  var resumeFallback = document.getElementById('resumeFallback');
  var resumeThemeToggle = document.getElementById('resumeThemeToggle');
  var resumeZoomOut = document.getElementById('resumeZoomOut');
  var resumeZoomIn = document.getElementById('resumeZoomIn');
  var resumeZoomLabel = document.getElementById('resumeZoomLabel');

  var resumeLastFocus = null;
  var resumeZoom = 1;
  var resumeDark = true;
  var resumeDoc = null;
  var pdfJsPromise = null;

  function loadPdfJs() {
    if (window.pdfjsLib) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
      return Promise.resolve(window.pdfjsLib);
    }
    if (pdfJsPromise) return pdfJsPromise;

    pdfJsPromise = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = PDFJS_CDN;
      s.async = true;
      s.onload = function () {
        if (window.pdfjsLib) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
          resolve(window.pdfjsLib);
        } else {
          reject(new Error('PDF.js unavailable'));
        }
      };
      s.onerror = function () {
        reject(new Error('Failed to load PDF.js'));
      };
      document.head.appendChild(s);
    });
    return pdfJsPromise;
  }

  function renderResumePages() {
    if (!resumeDoc || !resumePages || !resumeStage) return Promise.resolve();
    var containerWidth = Math.max(280, resumeStage.clientWidth - 44);
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    resumePages.textContent = '';

    var chain = Promise.resolve();
    for (var p = 1; p <= resumeDoc.numPages; p++) {
      (function (pageNum) {
        chain = chain.then(function () {
          return resumeDoc.getPage(pageNum).then(function (page) {
            var baseVp = page.getViewport({ scale: 1 });
            var fitScale = Math.min(1.45, containerWidth / baseVp.width);
            var cssScale = fitScale * resumeZoom;
            var viewport = page.getViewport({ scale: cssScale * dpr });

            var canvas = document.createElement('canvas');
            canvas.className = 'resume-page-canvas';
            canvas.width = Math.floor(viewport.width);
            canvas.height = Math.floor(viewport.height);
            canvas.style.width = Math.floor(viewport.width / dpr) + 'px';
            resumePages.appendChild(canvas);

            var ctx = canvas.getContext('2d');
            return page.render({ canvasContext: ctx, viewport: viewport }).promise;
          });
        });
      })(p);
    }
    return chain;
  }

  function openResumeModal() {
    if (!resumeModal) return;
    resumeLastFocus = document.activeElement;
    resumeModal.hidden = false;
    document.body.style.overflow = 'hidden';
    if (resumeClose) resumeClose.focus();

    if (resumeDoc) return;
    if (resumeStatus) resumeStatus.hidden = false;
    if (resumeFallback) resumeFallback.hidden = true;

    loadPdfJs()
      .then(function (pdfjs) {
        return pdfjs.getDocument({ url: RESUME_PDF_URL }).promise;
      })
      .then(function (doc) {
        resumeDoc = doc;
        return renderResumePages();
      })
      .then(function () {
        if (resumeStatus) resumeStatus.hidden = true;
      })
      .catch(function () {
        if (resumeStatus) resumeStatus.hidden = true;
        if (resumeFallback) resumeFallback.hidden = false;
      });
  }

  function closeResumeModal() {
    if (!resumeModal || resumeModal.hidden) return;
    resumeModal.hidden = true;
    document.body.style.overflow = '';
    if (resumeLastFocus && typeof resumeLastFocus.focus === 'function') {
      resumeLastFocus.focus();
    }
  }

  document.querySelectorAll('[data-open-resume]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      openResumeModal();
    });
  });

  if (resumeThemeToggle && resumeStage) {
    resumeThemeToggle.addEventListener('click', function () {
      resumeDark = !resumeDark;
      resumeStage.classList.toggle('is-dark', resumeDark);
      resumeThemeToggle.setAttribute('aria-pressed', String(resumeDark));
      resumeThemeToggle.textContent = resumeDark ? 'Dark Theme' : 'Paper View';
    });
  }

  function updateResumeZoom(nextZoom) {
    resumeZoom = clamp(nextZoom, 0.75, 1.5);
    if (resumeZoomLabel) {
      resumeZoomLabel.textContent = Math.round(resumeZoom * 100) + '%';
    }
    if (resumeDoc) {
      renderResumePages();
    }
  }

  if (resumeZoomIn) {
    resumeZoomIn.addEventListener('click', function () {
      updateResumeZoom(resumeZoom + 0.15);
    });
  }

  if (resumeZoomOut) {
    resumeZoomOut.addEventListener('click', function () {
      updateResumeZoom(resumeZoom - 0.15);
    });
  }

  if (resumeModal) {
    resumeModal.querySelectorAll('[data-close-resume]').forEach(function (el) {
      el.addEventListener('click', closeResumeModal);
    });
    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !resumeModal.hidden) {
        closeResumeModal();
      }
    });
  }
})();
