# Afnan Ahmed Khan — Junior Forward Deployed Engineer (FDE) Portfolio

Personal engineering portfolio showcasing production systems across AI accounting automation, B2B WhatsApp commerce workflows, and offline-first synchronization architectures.

> **Live Site:** [https://theafnanahmedkhan.github.io/](https://theafnanahmedkhan.github.io/)

---

## Featured Systems

- **SmartLedger.AI** — Junior Forward Deployed Engineer (FDE) supporting OCR ledger ingestion (`SmartUploads`), AI-drafted GST reconciliation with human sign-off gates (`SmartAuditor`), and two-way accounting connectors (`Tally`, `Zoho Books`, `GSTN`).
- **ZTMH Traders (`whatsapp-order-engine`)** — Automated B2B WhatsApp wholesale ordering gateway integrated with Meta Cloud API, `PHP 8` (`PDO/MySQL`), atomic rate limiting, and `AES-256 + HMAC-SHA256` Zero-IDOR verification tokens.
- **Offlo** — Offline-first collaborative Kanban & sprint workspace deployed across Web PWA and Android using local mutation queues and background MySQL reconciliation.

---

## Engineering Highlights

- **Zero-Framework Frontend:** Built cleanly with semantic HTML5, modern CSS3 3D perspective transforms, and vanilla JavaScript — no build step or runtime bundler bloat.
- **3D Exploded Isometric Stack & Scroll Choreography:** Scroll-scrubbed CSS custom properties (`--scroll-y`, `--explode`, `--tilt-rx`, `--tilt-ry`) with full `prefers-reduced-motion` accessibility support.
- **Progressive Disclosure Modals:** Compact 3-column project overview cards expanding into full System Architecture Flows, engineering decisions, and stack tags on click.
- **Full-Screen Dark Resume Showcase:** Hover `View` / `Download` actions paired with a custom dark-theme PDF.js canvas viewer (`Dark Mode` / `Light Mode`, `-` / `100%` / `+` zoom, auto-detected clickable link hotspots, and `pdf-lib` annotated PDF downloads).

---

## Project Structure

```text
theafnanahmedkhan.github.io/
├── index.html                        # Semantic portfolio & modal markup
├── styles.css                        # Dark-emerald design system, 3D transforms & responsive grids
├── script.js                         # Scroll telemetry, modal controllers & PDF.js + pdf-lib resume engine
└── assets/
    ├── afnan-ahmed-khan.jpg          # Studio portrait
    ├── og-portfolio.jpg              # OpenGraph social preview banner (1200x630)
    ├── smartledger-ai.jpg            # SmartLedger.AI dark-theme project card preview
    ├── ztmh-traders.jpg              # ZTMH Traders project card preview
    ├── offlo.jpg                     # Offlo project card preview
    └── Afnan_Ahmed_Khan_Resume.pdf   # Curriculum Vitae PDF
```

---

## Local Preview

Serve over any local HTTP server (such as WAMP Apache at `http://127.0.0.1/afnan-portfolio/` or PHP built-in server):

```bash
php -S 127.0.0.1:8095
```
