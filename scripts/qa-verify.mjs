import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const DIST = path.join(ROOT, "dist");
const QA_DIR = path.join(ROOT, "_qa");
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
  ".woff2": "font/woff2",
  ".pdf": "application/pdf",
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = decodeURIComponent((req.url || "/").split("?")[0]);
      let filePath = path.join(DIST, reqPath === "/" ? "index.html" : reqPath);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        // Check if path looks like an asset file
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

async function main() {
  fs.mkdirSync(QA_DIR, { recursive: true });
  const profileDir = path.join(QA_DIR, "chrome-profile");
  fs.mkdirSync(profileDir, { recursive: true });

  const server = await startStaticServer();
  const chrome = spawn(
    CHROME_PATH,
    [
      "--headless=new",
      "--disable-gpu",
      `--remote-debugging-port=${CDP_PORT}`,
      `--user-data-dir=${profileDir}`,
      "--no-first-run",
      "--no-default-browser-check",
      "about:blank",
    ],
    { stdio: "ignore" }
  );

  const failures = [];
  const consoleErrors = [];
  const networkFailures = [];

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
      consoleErrors.push(p.exceptionDetails.exception?.description || p.exceptionDetails.text);
    });
    cdp.on("Network.responseReceived", (p) => {
      if (p.response.status >= 400 && !p.response.url.includes("favicon.ico")) {
        networkFailures.push(`${p.response.status} ${p.response.url}`);
      }
    });

    const navigateAndWait = async (url) => {
      await cdp.send("Page.navigate", { url });
      await new Promise((r) => setTimeout(r, 900));
      await cdp.eval(`(async () => {
        if (document.fonts && document.fonts.ready) await document.fonts.ready;
        // Wait for lazy routes to render
        for (let i = 0; i < 20; i++) {
          if (document.querySelector('h1')) break;
          await new Promise(r => setTimeout(r, 100));
        }
        // Trigger lazy images to verify naturalWidth
        const imgs = Array.from(document.images);
        imgs.forEach(img => { if (img.loading === 'lazy') img.loading = 'eager'; });
        await Promise.all(imgs.map(img => img.complete ? Promise.resolve() : new Promise(res => {
          img.addEventListener('load', res, { once: true });
          img.addEventListener('error', res, { once: true });
          setTimeout(res, 3000);
        })));
      })()`);
    };

    const setViewport = async (vp) => {
      await cdp.send("Emulation.setDeviceMetricsOverride", {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 1,
        mobile: vp.mobile,
      });
      await new Promise((r) => setTimeout(r, 250));
    };

    const shot = async (filename) => {
      const { data } = await cdp.send("Page.captureScreenshot", { format: "png" });
      fs.writeFileSync(path.join(QA_DIR, filename), Buffer.from(data, "base64"));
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
            .filter(i => !i.complete || i.naturalWidth === 0)
            .map(i => i.getAttribute('src'));
          const h1 = document.querySelector('h1');
          const h1Rect = h1 ? h1.getBoundingClientRect() : null;
          const primaryCta = document.querySelector('.swiss-btn-primary');
          const ctaRect = primaryCta ? primaryCta.getBoundingClientRect() : null;
          const heroImg = document.querySelector('img[fetchpriority="high"]');
          const kkhCap = document.querySelector('[data-hero-kkh-caption="true"]');
          const eoddCard = document.querySelector('[data-hero-eodd="true"]');
          const kkhCapRect = kkhCap ? kkhCap.getBoundingClientRect() : null;
          const eoddRect = eoddCard && eoddCard.offsetParent !== null ? eoddCard.getBoundingClientRect() : null;
          const heroOverlap = !!(kkhCapRect && eoddRect && !(
            eoddRect.right <= kkhCapRect.left ||
            eoddRect.left >= kkhCapRect.right ||
            eoddRect.bottom <= kkhCapRect.top ||
            eoddRect.top >= kkhCapRect.bottom
          ));
          const eoddBottom = eoddRect ? Math.round(eoddRect.bottom) : null;
          const smallTargets = Array.from(document.querySelectorAll('header button, main .swiss-btn-primary, main .swiss-btn-secondary'))
            .filter(el => el.offsetParent !== null)
            .map(el => ({ text: el.textContent?.trim(), h: Math.round(el.getBoundingClientRect().height) }))
            .filter(x => x.h < 38);
          return {
            title: document.title,
            overflow,
            brokenImgs,
            h1Bottom: h1Rect ? Math.round(h1Rect.bottom) : null,
            ctaBottom: ctaRect ? Math.round(ctaRect.bottom) : null,
            eoddBottom,
            heroOverlap,
            heroImgPriority: heroImg ? { loading: heroImg.loading, fp: heroImg.getAttribute('fetchpriority') } : null,
            smallTargets,
          };
        })()`);

        if (audit.overflow > 1) {
          failures.push(`[${vp.name}] ${route} horizontal overflow: ${audit.overflow}px`);
        }
        if (audit.brokenImgs.length > 0) {
          failures.push(`[${vp.name}] ${route} broken imgs: ${audit.brokenImgs.join(", ")}`);
        }
        if (route === "/" && (vp.name === "1440" || vp.name === "1366")) {
          if (!audit.h1Bottom || audit.h1Bottom > vp.height) {
            failures.push(`[${vp.name}] / hero h1 bottom (${audit.h1Bottom}) exceeds viewport (${vp.height})`);
          }
          if (!audit.ctaBottom || audit.ctaBottom > vp.height) {
            failures.push(`[${vp.name}] / hero primary CTA bottom (${audit.ctaBottom}) exceeds viewport (${vp.height})`);
          }
          if (audit.heroOverlap) {
            failures.push(`[${vp.name}] / hero EODD card overlaps KKH caption`);
          }
          if (audit.eoddBottom && audit.eoddBottom > vp.height) {
            failures.push(`[${vp.name}] / hero EODD card bottom (${audit.eoddBottom}) exceeds viewport (${vp.height})`);
          }
          if (!audit.heroImgPriority || audit.heroImgPriority.loading === "lazy") {
            failures.push(`[${vp.name}] / hero LCP image priority misconfigured`);
          }
        }
        if (vp.name === "390") {
          const under44 = audit.smallTargets.filter((t) => t.h < 44);
          if (under44.length > 0) {
            failures.push(`[390] ${route} touch targets <44px: ${JSON.stringify(under44)}`);
          }
        }

        // Capture key screenshots
        if (vp.name === "1440" && route === "/") await shot("home-1440.png");
        if (vp.name === "1366" && route === "/") await shot("home-1366.png");
        if (vp.name === "390" && route === "/") await shot("home-390.png");
        if (vp.name === "1440" && route === "/work/kkh") await shot("kkh-1440.png");
        if (vp.name === "1440" && route === "/work/eodd") await shot("eodd-1440.png");
        if (vp.name === "1440" && route === "/work/minimal-design") await shot("md-1440.png");
        if (vp.name === "1440" && route === "/about") await shot("about-1440.png");
      }
    }

    // 2. Capture scrolled parallax mid-page on 1440x900
    await setViewport(VIEWPORTS[0]);
    await navigateAndWait(`http://127.0.0.1:${PORT}/`);
    await cdp.eval(`window.scrollTo(0, 1550)`);
    await new Promise((r) => setTimeout(r, 600));
    await shot("home-scrolled-1440.png");

    // 3. Test reduced-motion emulation on /
    await cdp.send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: "reduce" }],
    });
    await navigateAndWait(`http://127.0.0.1:${PORT}/`);
    const reducedCheck = await cdp.eval(`(() => ({
      h1Visible: getComputedStyle(document.querySelector('h1')).opacity,
      overflow: document.documentElement.scrollWidth - window.innerWidth
    }))()`);
    if (reducedCheck.h1Visible !== "1" || reducedCheck.overflow > 1) {
      failures.push(`reduced-motion failed: ${JSON.stringify(reducedCheck)}`);
    }
    await cdp.send("Emulation.setEmulatedMedia", { features: [] });

    // 4. Test Interactive Flows
    // 4a. Grid & Rule Audit toggles + Split Wipe + Lightbox
    await navigateAndWait(`http://127.0.0.1:${PORT}/`);
    const homeInteractions = await cdp.eval(`(async () => {
      const clickBtn = (txt) => Array.from(document.querySelectorAll('button')).find(b => b.textContent?.includes(txt))?.click();
      clickBtn('12 栏栅格');
      clickBtn('规则自检');
      await new Promise(r => setTimeout(r, 150));
      const auditShown = !!document.querySelector('aside[aria-label="minimal-design 实时规则自检栏"]');
      const gridPressed = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.includes('12 栏栅格'))?.getAttribute('aria-pressed');
      // Lightbox open via Plate button
      const plateBtn = document.querySelector('figure button');
      plateBtn?.click();
      await new Promise(r => setTimeout(r, 150));
      const dialogOpen = !!document.querySelector('[role="dialog"]');
      const zoomBtn = Array.from(document.querySelectorAll('[role="dialog"] button')).find(b => b.textContent?.includes('100% 原尺寸'));
      zoomBtn?.click();
      await new Promise(r => setTimeout(r, 100));
      const zoomPressed = zoomBtn?.getAttribute('aria-pressed');
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await new Promise(r => setTimeout(r, 150));
      const dialogClosed = !document.querySelector('[role="dialog"]');
      return { auditShown, gridPressed, dialogOpen, zoomPressed, dialogClosed };
    })()`);
    if (!homeInteractions.auditShown || homeInteractions.gridPressed !== "true" || !homeInteractions.dialogOpen || homeInteractions.zoomPressed !== "true" || !homeInteractions.dialogClosed) {
      failures.push(`Home interactive flows failed: ${JSON.stringify(homeInteractions)}`);
    }

    // 4b. KKH pin + storyboard interaction
    await navigateAndWait(`http://127.0.0.1:${PORT}/work/kkh`);
    const kkhInteractions = await cdp.eval(`(async () => {
      const pin2 = Array.from(document.querySelectorAll('button')).find(b => b.getAttribute('aria-label')?.startsWith('解剖节点 2'));
      pin2?.click();
      const nextFrame = document.querySelector('button[aria-label="下一帧分镜"]');
      nextFrame?.click();
      await new Promise(r => setTimeout(r, 150));
      return {
        pin2Pressed: pin2?.getAttribute('aria-pressed'),
        bodyHas06: document.body.innerText.includes('分镜 06 / 07'),
      };
    })()`);
    if (kkhInteractions.pin2Pressed !== "true" || !kkhInteractions.bodyHas06) {
      failures.push(`KKH interactive flows failed: ${JSON.stringify(kkhInteractions)}`);
    }

    // 4c. EODD blackbox/trace switch
    await navigateAndWait(`http://127.0.0.1:${PORT}/work/eodd`);
    const eoddInteractions = await cdp.eval(`(async () => {
      const bbBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.includes('对照基线 · 单体黑盒'));
      bbBtn?.click();
      await new Promise(r => setTimeout(r, 120));
      const hasSingle = document.body.innerText.includes('系统唯一输出');
      const eoddBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.includes('EODD · 四字段轨迹'));
      eoddBtn?.click();
      await new Promise(r => setTimeout(r, 120));
      const hasStep = document.body.innerText.includes('校验者（Verifier）');
      return { hasSingle, hasStep };
    })()`);
    if (!eoddInteractions.hasSingle || !eoddInteractions.hasStep) {
      failures.push(`EODD interactive flows failed: ${JSON.stringify(eoddInteractions)}`);
    }

    // 4d. minimal-design anti-pattern toggle
    await navigateAndWait(`http://127.0.0.1:${PORT}/work/minimal-design`);
    const mdInteractions = await cdp.eval(`(async () => {
      const badOnly = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.includes('仅看 ✕ 病灶'));
      badOnly?.click();
      await new Promise(r => setTimeout(r, 120));
      return { badPressed: badOnly?.getAttribute('aria-pressed') };
    })()`);
    if (mdInteractions.badPressed !== "true") {
      failures.push(`minimal-design interactive flows failed: ${JSON.stringify(mdInteractions)}`);
    }

    cdp.close();

    if (consoleErrors.length > 0) failures.push(`Console errors: ${consoleErrors.join(" | ")}`);
    if (networkFailures.length > 0) failures.push(`Network 4xx/5xx: ${networkFailures.join(" | ")}`);

    if (failures.length > 0) {
      console.error("QA FAILURES:\n" + failures.map((f) => " - " + f).join("\n"));
      process.exitCode = 1;
    } else {
      console.log("PASS: All 7 routes x 4 viewports + reducedMotion + interactive flows + screenshots succeeded with 0 errors.");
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
