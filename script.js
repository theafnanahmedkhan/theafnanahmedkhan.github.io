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

  function trapModalFocus(modalEl, e) {
    if (!modalEl || modalEl.hidden || e.key !== 'Tab') return;
    var focusables = Array.prototype.slice
      .call(
        modalEl.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      )
      .filter(function (el) {
        return !el.hidden && el.offsetParent !== null;
      });
    if (!focusables.length) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (e.shiftKey) {
      if (document.activeElement === first || !modalEl.contains(document.activeElement)) {
        e.preventDefault();
        last.focus();
      }
    } else if (document.activeElement === last || !modalEl.contains(document.activeElement)) {
      e.preventDefault();
      first.focus();
    }
  }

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
      if (caseModal.hidden) return;
      if (e.key === 'Escape') {
        closeCaseStudy();
      } else {
        trapModalFocus(caseModal, e);
      }
    });
  }

  // Full-Screen Dark-Theme Resume Showcase (PDF.js Canvas Viewer + Auto-Hyperlink Engine)
  var RESUME_PDF_URL = 'assets/Afnan_Ahmed_Khan_Resume.pdf';
  var RESUME_FILENAME = 'Afnan_Ahmed_Khan_Resume.pdf';
  var PDFJS_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
  var PDFJS_WORKER = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  var PDFLIB_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js';

  var resumeModal = document.getElementById('resumeModal');
  var resumeClose = document.getElementById('resumeModalClose');
  var resumeStage = document.getElementById('resumeStage');
  var resumePages = document.getElementById('resumePages');
  var resumeStatus = document.getElementById('resumeStatus');
  var resumeFallback = document.getElementById('resumeFallback');
  var resumeThemeToggle = document.getElementById('resumeThemeToggle');
  var resumeZoomOut = document.getElementById('resumeZoomOut');
  var resumeZoomReset = document.getElementById('resumeZoomReset');
  var resumeZoomIn = document.getElementById('resumeZoomIn');

  var RESUME_ZOOM_MIN = 0.7;
  var RESUME_ZOOM_MAX = 1.75;
  var RESUME_ZOOM_STEP = 0.15;

  var resumeLastFocus = null;
  var resumeDark = true;
  var resumeZoom = 1;
  var resumeRenderSeq = 0;
  var lastResumeStageWidth = 0;
  var resizeResumeTimer = null;
  var resumeDoc = null;
  var resumeDocPromise = null;
  var resumeLinksPromise = null;
  var annotatedPdfPromise = null;
  var annotatedPdfUrl = null;
  var isDownloadingResume = false;
  var pdfJsPromise = null;
  var pdfLibPromise = null;

  var WEB_TLD_LIST = 'com|org|net|io|ai|dev|app|in|co|edu|gov|me|info|biz|tech|xyz|cloud|site|online|store|live|pro|agency|studio|uk|us|ca|de|au|fr|sg|co\\.in|org\\.in|ac\\.in|co\\.uk';
  var BARE_DOMAIN_RE = new RegExp(
    '(^|[^A-Za-z0-9@._-])((?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)+(?:' +
      WEB_TLD_LIST +
      '))(?::\\d{2,5})?(?:\\/[^\\s<>()\\[\\]{}"\'`]*)?',
    'gi'
  );
  var EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
  var URL_RE = /(?:https?:\/\/|www\.)[^\s<>()[\]{}"'`]+/gi;
  var PHONE_RE = /(^|[^\dA-Za-z+])(\+?\d{1,3}[\s.-]?(?:\(?\d{2,5}\)?[\s.-]?){1,4}\d{3,6})(?=[^\dA-Za-z]|$)/g;

  function loadScriptOnce(url, globalCheck, beforeResolve) {
    if (globalCheck()) {
      if (beforeResolve) beforeResolve();
      return Promise.resolve(globalCheck());
    }
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = url;
      s.async = true;
      s.onload = function () {
        var lib = globalCheck();
        if (lib) {
          if (beforeResolve) beforeResolve();
          resolve(lib);
        } else {
          reject(new Error('Library unavailable: ' + url));
        }
      };
      s.onerror = function () {
        reject(new Error('Failed to load: ' + url));
      };
      document.head.appendChild(s);
    });
  }

  function loadPdfJs() {
    if (!pdfJsPromise) {
      pdfJsPromise = loadScriptOnce(
        PDFJS_CDN,
        function () {
          return window.pdfjsLib;
        },
        function () {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
        }
      ).catch(function (err) {
        pdfJsPromise = null;
        throw err;
      });
    }
    return pdfJsPromise;
  }

  function loadPdfLib() {
    if (!pdfLibPromise) {
      pdfLibPromise = loadScriptOnce(PDFLIB_CDN, function () {
        return window.PDFLib;
      }).catch(function (err) {
        pdfLibPromise = null;
        throw err;
      });
    }
    return pdfLibPromise;
  }

  function isSafeHref(url) {
    return /^(https?:|mailto:|tel:)/i.test(String(url || '').trim());
  }

  function charWidthWeight(ch) {
    if (ch === ' ') return 0.45;
    if ('ilI1|!.,:;\'`'.indexOf(ch) !== -1) return 0.45;
    if ('fjrt()-/\\'.indexOf(ch) !== -1) return 0.65;
    if ('mwMW@#%&'.indexOf(ch) !== -1) return 1.38;
    if (ch >= 'A' && ch <= 'Z') return 1.15;
    return 0.95;
  }

  function buildCharOffsets(str) {
    var cum = [0];
    var total = 0;
    for (var i = 0; i < str.length; i++) {
      total += charWidthWeight(str.charAt(i));
      cum.push(total);
    }
    return { cum: cum, total: total || 1 };
  }

  function trimTrailingPunctuation(text) {
    return text.replace(/[.,;:!?)\]}]+$/, '');
  }

  function rangesOverlap(claimed, start, end) {
    for (var i = 0; i < claimed.length; i++) {
      if (start < claimed[i][1] && end > claimed[i][0]) return true;
    }
    return false;
  }

  function rectsOverlap(a, b) {
    var ax1 = Math.min(a[0], a[2]);
    var ay1 = Math.min(a[1], a[3]);
    var ax2 = Math.max(a[0], a[2]);
    var ay2 = Math.max(a[1], a[3]);
    var bx1 = Math.min(b[0], b[2]);
    var by1 = Math.min(b[1], b[3]);
    var bx2 = Math.max(b[0], b[2]);
    var by2 = Math.max(b[1], b[3]);
    var ix = Math.max(0, Math.min(ax2, bx2) - Math.max(ax1, bx1));
    var iy = Math.max(0, Math.min(ay2, by2) - Math.max(ay1, by1));
    var inter = ix * iy;
    if (inter <= 0) return false;
    var minArea = Math.min((ax2 - ax1) * (ay2 - ay1), (bx2 - bx1) * (by2 - by1));
    return minArea > 0 && inter / minArea > 0.35;
  }

  function extractMatchesFromLine(lineText) {
    var matches = [];
    var claimed = [];
    var m;

    EMAIL_RE.lastIndex = 0;
    while ((m = EMAIL_RE.exec(lineText)) !== null) {
      var emailRaw = trimTrailingPunctuation(m[0]);
      if (!emailRaw) continue;
      var eStart = m.index;
      var eEnd = eStart + emailRaw.length;
      if (!rangesOverlap(claimed, eStart, eEnd)) {
        claimed.push([eStart, eEnd]);
        matches.push({ start: eStart, end: eEnd, url: 'mailto:' + emailRaw, label: emailRaw, kind: 'email' });
      }
    }

    URL_RE.lastIndex = 0;
    while ((m = URL_RE.exec(lineText)) !== null) {
      var urlRaw = trimTrailingPunctuation(m[0]);
      if (!urlRaw) continue;
      var uStart = m.index;
      var uEnd = uStart + urlRaw.length;
      if (!rangesOverlap(claimed, uStart, uEnd)) {
        claimed.push([uStart, uEnd]);
        var fullUrl = /^www\./i.test(urlRaw) ? 'https://' + urlRaw : urlRaw;
        if (isSafeHref(fullUrl)) {
          matches.push({ start: uStart, end: uEnd, url: fullUrl, label: urlRaw, kind: 'url' });
        }
      }
    }

    BARE_DOMAIN_RE.lastIndex = 0;
    while ((m = BARE_DOMAIN_RE.exec(lineText)) !== null) {
      var prefixLen = m[1] ? m[1].length : 0;
      var dRaw = trimTrailingPunctuation(m[0].slice(prefixLen));
      if (!dRaw || dRaw.indexOf('.') === -1) continue;
      var dStart = m.index + prefixLen;
      var dEnd = dStart + dRaw.length;
      if (!rangesOverlap(claimed, dStart, dEnd)) {
        claimed.push([dStart, dEnd]);
        matches.push({ start: dStart, end: dEnd, url: 'https://' + dRaw, label: dRaw, kind: 'url' });
      }
    }

    PHONE_RE.lastIndex = 0;
    while ((m = PHONE_RE.exec(lineText)) !== null) {
      var pPrefix = m[1] ? m[1].length : 0;
      var pRaw = m[2] ? m[2].trim() : '';
      if (!pRaw) continue;
      var digits = pRaw.replace(/[^\d]/g, '');
      if (digits.length < 10 || digits.length > 15) continue;
      var pStart = m.index + pPrefix;
      var pEnd = pStart + pRaw.length;
      if (!rangesOverlap(claimed, pStart, pEnd)) {
        claimed.push([pStart, pEnd]);
        var telHref = 'tel:' + (pRaw.charAt(0) === '+' ? '+' : '') + digits;
        matches.push({ start: pStart, end: pEnd, url: telHref, label: pRaw, kind: 'tel' });
      }
    }

    return matches;
  }

  function detectPageLinks(page) {
    return Promise.all([page.getAnnotations(), page.getTextContent()]).then(function (results) {
      var annotations = results[0] || [];
      var textContent = results[1] || { items: [] };

      var existingLinks = [];
      annotations.forEach(function (ann) {
        if (ann.subtype === 'Link') {
          var href = ann.url || ann.unsafeUrl;
          if (href && isSafeHref(href) && ann.rect && ann.rect.length === 4) {
            existingLinks.push({ rect: ann.rect, url: href, label: href, isExisting: true });
          }
        }
      });

      // Group text items into visual lines in PDF user-space
      var rawItems = [];
      (textContent.items || []).forEach(function (item) {
        if (!item.str || !item.transform) return;
        if (item.str.trim() === '' && !item.width) return;
        var h = item.height > 0 ? item.height : Math.hypot(item.transform[2], item.transform[3]) || Math.hypot(item.transform[0], item.transform[1]) || 10;
        rawItems.push({
          str: item.str,
          tx: item.transform[4],
          ty: item.transform[5],
          width: item.width || 0,
          height: h
        });
      });

      var lines = [];
      rawItems.forEach(function (item) {
        var targetLine = null;
        for (var i = 0; i < lines.length; i++) {
          var tol = Math.max(2.5, Math.max(lines[i].height, item.height) * 0.45);
          if (Math.abs(item.ty - lines[i].y) <= tol) {
            targetLine = lines[i];
            break;
          }
        }
        if (!targetLine) {
          targetLine = { y: item.ty, height: item.height, items: [] };
          lines.push(targetLine);
        } else {
          targetLine.height = Math.max(targetLine.height, item.height);
        }
        targetLine.items.push(item);
      });

      var detectedLinks = [];
      lines.forEach(function (line) {
        line.items.sort(function (a, b) {
          return a.tx - b.tx;
        });

        var lineStr = '';
        var segments = [];
        for (var i = 0; i < line.items.length; i++) {
          var cur = line.items[i];
          if (i > 0) {
            var prev = line.items[i - 1];
            var gap = cur.tx - (prev.tx + prev.width);
            var spaceThresh = Math.max(1.5, Math.min(prev.height, cur.height) * 0.22);
            if (gap > spaceThresh && !/\s$/.test(prev.str) && !/^\s/.test(cur.str)) {
              lineStr += ' ';
            }
          }
          var segStart = lineStr.length;
          lineStr += cur.str;
          segments.push({
            start: segStart,
            end: lineStr.length,
            item: cur,
            offsets: buildCharOffsets(cur.str)
          });
        }

        var lineMatches = extractMatchesFromLine(lineStr);
        lineMatches.forEach(function (match) {
          var minX = Infinity;
          var maxX = -Infinity;
          var minY = Infinity;
          var maxY = -Infinity;

          segments.forEach(function (seg) {
            if (match.end <= seg.start || match.start >= seg.end) return;
            var localStart = Math.max(0, match.start - seg.start);
            var localEnd = Math.min(seg.item.str.length, match.end - seg.start);
            var xStart = seg.item.tx + seg.item.width * (seg.offsets.cum[localStart] / seg.offsets.total);
            var xEnd = seg.item.tx + seg.item.width * (seg.offsets.cum[localEnd] / seg.offsets.total);
            var yBottom = seg.item.ty - seg.item.height * 0.22;
            var yTop = seg.item.ty + seg.item.height * 0.94;

            minX = Math.min(minX, xStart);
            maxX = Math.max(maxX, xEnd);
            minY = Math.min(minY, yBottom);
            maxY = Math.max(maxY, yTop);
          });

          if (!isFinite(minX) || maxX <= minX) return;
          var rect = [minX - 1.5, minY, maxX + 1.5, maxY];

          var duplicate = existingLinks.some(function (ex) {
            return rectsOverlap(ex.rect, rect);
          });
          if (!duplicate) {
            detectedLinks.push({ rect: rect, url: match.url, label: match.label, kind: match.kind, isExisting: false });
          }
        });
      });

      return {
        existingLinks: existingLinks,
        detectedLinks: detectedLinks,
        allLinks: existingLinks.concat(detectedLinks)
      };
    });
  }

  function getResumeDoc() {
    if (resumeDoc) return Promise.resolve(resumeDoc);
    if (!resumeDocPromise) {
      resumeDocPromise = loadPdfJs()
        .then(function (pdfjs) {
          return pdfjs.getDocument({ url: RESUME_PDF_URL }).promise;
        })
        .then(function (doc) {
          resumeDoc = doc;
          return doc;
        })
        .catch(function (err) {
          resumeDocPromise = null;
          throw err;
        });
    }
    return resumeDocPromise;
  }

  function getResumeLinks() {
    if (!resumeLinksPromise) {
      resumeLinksPromise = getResumeDoc()
        .then(function (doc) {
          var pageTasks = [];
          for (var p = 1; p <= doc.numPages; p++) {
            pageTasks.push(doc.getPage(p).then(detectPageLinks));
          }
          return Promise.all(pageTasks);
        })
        .catch(function (err) {
          resumeLinksPromise = null;
          throw err;
        });
    }
    return resumeLinksPromise;
  }

  function updateZoomControls() {
    var pct = Math.round(resumeZoom * 100);
    if (resumeZoomReset) {
      resumeZoomReset.textContent = pct + '%';
    }
    if (resumeZoomOut) {
      resumeZoomOut.disabled = resumeZoom <= RESUME_ZOOM_MIN + 0.01;
    }
    if (resumeZoomIn) {
      resumeZoomIn.disabled = resumeZoom >= RESUME_ZOOM_MAX - 0.01;
    }
  }

  function renderResumePages() {
    if (!resumeDoc || !resumePages || !resumeStage) return Promise.resolve();
    var seq = ++resumeRenderSeq;
    var baseWidth = Math.min(840, Math.max(280, resumeStage.clientWidth - 40));
    var readerWidth = baseWidth * resumeZoom;
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    lastResumeStageWidth = resumeStage.clientWidth;

    var prevMaxY = Math.max(1, resumeStage.scrollHeight - resumeStage.clientHeight);
    var scrollRatioY = resumeStage.scrollTop / prevMaxY;
    var frag = document.createDocumentFragment();

    return getResumeLinks().then(function (pageLinkSets) {
      if (seq !== resumeRenderSeq) return;
      var chain = Promise.resolve();
      for (var p = 1; p <= resumeDoc.numPages; p++) {
        (function (pageNum) {
          chain = chain.then(function () {
            if (seq !== resumeRenderSeq) return;
            return resumeDoc.getPage(pageNum).then(function (page) {
              if (seq !== resumeRenderSeq) return;
              var baseVp = page.getViewport({ scale: 1 });
              var cssScale = readerWidth / baseVp.width;
              var displayVp = page.getViewport({ scale: cssScale });
              var viewport = page.getViewport({ scale: cssScale * dpr });

              var wrap = document.createElement('div');
              wrap.className = 'resume-page-wrap';
              wrap.style.width = Math.floor(displayVp.width) + 'px';

              var canvas = document.createElement('canvas');
              canvas.className = 'resume-page-canvas';
              canvas.width = Math.floor(viewport.width);
              canvas.height = Math.floor(viewport.height);

              var linkLayer = document.createElement('div');
              linkLayer.className = 'resume-link-layer';

              var links = (pageLinkSets[pageNum - 1] && pageLinkSets[pageNum - 1].allLinks) || [];
              links.forEach(function (lnk) {
                var vpRect = displayVp.convertToViewportRectangle(lnk.rect);
                var leftPx = Math.min(vpRect[0], vpRect[2]);
                var rightPx = Math.max(vpRect[0], vpRect[2]);
                var topPx = Math.min(vpRect[1], vpRect[3]);
                var bottomPx = Math.max(vpRect[1], vpRect[3]);

                var a = document.createElement('a');
                a.className = 'resume-hotspot';
                a.href = lnk.url;
                a.title = lnk.url;
                a.setAttribute('aria-label', 'Open ' + (lnk.label || lnk.url));
                if (/^https?:/i.test(lnk.url)) {
                  a.target = '_blank';
                  a.rel = 'noopener noreferrer';
                }
                a.style.left = ((leftPx / displayVp.width) * 100).toFixed(4) + '%';
                a.style.top = ((topPx / displayVp.height) * 100).toFixed(4) + '%';
                a.style.width = (((rightPx - leftPx) / displayVp.width) * 100).toFixed(4) + '%';
                a.style.height = (((bottomPx - topPx) / displayVp.height) * 100).toFixed(4) + '%';
                linkLayer.appendChild(a);
              });

              wrap.appendChild(canvas);
              wrap.appendChild(linkLayer);
              frag.appendChild(wrap);

              var ctx = canvas.getContext('2d');
              return page.render({ canvasContext: ctx, viewport: viewport }).promise;
            });
          });
        })(p);
      }
      return chain.then(function () {
        if (seq !== resumeRenderSeq) return;
        resumePages.textContent = '';
        resumePages.appendChild(frag);
        if (scrollRatioY > 0) {
          var nextMaxY = Math.max(0, resumeStage.scrollHeight - resumeStage.clientHeight);
          resumeStage.scrollTop = nextMaxY * scrollRatioY;
        }
      });
    });
  }

  function setResumeZoom(nextZoom) {
    resumeZoom = Math.round(clamp(nextZoom, RESUME_ZOOM_MIN, RESUME_ZOOM_MAX) * 100) / 100;
    updateZoomControls();
    if (resumeDoc && resumeModal && !resumeModal.hidden) {
      renderResumePages();
    }
  }

  function buildAnnotatedPdfUrl() {
    if (annotatedPdfUrl) return Promise.resolve(annotatedPdfUrl);
    if (annotatedPdfPromise) return annotatedPdfPromise;

    annotatedPdfPromise = Promise.all([
      fetch(RESUME_PDF_URL).then(function (res) {
        if (!res.ok) throw new Error('Failed to fetch resume PDF');
        return res.arrayBuffer();
      }),
      getResumeLinks(),
      loadPdfLib()
    ])
      .then(function (results) {
        var pdfBytes = results[0];
        var pageLinkSets = results[1];
        var PDFLib = results[2];

        return PDFLib.PDFDocument.load(pdfBytes).then(function (pdfDoc) {
          var pages = pdfDoc.getPages();
          pageLinkSets.forEach(function (linkSet, idx) {
            var pdfPage = pages[idx];
            if (!pdfPage || !linkSet || !linkSet.detectedLinks.length) return;
            linkSet.detectedLinks.forEach(function (lnk) {
              var annot = pdfDoc.context.obj({
                Type: 'Annot',
                Subtype: 'Link',
                Rect: [lnk.rect[0], lnk.rect[1], lnk.rect[2], lnk.rect[3]],
                Border: [0, 0, 0],
                A: {
                  Type: 'Action',
                  S: 'URI',
                  URI: PDFLib.PDFString.of(lnk.url)
                }
              });
              var annotRef = pdfDoc.context.register(annot);
              pdfPage.node.addAnnot(annotRef);
            });
          });

          return pdfDoc.save();
        });
      })
      .then(function (savedBytes) {
        var blob = new Blob([savedBytes], { type: 'application/pdf' });
        annotatedPdfUrl = URL.createObjectURL(blob);
        return annotatedPdfUrl;
      })
      .catch(function (err) {
        annotatedPdfPromise = null;
        throw err;
      });

    return annotatedPdfPromise;
  }

  function triggerBlobDownload(href) {
    var a = document.createElement('a');
    a.href = href;
    a.download = RESUME_FILENAME;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  function openResumeModal() {
    if (!resumeModal) return;
    resumeLastFocus = document.activeElement;
    resumeModal.hidden = false;
    document.body.style.overflow = 'hidden';
    if (resumeClose) resumeClose.focus();

    if (resumeDoc && resumePages && resumePages.children.length) {
      if (resumeStage && Math.abs(resumeStage.clientWidth - lastResumeStageWidth) > 12) {
        renderResumePages();
      }
      return;
    }
    if (resumeStatus) resumeStatus.hidden = false;
    if (resumeFallback) resumeFallback.hidden = true;

    getResumeDoc()
      .then(function () {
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

  document.querySelectorAll('[data-open-resume]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (mobileNav && !mobileNav.hidden) {
        mobileNav.hidden = true;
        if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
      }
      openResumeModal();
    });
  });

  document.querySelectorAll('a[download="' + RESUME_FILENAME + '"]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      if (window.location.protocol === 'file:' || el.dataset.bypassAnnotator === '1') {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (isDownloadingResume) return;

      isDownloadingResume = true;
      showToast('Embedding active hyperlinks into PDF...');
      buildAnnotatedPdfUrl()
        .then(function (blobUrl) {
          triggerBlobDownload(blobUrl);
          showToast('Downloaded resume with clickable links');
        })
        .catch(function () {
          el.dataset.bypassAnnotator = '1';
          el.click();
          delete el.dataset.bypassAnnotator;
        })
        .finally(function () {
          isDownloadingResume = false;
        });
    });
  });

  updateZoomControls();

  if (resumeZoomOut) {
    resumeZoomOut.addEventListener('click', function () {
      setResumeZoom(resumeZoom - RESUME_ZOOM_STEP);
    });
  }

  if (resumeZoomIn) {
    resumeZoomIn.addEventListener('click', function () {
      setResumeZoom(resumeZoom + RESUME_ZOOM_STEP);
    });
  }

  if (resumeZoomReset) {
    resumeZoomReset.addEventListener('click', function () {
      setResumeZoom(1);
    });
  }

  if (resumeThemeToggle && resumeStage) {
    var themeLabel = resumeThemeToggle.querySelector('span');
    resumeThemeToggle.addEventListener('click', function () {
      resumeDark = !resumeDark;
      resumeStage.classList.toggle('is-dark', resumeDark);
      resumeThemeToggle.setAttribute('aria-pressed', String(resumeDark));
      if (themeLabel) {
        themeLabel.textContent = resumeDark ? 'Dark Mode' : 'Light Mode';
      }
    });
  }

  window.addEventListener(
    'resize',
    function () {
      if (!resumeModal || resumeModal.hidden || !resumeDoc || !resumeStage) return;
      clearTimeout(resizeResumeTimer);
      resizeResumeTimer = setTimeout(function () {
        if (Math.abs(resumeStage.clientWidth - lastResumeStageWidth) > 12) {
          renderResumePages();
        }
      }, 180);
    },
    { passive: true }
  );

  if (resumeModal) {
    resumeModal.querySelectorAll('[data-close-resume]').forEach(function (el) {
      el.addEventListener('click', closeResumeModal);
    });
    window.addEventListener('keydown', function (e) {
      if (resumeModal.hidden) return;
      if (e.key === 'Escape') {
        closeResumeModal();
      } else {
        trapModalFocus(resumeModal, e);
      }
    });
  }
})();
