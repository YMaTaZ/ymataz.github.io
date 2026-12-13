import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const DIST = path.join(ROOT, "dist");
const DEFAULT_SHOTS_DIR =
  "C:\\Users\\20769\\.gemini\\antigravity\\brain\\97cf8460-2207-465b-8ead-eec408a6d43a\\screenshots\\atelier-v1";
const SHOTS_DIR = process.env.QA_SHOTS_DIR || DEFAULT_SHOTS_DIR;
const WORLDS_SHOTS_DIR =
  process.env.QA_WORLDS_SHOTS_DIR ||
  "C:\\Users\\20769\\.gemini\\antigravity\\brain\\97cf8460-2207-465b-8ead-eec408a6d43a\\screenshots\\worlds-v2";
const SCRATCH_TRANSITIONS_GRID =
  "C:\\Users\\20769\\.gemini\\antigravity\\brain\\97cf8460-2207-465b-8ead-eec408a6d43a\\scratch\\atelier-transitions-grid.png";
const SCRATCH_WORLDS_GRID =
  "C:\\Users\\20769\\.gemini\\antigravity\\brain\\97cf8460-2207-465b-8ead-eec408a6d43a\\scratch\\worlds-v2-grid.png";
const PROFILE_DIR = path.join(os.tmpdir(), "portfolio-web-qa-chrome-profile");
const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PORT = 4179;
const CDP_PORT = 9229;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".woff2": "font/woff2",
  ".pdf": "application/pdf",
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = decodeURIComponent((req.url || "/").split("?")[0]);
      let filePath = path.join(DIST, reqPath === "/" ? "index.html" : reqPath);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        if (/\.[a-z0-9]+$/i.test(reqPath)) {
          res.writeHead(404);
          res.end("Not found");
          return;
        }
        filePath = path.join(DIST, "index.html");
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(PORT, "127.0.0.1", () => resolve(server));
  });
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.events = new Map();
  }

  connect() {
    return new Promise((resolve, reject) => {
      this.ws.addEventListener("open", resolve, { once: true });
      this.ws.addEventListener("error", reject, { once: true });
      this.ws.addEventListener("message", (ev) => {
        const msg = JSON.parse(ev.data);
        if (msg.id && this.pending.has(msg.id)) {
          const { resolve: r, reject: j } = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          if (msg.error) j(new Error(msg.error.message));
          else r(msg.result);
        } else if (msg.method) {
          const handlers = this.events.get(msg.method) || [];
          handlers.forEach((fn) => fn(msg.params));
        }
      });
    });
  }

  on(method, fn) {
    if (!this.events.has(method)) this.events.set(method, []);
    this.events.get(method).push(fn);
  }

  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async eval(expression) {
    const res = await this.send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      throw new Error(
        "Eval exception: " +
          (res.exceptionDetails.exception?.description ||
            res.exceptionDetails.text)
      );
    }
    return res.result?.value;
  }

  close() {
    this.ws.close();
  }
}

async function waitForCDP() {
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`);
      const list = await r.json();
      const page = list.find((t) => t.type === "page");
      if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error("Chrome CDP did not become ready in time");
}

const ROUTES = [
  "/",
  "/work/kkh",
  "/work/eodd",
  "/work/minimal-design",
  "/work/cyber-newspaper",
  "/work/pet-bench",
  "/about",
];

const VIEWPORTS = [
  { name: "1440", width: 1440, height: 900, mobile: false },
  { name: "1366", width: 1366, height: 768, mobile: false },
  { name: "768", width: 768, height: 1024, mobile: true },
  { name: "390", width: 390, height: 844, mobile: true },
];

const CHAPTER_STOPS = ["0.00", "0.08", "0.32", "0.40", "0.60", "0.82", "0.99"];

const TRANSITIONS = [
  { name: "t1", start: 0.17, end: 0.225 },
  { name: "t2", start: 0.445, end: 0.5 },
  { name: "t3", start: 0.7, end: 0.755 },
  { name: "t4", start: 0.885, end: 0.915 },
];

const fmtP = (p) => Number(p).toFixed(3).replace(".", "_");

async function main() {
  fs.mkdirSync(SHOTS_DIR, { recursive: true });
  fs.mkdirSync(WORLDS_SHOTS_DIR, { recursive: true });
  fs.mkdirSync(PROFILE_DIR, { recursive: true });

  const server = await startStaticServer();
  const chrome = spawn(
    CHROME_PATH,
    [
      "--headless=new",
      "--disable-gpu",
      `--remote-debugging-port=${CDP_PORT}`,
      `--user-data-dir=${PROFILE_DIR}`,
      "--no-first-run",
      "--no-default-browser-check",
      "about:blank",
    ],
    { stdio: "ignore" }
  );

  const failures = [];
  const consoleErrors = [];
  const networkFailures = [];
  const savedShots = [];

  try {
    const wsUrl = await waitForCDP();
    const cdp = new CDPClient(wsUrl);
    await cdp.connect();
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Network.enable");
    await cdp.send("Emulation.setFocusEmulationEnabled", { enabled: true });

    cdp.on("Runtime.consoleAPICalled", (p) => {
      if (p.type === "error") {
        consoleErrors.push(p.args.map((a) => a.value || a.description).join(" "));
      }
    });
    cdp.on("Runtime.exceptionThrown", (p) => {
      consoleErrors.push(
        p.exceptionDetails.exception?.description || p.exceptionDetails.text
      );
    });
    cdp.on("Network.responseReceived", (p) => {
      if (p.response.status >= 400 && !p.response.url.includes("favicon.ico")) {
        networkFailures.push(`${p.response.status} ${p.response.url}`);
      }
    });
    cdp.on("Network.loadingFailed", (p) => {
      if (!p.canceled && p.errorText !== "net::ERR_ABORTED") {
        networkFailures.push(`FAILED ${p.type} ${p.errorText}`);
      }
    });

    const waitImagesReady = async () => {
      await cdp.eval(`(async () => {
        const imgs = Array.from(document.images);
        imgs.forEach(img => { if (img.loading === 'lazy') img.loading = 'eager'; });
        await Promise.all(imgs.map(img => img.complete ? Promise.resolve() : new Promise(res => {
          img.addEventListener('load', res, { once: true });
          img.addEventListener('error', res, { once: true });
          setTimeout(res, 4500);
        })));
      })()`);
    };

    const navigateAndWait = async (url, waitScreenshotReady = false) => {
      await cdp.send("Page.navigate", { url });
      await new Promise((r) => setTimeout(r, 700));
      if (waitScreenshotReady) {
        await cdp.eval(`(async () => {
          for (let i = 0; i < 80; i++) {
            if (document.body && document.body.id === 'screenshot-ready') break;
            await new Promise(r => setTimeout(r, 100));
          }
          if (document.fonts && document.fonts.ready) await document.fonts.ready;
          await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        })()`);
      } else {
        await cdp.eval(`(async () => {
          if (document.fonts && document.fonts.ready) await document.fonts.ready;
          for (let i = 0; i < 25; i++) {
            if (document.querySelector('h1') || document.querySelector('#atelier-stage')) break;
            await new Promise(r => setTimeout(r, 100));
          }
        })()`);
      }
      await waitImagesReady();
      await new Promise((r) => setTimeout(r, 120));
    };

    const setViewport = async (vp) => {
      await cdp.send("Emulation.setDeviceMetricsOverride", {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 1,
        mobile: vp.mobile,
      });
      await new Promise((r) => setTimeout(r, 220));
    };

    const shot = async (filename, targetDir = SHOTS_DIR) => {
      const outPath = path.join(targetDir, filename);
      const { data } = await cdp.send("Page.captureScreenshot", { format: "png" });
      fs.writeFileSync(outPath, Buffer.from(data, "base64"));
      savedShots.push(outPath);
      return outPath;
    };

    const extractVisibleTextBoxes = async (isCoverBeat) => {
      return cdp.eval(`((isCoverArg) => {
        const effectiveOpacity = (el) => {
          let cur = el, op = 1;
          while (cur && cur.nodeType === 1) {
            const cs = getComputedStyle(cur);
            if (cs.display === 'none' || cs.visibility === 'hidden' || cs.visibility === 'collapse') return 0;
            op *= parseFloat(cs.opacity || '1');
            if (op <= 0) return 0;
            cur = cur.parentElement;
          }
          return op;
        };

        const brokenImages = [];
        for (const img of document.querySelectorAll('img')) {
          if (effectiveOpacity(img) === 0) continue;
          if (!img.complete || img.naturalWidth === 0) {
            brokenImages.push(img.getAttribute('src') || 'img');
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = 1;
        canvas.height = 1;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        const resolveRgba = (cssColor, extraOp = 1) => {
          const s = String(cssColor);
          ctx.fillStyle = '#010203';
          ctx.fillStyle = s;
          if (ctx.fillStyle === '#010203') {
            ctx.fillStyle = '#040506';
            ctx.fillStyle = s;
            if (ctx.fillStyle === '#040506') return s;
          }
          ctx.clearRect(0, 0, 1, 1);
          ctx.fillRect(0, 0, 1, 1);
          const [r, g, b, aByte] = ctx.getImageData(0, 0, 1, 1).data;
          const a = Math.max(0, Math.min(1, (aByte / 255) * extraOp));
          return a >= 0.999 ? 'rgb(' + r + ', ' + g + ', ' + b + ')' : 'rgba(' + r + ', ' + g + ', ' + b + ', ' + Number(a.toFixed(4)) + ')';
        };

        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const headerEl = document.querySelector('header');
        const headerOp = headerEl ? effectiveOpacity(headerEl) : 0;
        const headerBottom = headerEl && headerOp >= 0.25 ? Math.max(0, Math.round(headerEl.getBoundingClientRect().bottom)) : 0;
        const selector = 'h1, h2, h3, h4, p, a, button, dt, dd, .cover-title, [data-qa-text]';
        const boxes = [];
        const activeDialog = document.querySelector('[role="dialog"]');
        const rootScope = activeDialog || document;

        for (const el of rootScope.querySelectorAll(selector)) {
          if (el.closest('header[class*="invisible"], .sr-only, [data-qa-ignore-contrast="true"]')) continue;
          const text = (el.innerText || el.textContent || '').trim();
          if (!text) continue;
          const hasDirectText = Array.from(el.childNodes).some(
            n => n.nodeType === Node.TEXT_NODE && n.textContent.trim().length > 0
          );
          if (el.querySelector('h1, h2, h3, p, button, a') && !hasDirectText && !el.hasAttribute('data-qa-text')) {
            continue;
          }
          // Skip container buttons/links wrapping media whose child text label is hidden at rest (e.g. Plate hover pill)
          if (!hasDirectText && !el.hasAttribute('data-qa-text')) {
            const hasVisibleTextChild = Array.from(el.querySelectorAll('*')).some(child => {
              const directChildText = Array.from(child.childNodes).some(
                n => n.nodeType === Node.TEXT_NODE && n.textContent.trim().length > 0
              );
              return directChildText && effectiveOpacity(child) >= 0.25;
            });
            if (!hasVisibleTextChild) continue;
          }
          const effOp = effectiveOpacity(el);
          if (effOp < 0.25) continue;
          const r = el.getBoundingClientRect();
          const minY = el.closest('header, [role="dialog"]') ? 0 : headerBottom;
          if (r.width < 4 || r.height < 4 || r.right <= 0 || r.left >= vw || r.bottom <= minY || r.top >= vh) continue;

          const cs = getComputedStyle(el);
          const tag = el.tagName.toLowerCase();
          const x0 = Math.max(0, Math.round(r.left));
          const y0 = Math.max(minY, Math.round(r.top));
          const x1 = Math.min(vw, Math.round(r.right));
          const y1 = Math.min(vh, Math.round(r.bottom));
          if (x1 - x0 < 8 || y1 - y0 < 14) continue;

          boxes.push({
            label: tag + ': ' + text.replace(/\\s+/g, ' ').slice(0, 36),
            color: resolveRgba(cs.color, effOp),
            fontSize: parseFloat(cs.fontSize || '16'),
            fontWeight: parseInt(cs.fontWeight || '400', 10) || 400,
            x0, y0, x1, y1,
            allowBusyBg: Boolean(isCoverArg && el.classList.contains('cover-title'))
          });
        }
        return { boxes, brokenImages };
      })(${JSON.stringify(isCoverBeat)})`);
    };

    const runContrastCheck = (pngPath, boxesJsonPath, tag) => {
      try {
        execFileSync(
          "python",
          [
            path.join(ROOT, "scripts", "check-contrast.py"),
            "--image",
            pngPath,
            "--boxes",
            boxesJsonPath,
            "--max-luma-std",
            "0.20",
          ],
          { encoding: "utf8", stdio: "pipe" }
        );
      } catch (err) {
        const out = (err.stdout || "") + "\n" + (err.stderr || "");
        const failLines = out
          .split(/\r?\n/)
          .filter((l) => l.includes("[FAIL]"))
          .join(" | ");
        failures.push(`Contrast fail [${tag}]: ${failLines || err.message}`);
      }
    };

    // 1. Audit all 7 routes across 4 viewports
    for (const vp of VIEWPORTS) {
      await setViewport(vp);
      for (const route of ROUTES) {
        const url = `http://127.0.0.1:${PORT}${route}`;
        await navigateAndWait(url);
        const audit = await cdp.eval(`(() => {
          const overflow = document.documentElement.scrollWidth - window.innerWidth;
          const brokenImgs = Array.from(document.images)
            .filter(i => {
              const cs = getComputedStyle(i);
              return cs.visibility !== 'hidden' && cs.display !== 'none' && (!i.complete || i.naturalWidth === 0);
            })
            .map(i => i.getAttribute('src'));

          const targetSelector = ${JSON.stringify(
            route === "/" || route === "/about"
              ? "header a, header button, main a, main button"
              : "header a, header button, main .swiss-btn-primary, main .swiss-btn-secondary"
          )};
          const touchTargets = Array.from(
            document.querySelectorAll(targetSelector)
          )
            .filter(el => el.offsetParent !== null && !el.closest('.sr-only'))
            .map(el => ({
              text: el.textContent?.trim() || el.getAttribute('aria-label') || el.tagName,
              h: Math.round(el.getBoundingClientRect().height),
            }));

          const badge = document.querySelector('[data-world-scene-badge]');
          const badgeRect = badge && badge.offsetParent !== null ? badge.getBoundingClientRect() : null;
          const worldAside = document.querySelector('main aside');
          const asideRect = worldAside && worldAside.offsetParent !== null ? worldAside.getBoundingClientRect() : null;
          const asideBadgeOverlap = Boolean(
            badgeRect &&
              asideRect &&
              !(
                asideRect.right <= badgeRect.left ||
                asideRect.left >= badgeRect.right ||
                asideRect.bottom <= badgeRect.top ||
                asideRect.top >= badgeRect.bottom
              )
          );

          return {
            overflow,
            brokenImgs,
            under44: touchTargets.filter(t => t.h < 44 && t.h > 0),
            asideBadgeOverlap,
            asideBottom: asideRect ? Math.round(asideRect.bottom) : null,
            badgeTop: badgeRect ? Math.round(badgeRect.top) : null,
          };
        })()`);

        if (audit.overflow > 1) {
          failures.push(`[${vp.name}] ${route} horizontal overflow: ${audit.overflow}px`);
        }
        if (audit.brokenImgs.length > 0) {
          failures.push(`[${vp.name}] ${route} broken imgs: ${audit.brokenImgs.join(", ")}`);
        }
        if (route.startsWith("/work/") && (vp.name === "1440" || vp.name === "1366") && audit.asideBadgeOverlap) {
          failures.push(
            `[${vp.name}] ${route} sticky aside (bottom=${audit.asideBottom}) overlaps badge (top=${audit.badgeTop})`
          );
        }

        if (vp.name === "390") {
          if (audit.under44.length > 0) {
            failures.push(`[390] ${route} touch targets <44px: ${JSON.stringify(audit.under44)}`);
          }
          if (route === "/") {
            await shot("mobile-390.png");
            const drawerUnder44 = await cdp.eval(`(async () => {
              const menuBtn = document.querySelector('button[aria-controls="mobile-drawer"]');
              menuBtn?.click();
              await new Promise(r => setTimeout(r, 120));
              const drawer = document.getElementById('mobile-drawer');
              const items = drawer ? Array.from(drawer.querySelectorAll('a, button')).map(el => ({
                text: el.textContent?.trim(),
                h: Math.round(el.getBoundingClientRect().height),
              })) : [];
              menuBtn?.click();
              return items.filter(x => x.h < 44);
            })()`);
            if (drawerUnder44.length > 0) {
              failures.push(`[390] mobile-drawer touch targets <44px: ${JSON.stringify(drawerUnder44)}`);
            }
          }
        }
      }
    }

    // 2. DemoLab Multi-Viewport Chapter Captures + Pixel-Contrast Audit (1440x900 & 1366x768)
    for (const vp of [VIEWPORTS[0], VIEWPORTS[1]]) {
      await setViewport(vp);
      for (const pStr of CHAPTER_STOPS) {
        const tag = `qa_${vp.name}_p${fmtP(pStr)}`;
        await navigateAndWait(
          `http://127.0.0.1:${PORT}/?screenshot=1&p=${pStr}`,
          true
        );
        const pngPath = await shot(`${tag}.png`);
        const isCover = Number(pStr) < 0.17;
        const { boxes, brokenImages } = await extractVisibleTextBoxes(isCover);
        if (brokenImages.length > 0) {
          failures.push(`[${tag}] broken imgs: ${brokenImages.join(", ")}`);
        }
        const boxesPath = path.join(SHOTS_DIR, `${tag}_boxes.json`);
        fs.writeFileSync(boxesPath, JSON.stringify({ boxes }, null, 2), "utf8");
        if (boxes.length === 0) {
          failures.push(`[${tag}] 0 visible text boxes found`);
        } else {
          runContrastCheck(pngPath, boxesPath, tag);
        }
      }
    }

    // 3. Transition Boundary Captures on 1440x900 -> stitched contact sheet
    await setViewport(VIEWPORTS[0]);
    const transitionPngs = [];
    for (const tr of TRANSITIONS) {
      const span = tr.end - tr.start;
      const samples = [
        ["pre", Math.max(0, tr.start - 0.001)],
        ["start", tr.start],
        ["25", tr.start + span * 0.25],
        ["50", tr.start + span * 0.5],
        ["95", tr.start + span * 0.95],
      ];
      for (const [label, val] of samples) {
        const pFixed = val.toFixed(4);
        await navigateAndWait(
          `http://127.0.0.1:${PORT}/?screenshot=1&p=${pFixed}`,
          true
        );
        const png = await shot(`qa_1440_${tr.name}_${label}.png`);
        transitionPngs.push([`${tr.name} ${label} (${pFixed})`, png]);
      }
    }

    // Stitch 20 transition boundary screenshots into 4x5 contact sheet
    const stitchScript = `
import json, sys
from PIL import Image, ImageDraw
items = json.loads(sys.argv[1])
out_path = sys.argv[2]
cols, rows = 5, 4
cw, ch, pad = 320, 210, 10
canvas = Image.new('RGB', (cols*cw + (cols+1)*pad, rows*ch + (rows+1)*pad), (18, 17, 15))
draw = ImageDraw.Draw(canvas)
for i, (lbl, p) in enumerate(items):
    r, c = i // cols, i % cols
    x0, y0 = pad + c*(cw+pad), pad + r*(ch+pad)
    im = Image.open(p).convert('RGB').resize((cw, ch-22), Image.Resampling.LANCZOS)
    canvas.paste(im, (x0, y0))
    draw.rectangle([x0, y0+ch-22, x0+cw-1, y0+ch-1], fill=(28, 27, 25))
    draw.text((x0+6, y0+ch-17), lbl, fill=(239, 235, 225))
canvas.save(out_path)
`;
    execFileSync("python", ["-c", stitchScript, JSON.stringify(transitionPngs), SCRATCH_TRANSITIONS_GRID]);

    // 4. Reduced Motion Emulation Check on / and /work/kkh
    await cdp.send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: "reduce" }],
    });
    for (const rp of ["0.00", "0.60", "0.99"]) {
      await navigateAndWait(
        `http://127.0.0.1:${PORT}/?screenshot=1&reducedMotion=1&p=${rp}`,
        true
      );
      const rmState = await cdp.eval(`(() => {
        const h1 = document.querySelector('h1, h2');
        return {
          h1Opacity: h1 ? getComputedStyle(h1).opacity : null,
          overflow: document.documentElement.scrollWidth - window.innerWidth,
        };
      })()`);
      if (rmState.h1Opacity !== "1" || rmState.overflow > 1) {
        failures.push(`reduced-motion p=${rp} failed: ${JSON.stringify(rmState)}`);
      }
    }
    await navigateAndWait(`http://127.0.0.1:${PORT}/work/kkh`);
    await cdp.send("Emulation.setEmulatedMedia", { features: [] });

    // 5. Interactive Atelier Flows + CaseInspectionModal + Pixel Contrast Audit
    await navigateAndWait(`http://127.0.0.1:${PORT}/`);
    const heroCheck = await cdp.eval(`(async () => {
      const header = document.querySelector('header');
      const hiddenAtZero = header ? getComputedStyle(header).opacity === '0' : false;
      document.querySelector('[data-hero-explore="true"]')?.click();
      await new Promise(r => setTimeout(r, 1100));
      return {
        hiddenAtZero,
        navActive: header?.getAttribute('data-nav-active'),
        navTheme: header?.getAttribute('data-nav-theme'),
      };
    })()`);
    if (!heroCheck.hiddenAtZero || heroCheck.navActive !== "plinth" || heroCheck.navTheme !== "light") {
      failures.push(`Hero chrome hide or scroll-to-plinth nav sync failed: ${JSON.stringify(heroCheck)}`);
    }

    const modalCheck = await cdp.eval(`(async () => {
      document.querySelector('[data-open-case="kkh"]')?.click();
      await new Promise(r => setTimeout(r, 350));
      const dialog = document.querySelector('[data-darkroom-case="kkh"]');
      const pin2 = dialog?.querySelector('[data-modal-pin="kkh-pin-2"]');
      pin2?.click();
      await new Promise(r => setTimeout(r, 180));
      const readout = dialog?.querySelector('[data-modal-pin-readout="true"]')?.textContent || '';
      return { open: Boolean(dialog), readoutHasPrivacy: readout.includes('隐私') };
    })()`);
    if (!modalCheck.open || !modalCheck.readoutHasPrivacy) {
      failures.push(`CaseInspectionModal open or pin toggle failed: ${JSON.stringify(modalCheck)}`);
    }
    const modalKkhPng = await shot("modal-kkh-1440.png");
    const { boxes: modalBoxes } = await extractVisibleTextBoxes(false);
    const modalBoxesPath = path.join(SHOTS_DIR, "modal-kkh-1440_boxes.json");
    fs.writeFileSync(modalBoxesPath, JSON.stringify({ boxes: modalBoxes }, null, 2), "utf8");
    runContrastCheck(modalKkhPng, modalBoxesPath, "modal-kkh-1440");

    const modalNextEsc = await cdp.eval(`(async () => {
      document.querySelector('[data-modal-next="true"]')?.click();
      await new Promise(r => setTimeout(r, 320));
      const isEodd = Boolean(document.querySelector('[data-darkroom-case="eodd"]'));
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await new Promise(r => setTimeout(r, 250));
      const closed = !document.querySelector('[role="dialog"]');
      const lenisResumed = !document.documentElement.classList.contains('lenis-stopped') && document.body.style.overflow !== 'hidden';
      return { isEodd, closed, lenisResumed };
    })()`);
    if (!modalNextEsc.isEodd || !modalNextEsc.closed || !modalNextEsc.lenisResumed) {
      failures.push(`CaseInspectionModal next/Esc failed: ${JSON.stringify(modalNextEsc)}`);
    }
    await shot("qa_after_esc_1440.png");

    // 6. Navbar 自检 popover & /work/* Regression Checks
    const inspectorCheck = await cdp.eval(`(async () => {
      const auditTrigger = Array.from(document.querySelectorAll('header button')).find(b => b.textContent?.includes('自检'));
      auditTrigger?.click();
      await new Promise(r => setTimeout(r, 150));
      const pop = document.getElementById('nav-audit-popover');
      const gridBtn = Array.from(pop?.querySelectorAll('button') || []).find(b => b.textContent?.includes('12 栏栅格'));
      const ruleBtn = Array.from(pop?.querySelectorAll('button') || []).find(b => b.textContent?.includes('规则自检'));
      gridBtn?.click();
      ruleBtn?.click();
      await new Promise(r => setTimeout(r, 150));
      const auditShown = Boolean(document.querySelector('aside[aria-label="minimal-design 实时规则自检栏"]'));
      gridBtn?.click();
      ruleBtn?.click();
      auditTrigger?.click();
      return { popOpen: Boolean(pop), auditShown };
    })()`);
    if (!inspectorCheck.popOpen || !inspectorCheck.auditShown) {
      failures.push(`Navbar 自检 popover failed: ${JSON.stringify(inspectorCheck)}`);
    }

    await navigateAndWait(`http://127.0.0.1:${PORT}/work/kkh`);
    const kkhOk = await cdp.eval(`(() => {
      const badge = document.querySelector('[data-world-scene-badge]')?.textContent?.trim() || '';
      return badge.includes('01/');
    })()`);
    if (!kkhOk) failures.push("/work/kkh world scene badge missing");

    // 7. Phase 2: 5 Case Worlds 3-Plane Opening + Mid/Late Scenes + Wipe + Contrast + Interactive Suite
    const WORK_CASES = [
      { slug: "kkh", openTheme: "light", midScene: 2, midTheme: "light" },
      { slug: "eodd", openTheme: "dark", midScene: 1, midTheme: "dark" },
      { slug: "minimal-design", openTheme: "light", midScene: 1, midTheme: "light" },
      { slug: "cyber-newspaper", openTheme: "dark", midScene: 2, midTheme: "light" },
      { slug: "pet-bench", openTheme: "light", midScene: 1, midTheme: "light" },
    ];
    const worldGridPngs = [];

    for (const vp of [VIEWPORTS[0], VIEWPORTS[1]]) {
      await setViewport(vp);
      for (const item of WORK_CASES) {
        const tag = `${vp.name}_${item.slug}_scene0`;
        await navigateAndWait(
          `http://127.0.0.1:${PORT}/work/${item.slug}?screenshot=1&scene=0`,
          true
        );
        const stateCheck = await cdp.eval(`(() => {
          const mono = document.querySelector('[data-world-monogram]');
          const monoOp = mono ? parseFloat(getComputedStyle(mono).opacity || '0') : 0;
          const monoRect = mono && monoOp > 0.5 ? mono.getBoundingClientRect() : null;
          const badge = document.querySelector('[data-world-scene-badge]');
          const badgeRect = badge ? badge.getBoundingClientRect() : null;
          const aside = document.querySelector('main aside');
          const asideRect = aside ? aside.getBoundingClientRect() : null;
          const overlaps = (a, b) => Boolean(a && b && !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom));
          return {
            planes: document.querySelector('[data-world-planes]')?.getAttribute('data-world-planes'),
            navTheme: document.querySelector('header')?.getAttribute('data-nav-theme'),
            monoVisible: Boolean(monoRect && monoRect.width > 40 && monoRect.height > 20),
            monoOverlapAside: overlaps(monoRect, asideRect),
            monoOverlapBadge: overlaps(monoRect, badgeRect),
          };
        })()`);
        if (
          stateCheck.planes !== "3" ||
          stateCheck.navTheme !== item.openTheme ||
          !stateCheck.monoVisible ||
          stateCheck.monoOverlapAside ||
          stateCheck.monoOverlapBadge
        ) {
          failures.push(
            `[${tag}] plane/theme/monogram check failed: ${JSON.stringify(stateCheck)} (expected 3 / ${item.openTheme}, clear monogram)`
          );
        }
        const pngPath = await shot(`${tag}.png`, WORLDS_SHOTS_DIR);
        const { boxes, brokenImages } = await extractVisibleTextBoxes(false);
        if (brokenImages.length > 0) {
          failures.push(`[${tag}] broken imgs: ${brokenImages.join(", ")}`);
        }
        const boxesPath = path.join(WORLDS_SHOTS_DIR, `${tag}_boxes.json`);
        fs.writeFileSync(boxesPath, JSON.stringify({ boxes }, null, 2), "utf8");
        runContrastCheck(pngPath, boxesPath, tag);
        if (vp.name === "1440") {
          worldGridPngs.push([`${item.slug} open (1440)`, pngPath]);
        }
      }
    }

    await setViewport(VIEWPORTS[0]);
    for (const item of WORK_CASES) {
      const tag = `1440_${item.slug}_scene${item.midScene}`;
      await navigateAndWait(
        `http://127.0.0.1:${PORT}/work/${item.slug}?screenshot=1&scene=${item.midScene}`,
        true
      );
      const navTheme = await cdp.eval(
        `document.querySelector('header')?.getAttribute('data-nav-theme')`
      );
      if (navTheme !== item.midTheme) {
        failures.push(`[${tag}] nav theme ${navTheme} != ${item.midTheme}`);
      }
      const pngPath = await shot(`${tag}.png`, WORLDS_SHOTS_DIR);
      const { boxes, brokenImages } = await extractVisibleTextBoxes(false);
      if (brokenImages.length > 0) {
        failures.push(`[${tag}] broken imgs: ${brokenImages.join(", ")}`);
      }
      const boxesPath = path.join(WORLDS_SHOTS_DIR, `${tag}_boxes.json`);
      fs.writeFileSync(boxesPath, JSON.stringify({ boxes }, null, 2), "utf8");
      runContrastCheck(pngPath, boxesPath, tag);
      worldGridPngs.push([`${item.slug} scene ${item.midScene}`, pngPath]);
    }

    // Mid-wipe boundary capture on /work/kkh (scene=1, wipe=0.5)
    await navigateAndWait(
      `http://127.0.0.1:${PORT}/work/kkh?screenshot=1&scene=1&wipe=0.5`,
      true
    );
    const wipePng = await shot(`1440_kkh_wipe50.png`, WORLDS_SHOTS_DIR);
    worldGridPngs.push([`kkh wipe 50%`, wipePng]);

    // Mobile 390x844 captures for /work/kkh & /work/eodd
    await setViewport(VIEWPORTS[3]);
    for (const slug of ["kkh", "eodd"]) {
      await navigateAndWait(`http://127.0.0.1:${PORT}/work/${slug}`);
      const mAudit = await cdp.eval(`(() => ({
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        planes: document.querySelector('[data-world-planes]')?.getAttribute('data-world-planes'),
      }))()`);
      if (mAudit.overflow > 1 || mAudit.planes !== "3") {
        failures.push(`[mobile-390 ${slug}] audit failed: ${JSON.stringify(mAudit)}`);
      }
      const mPng = await shot(`mobile-${slug}-390.png`, WORLDS_SHOTS_DIR);
      worldGridPngs.push([`${slug} mobile 390`, mPng]);
    }

    // Case interactive flows + reducedMotion at 1440x900
    await setViewport(VIEWPORTS[0]);
    await navigateAndWait(`http://127.0.0.1:${PORT}/work/kkh`);
    const kkhFlow = await cdp.eval(`(async () => {
      const nextBtn = document.querySelector('button[aria-label="下一帧分镜"]');
      const before = document.getElementById('kkh-storyboard')?.textContent?.includes('分镜 05 / 07');
      nextBtn?.click();
      await new Promise(r => setTimeout(r, 120));
      const after = document.getElementById('kkh-storyboard')?.textContent?.includes('分镜 06 / 07');
      const pin2 = document.querySelector('#kkh-ui button[aria-label^="解剖节点 2"]');
      pin2?.click();
      await new Promise(r => setTimeout(r, 120));
      const pinPressed = pin2?.getAttribute('aria-pressed') === 'true';
      const zoomBtn = document.querySelector('#kkh-ui button[aria-label^="放大查看"]');
      zoomBtn?.click();
      await new Promise(r => setTimeout(r, 200));
      const dialogOpen = Boolean(document.querySelector('[role="dialog"]'));
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await new Promise(r => setTimeout(r, 160));
      const dialogClosed = !document.querySelector('[role="dialog"]');
      return { before, after, pinPressed, dialogOpen, dialogClosed };
    })()`);
    if (!kkhFlow.before || !kkhFlow.after || !kkhFlow.pinPressed || !kkhFlow.dialogOpen || !kkhFlow.dialogClosed) {
      failures.push(`/work/kkh interactive regression failed: ${JSON.stringify(kkhFlow)}`);
    }

    await navigateAndWait(`http://127.0.0.1:${PORT}/work/eodd`);
    const eoddFlow = await cdp.eval(`(async () => {
      const simBtns = Array.from(document.querySelectorAll('#eodd-simulator [role="group"] button'));
      simBtns[0]?.click();
      await new Promise(r => setTimeout(r, 120));
      const hasBlackbox = document.getElementById('eodd-simulator')?.textContent?.includes('系统唯一输出');
      simBtns[1]?.click();
      await new Promise(r => setTimeout(r, 120));
      const hasTrace = document.getElementById('eodd-simulator')?.textContent?.includes('推理日志');
      return { hasBlackbox, hasTrace };
    })()`);
    if (!eoddFlow.hasBlackbox || !eoddFlow.hasTrace) {
      failures.push(`/work/eodd interactive simulator failed: ${JSON.stringify(eoddFlow)}`);
    }

    await navigateAndWait(`http://127.0.0.1:${PORT}/work/minimal-design`);
    const mdFlow = await cdp.eval(`(async () => {
      const step1 = Array.from(document.querySelectorAll('#md-pipeline button')).find(b => b.textContent?.includes('定两条轴'));
      step1?.click();
      await new Promise(r => setTimeout(r, 100));
      const stepOk = document.getElementById('md-pipeline')?.textContent?.includes('STEP 01 / 07');
      const paperSwatch = document.querySelector('#md-thresholds button[aria-label^="Paper "]');
      paperSwatch?.click();
      await new Promise(r => setTimeout(r, 100));
      const swatchOk = document.getElementById('md-thresholds')?.textContent?.includes('主纸面底');
      const goodBtn = Array.from(document.querySelectorAll('#md-antipatterns [role="group"] button')).find(b => b.textContent?.includes('仅看 ✓ 通过'));
      goodBtn?.click();
      await new Promise(r => setTimeout(r, 100));
      const labOk = goodBtn?.getAttribute('aria-pressed') === 'true';
      return { stepOk, swatchOk, labOk };
    })()`);
    if (!mdFlow.stepOk || !mdFlow.swatchOk || !mdFlow.labOk) {
      failures.push(`/work/minimal-design interactive flow failed: ${JSON.stringify(mdFlow)}`);
    }

    await navigateAndWait(`http://127.0.0.1:${PORT}/work/cyber-newspaper`);
    const cnFlow = await cdp.eval(`(async () => {
      const initialTheme = document.querySelector('header')?.getAttribute('data-nav-theme');
      const morningBtn = Array.from(document.querySelectorAll('main aside button')).find(b => b.textContent?.includes('晨光读报桌'));
      morningBtn?.click();
      await new Promise(r => setTimeout(r, 1050));
      const dawnTheme = document.querySelector('header')?.getAttribute('data-nav-theme');
      return { initialTheme, dawnTheme };
    })()`);
    if (cnFlow.initialTheme !== "dark" || cnFlow.dawnTheme !== "light") {
      failures.push(`/work/cyber-newspaper dark->light dawn theme transition failed: ${JSON.stringify(cnFlow)}`);
    }

    await cdp.send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: "reduce" }],
    });
    for (const rmRoute of ["/work/kkh?screenshot=1&reducedMotion=1&scene=0", "/work/eodd?screenshot=1&reducedMotion=1&scene=0"]) {
      await navigateAndWait(`http://127.0.0.1:${PORT}${rmRoute}`, true);
      const rmRes = await cdp.eval(`(() => ({
        h1Op: getComputedStyle(document.querySelector('h1')).opacity,
        overflow: document.documentElement.scrollWidth - window.innerWidth,
      }))()`);
      if (rmRes.h1Op !== "1" || rmRes.overflow > 1) {
        failures.push(`reduced-motion ${rmRoute} failed: ${JSON.stringify(rmRes)}`);
      }
    }
    await cdp.send("Emulation.setEmulatedMedia", { features: [] });

    // Stitch Phase 2 screenshots grid
    const stitchWorldsScript = `
import json, math, sys
from PIL import Image, ImageDraw
items = json.loads(sys.argv[1])
out_path = sys.argv[2]
cols = 4
cw, ch, pad = 360, 232, 12
rows = max(1, math.ceil(len(items) / cols))
canvas = Image.new('RGB', (cols*cw + (cols+1)*pad, rows*ch + (rows+1)*pad), (18, 17, 15))
draw = ImageDraw.Draw(canvas)
for i, (lbl, p) in enumerate(items):
    r, c = i // cols, i % cols
    x0, y0 = pad + c*(cw+pad), pad + r*(ch+pad)
    im = Image.open(p).convert('RGB').resize((cw, ch-24), Image.Resampling.LANCZOS)
    canvas.paste(im, (x0, y0))
    draw.rectangle([x0, y0+ch-24, x0+cw-1, y0+ch-1], fill=(28, 27, 25))
    draw.text((x0+6, y0+ch-18), lbl, fill=(239, 235, 225))
canvas.save(out_path)
`;
    execFileSync("python", ["-c", stitchWorldsScript, JSON.stringify(worldGridPngs), SCRATCH_WORLDS_GRID]);

    cdp.close();

    if (consoleErrors.length > 0) failures.push(`Console errors: ${consoleErrors.join(" | ")}`);
    if (networkFailures.length > 0) failures.push(`Network 4xx/5xx: ${networkFailures.join(" | ")}`);

    if (failures.length > 0) {
      console.error("QA FAILURES:\n" + failures.map((f) => " - " + f).join("\n"));
      process.exitCode = 1;
    } else {
      console.log(
        `PASS: Phase 1 (Atelier + Modal + 4 transitions) + Phase 2 (5 Case Worlds x 3-plane + contrast audits + wipe + interactions) + ${savedShots.length} screenshots succeeded with 0 errors.`
      );
      console.log(`TRANSITION_GRID: ${SCRATCH_TRANSITIONS_GRID}`);
      console.log(`WORLDS_GRID: ${SCRATCH_WORLDS_GRID}`);
    }
  } finally {
    chrome.kill();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
