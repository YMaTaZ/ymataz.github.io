import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const DIST = path.join(ROOT, "dist");
const DEFAULT_SHOTS_DIR =
  "C:\\Users\\20769\\.gemini\\antigravity\\brain\\7d79a20a-b3f5-42d1-87de-2159b137689e\\screenshots";
const SHOTS_DIR = process.env.QA_SHOTS_DIR || DEFAULT_SHOTS_DIR;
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

async function main() {
  fs.mkdirSync(SHOTS_DIR, { recursive: true });
  fs.mkdirSync(PROFILE_DIR, { recursive: true });

  // Verify build artifacts include separate vendor-three chunk
  const distAssetsDir = path.join(DIST, "assets");
  const distAssets = fs.existsSync(distAssetsDir) ? fs.readdirSync(distAssetsDir) : [];
  const hasVendorThree = distAssets.some((f) => /^vendor-three-.*\.js$/.test(f));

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

  if (!hasVendorThree) {
    failures.push("Build check: vendor-three-*.js chunk missing in dist/assets");
  }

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
          setTimeout(res, 4000);
        })));
      })()`);
    };

    const navigateAndWait = async (url) => {
      await cdp.send("Page.navigate", { url });
      await new Promise((r) => setTimeout(r, 800));
      await cdp.eval(`(async () => {
        if (document.fonts && document.fonts.ready) await document.fonts.ready;
        for (let i = 0; i < 25; i++) {
          if (document.querySelector('h1') || document.querySelector('#dossier')) break;
          await new Promise(r => setTimeout(r, 100));
        }
      })()`);
      await waitImagesReady();
      await new Promise((r) => setTimeout(r, 150));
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
      const outPath = path.join(SHOTS_DIR, filename);
      const { data } = await cdp.send("Page.captureScreenshot", { format: "png" });
      fs.writeFileSync(outPath, Buffer.from(data, "base64"));
      savedShots.push(outPath);
      return outPath;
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

          const openBtn = document.querySelector('[data-open-dossier="true"]');
          const openBtnRect = openBtn && openBtn.offsetParent !== null ? openBtn.getBoundingClientRect() : null;
          const portraitImg = Array.from(document.images).find(
            i => (i.getAttribute('src') || '').includes('dossier-portrait-bw') && i.getBoundingClientRect().width > 40
          );
          const portraitRect = portraitImg ? portraitImg.getBoundingClientRect() : null;

          const touchTargets = Array.from(
            document.querySelectorAll(
              'header a, header button, main .swiss-btn-primary, main .swiss-btn-secondary, main [data-pillar-tab], main [data-open-dossier], main [data-open-pillar-spread]'
            )
          )
            .filter(el => el.offsetParent !== null)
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
            title: document.title,
            overflow,
            brokenImgs,
            openBtnBottom: openBtnRect ? Math.round(openBtnRect.bottom) : null,
            portraitBottom: portraitRect ? Math.round(portraitRect.bottom) : null,
            portraitOk: Boolean(portraitImg && portraitImg.complete && portraitImg.naturalWidth > 0),
            under44: touchTargets.filter(t => t.h < 44),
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
            `[${vp.name}] ${route} left sticky aside (bottom=${audit.asideBottom}) overlaps [data-world-scene-badge] (top=${audit.badgeTop})`
          );
        }

        // Scene 1 initial desktop check: closed dossier + mosaic portrait + open CTA above fold
        if (route === "/" && (vp.name === "1440" || vp.name === "1366")) {
          if (!audit.portraitOk || !audit.portraitBottom || audit.portraitBottom > vp.height) {
            failures.push(
              `[${vp.name}] / Scene 1 mosaic portrait not visible above fold (ok=${audit.portraitOk}, bottom=${audit.portraitBottom})`
            );
          }
          if (!audit.openBtnBottom || audit.openBtnBottom > vp.height) {
            failures.push(
              `[${vp.name}] / Scene 1 [data-open-dossier] not visible above fold (bottom=${audit.openBtnBottom})`
            );
          }
        }

        if (vp.name === "390") {
          if (audit.under44.length > 0) {
            failures.push(
              `[390] ${route} touch targets <44px: ${JSON.stringify(audit.under44)}`
            );
          }
          if (route === "/") {
            await shot("mobile-390.png");
            // Also verify mobile drawer items are >=44px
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

    // 2. Reduced Motion Emulation Check on / and /work/kkh
    await setViewport(VIEWPORTS[0]);
    await cdp.send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: "reduce" }],
    });
    await navigateAndWait(`http://127.0.0.1:${PORT}/`);
    const reducedHome = await cdp.eval(`(() => {
      const sheet1 = document.getElementById('dossier-sheet-1');
      const h1 = document.querySelector('h1');
      return {
        sheet1Hidden: sheet1?.getAttribute('aria-hidden'),
        h1Opacity: h1 ? getComputedStyle(h1).opacity : null,
        overflow: document.documentElement.scrollWidth - window.innerWidth,
      };
    })()`);
    if (
      reducedHome.sheet1Hidden !== "false" ||
      reducedHome.h1Opacity !== "1" ||
      reducedHome.overflow > 1
    ) {
      failures.push(`reduced-motion / failed: ${JSON.stringify(reducedHome)}`);
    }

    await navigateAndWait(`http://127.0.0.1:${PORT}/work/kkh`);
    const reducedKkh = await cdp.eval(`(() => {
      const h1 = document.querySelector('h1');
      const brokenImgs = Array.from(document.images)
        .filter(i => !i.complete || i.naturalWidth === 0)
        .map(i => i.getAttribute('src'));
      return {
        h1Opacity: h1 ? getComputedStyle(h1).opacity : null,
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        brokenImgs,
      };
    })()`);
    if (
      reducedKkh.h1Opacity !== "1" ||
      reducedKkh.overflow > 1 ||
      reducedKkh.brokenImgs.length > 0
    ) {
      failures.push(`reduced-motion /work/kkh failed: ${JSON.stringify(reducedKkh)}`);
    }
    await cdp.send("Emulation.setEmulatedMedia", { features: [] });

    // 3. Desktop 1440x900 Spatial & Legacy Interactive Verification
    await setViewport(VIEWPORTS[0]);
    await navigateAndWait(`http://127.0.0.1:${PORT}/`);

    // 3a. Scene 1 Dossier Opening & Sheet 1 <-> Sheet 2 Shuffle
    await shot("scene1-closed-1440.png");

    const openStep1 = await cdp.eval(`(async () => {
      const btn = document.querySelector('[data-open-dossier="true"]');
      btn?.click();
      await new Promise(r => setTimeout(r, 2600));
      const sheet1 = document.getElementById('dossier-sheet-1');
      const sheet2 = document.getElementById('dossier-sheet-2');
      const rect1 = sheet1 ? sheet1.getBoundingClientRect() : null;
      return {
        sheet1Hidden: sheet1?.getAttribute('aria-hidden'),
        sheet2Hidden: sheet2?.getAttribute('aria-hidden'),
        sheet1Width: rect1 ? Math.round(rect1.width) : 0,
      };
    })()`);
    if (
      openStep1.sheet1Hidden !== "false" ||
      openStep1.sheet2Hidden !== "true" ||
      openStep1.sheet1Width < 300
    ) {
      failures.push(`Scene 1 Sheet 1 open failed: ${JSON.stringify(openStep1)}`);
    }
    await shot("scene1-sheet1-1440.png");

    const openStep2 = await cdp.eval(`(async () => {
      const nextBtn = document.querySelector('[data-dossier-next-sheet="true"]');
      nextBtn?.click();
      await new Promise(r => setTimeout(r, 700));
      const sheet1 = document.getElementById('dossier-sheet-1');
      const sheet2 = document.getElementById('dossier-sheet-2');
      return {
        sheet1Hidden: sheet1?.getAttribute('aria-hidden'),
        sheet2Hidden: sheet2?.getAttribute('aria-hidden'),
      };
    })()`);
    if (openStep2.sheet2Hidden !== "false" || openStep2.sheet1Hidden !== "true") {
      failures.push(`Scene 1 Sheet 2 shuffle failed: ${JSON.stringify(openStep2)}`);
    }
    await shot("scene1-sheet2-1440.png");

    const backStep1 = await cdp.eval(`(async () => {
      const prevBtn = document.querySelector('[data-dossier-prev-sheet="true"]');
      prevBtn?.click();
      await new Promise(r => setTimeout(r, 700));
      const sheet1 = document.getElementById('dossier-sheet-1');
      const sheet2 = document.getElementById('dossier-sheet-2');
      return {
        sheet1Hidden: sheet1?.getAttribute('aria-hidden'),
        sheet2Hidden: sheet2?.getAttribute('aria-hidden'),
      };
    })()`);
    if (backStep1.sheet1Hidden !== "false" || backStep1.sheet2Hidden !== "true") {
      failures.push(`Scene 1 prev sheet failed: ${JSON.stringify(backStep1)}`);
    }

    // Advance back to Sheet 2 and enter #hall
    const enterHall = await cdp.eval(`(async () => {
      document.querySelector('[data-dossier-next-sheet="true"]')?.click();
      await new Promise(r => setTimeout(r, 650));
      document.querySelector('[data-enter-hall="true"]')?.click();
      await new Promise(r => setTimeout(r, 950));
      const hall = document.getElementById('hall');
      const header = document.querySelector('header');
      return {
        hallTop: hall ? Math.round(hall.getBoundingClientRect().top) : null,
        scrollY: Math.round(window.scrollY),
        navActive: header?.getAttribute('data-nav-active'),
        navTheme: header?.getAttribute('data-nav-theme'),
      };
    })()`);
    if (
      enterHall.hallTop === null ||
      Math.abs(enterHall.hallTop) > 150 ||
      enterHall.navActive !== "hall" ||
      enterHall.navTheme !== "dark"
    ) {
      failures.push(`Scene 1 [data-enter-hall] or Navbar sync failed: ${JSON.stringify(enterHall)}`);
    }
    await shot("scene2-hall-1440.png");

    // 3a2. Navbar explicit toggle check: clicking 00 档案 -> light + dossier active, then 01 展厅 -> dark + hall active
    const navToggleCheck = await cdp.eval(`(async () => {
      const dossierLink = Array.from(document.querySelectorAll('header nav a')).find(a => a.textContent?.includes('00 档案'));
      const hallLink = Array.from(document.querySelectorAll('header nav a')).find(a => a.textContent?.includes('01 展厅'));
      dossierLink?.click();
      await new Promise(r => setTimeout(r, 900));
      const h = document.querySelector('header');
      const stateAtDossier = {
        active: h?.getAttribute('data-nav-active'),
        theme: h?.getAttribute('data-nav-theme'),
        dossierCurrent: dossierLink?.getAttribute('aria-current'),
        hallCurrent: hallLink?.getAttribute('aria-current'),
      };
      hallLink?.click();
      await new Promise(r => setTimeout(r, 900));
      const stateAtHall = {
        active: h?.getAttribute('data-nav-active'),
        theme: h?.getAttribute('data-nav-theme'),
        dossierCurrent: dossierLink?.getAttribute('aria-current'),
        hallCurrent: hallLink?.getAttribute('aria-current'),
      };
      return { stateAtDossier, stateAtHall };
    })()`);
    if (
      navToggleCheck.stateAtDossier.active !== "dossier" ||
      navToggleCheck.stateAtDossier.theme !== "light" ||
      navToggleCheck.stateAtDossier.dossierCurrent !== "location" ||
      navToggleCheck.stateAtHall.active !== "hall" ||
      navToggleCheck.stateAtHall.theme !== "dark" ||
      navToggleCheck.stateAtHall.hallCurrent !== "location"
    ) {
      failures.push(`Navbar 00/01 sync & dark/light transition failed: ${JSON.stringify(navToggleCheck)}`);
    }

    // 3b. Scene 2 Archive Hall Pillar Switching + Spread Overlay + 4-Field Briefing
    const hallPillarCheck = await cdp.eval(`(async () => {
      const tab2 = document.querySelector('[data-pillar-tab="II"]');
      tab2?.click();
      await new Promise(r => setTimeout(r, 250));
      const hallText2 = document.getElementById('hall')?.innerText || '';

      const tab3 = document.querySelector('[data-pillar-tab="III"]');
      tab3?.click();
      await new Promise(r => setTimeout(r, 250));
      const hallText3 = document.getElementById('hall')?.innerText || '';

      const tab1 = document.querySelector('[data-pillar-tab="I"]');
      tab1?.click();
      await new Promise(r => setTimeout(r, 250));
      const hallText1 = document.getElementById('hall')?.innerText || '';

      return {
        hasPillar2: hallText2.includes('PILLAR II') && hallText2.includes('minimal-design'),
        hasPillar3: hallText3.includes('PILLAR III') && hallText3.includes('人宠共享公共座椅'),
        hasPillar1: hallText1.includes('PILLAR I') && hallText1.includes('KKH'),
      };
    })()`);
    if (!hallPillarCheck.hasPillar2 || !hallPillarCheck.hasPillar3 || !hallPillarCheck.hasPillar1) {
      failures.push(`Scene 2 pillar switching failed: ${JSON.stringify(hallPillarCheck)}`);
    }

    const spreadOpenCheck = await cdp.eval(`(async () => {
      document.querySelector('[data-open-pillar-spread="true"]')?.click();
      await new Promise(r => setTimeout(r, 300));
      const dialog = document.querySelector('[role="dialog"]');
      const folders = dialog ? Array.from(dialog.querySelectorAll('[data-dossier-folder]')) : [];
      const imgs = dialog ? Array.from(dialog.querySelectorAll('img')) : [];
      imgs.forEach(i => { if (i.loading === 'lazy') i.loading = 'eager'; });
      await Promise.all(imgs.map(i => i.complete ? Promise.resolve() : new Promise(res => {
        i.addEventListener('load', res, { once: true });
        i.addEventListener('error', res, { once: true });
        setTimeout(res, 3000);
      })));
      const brokenSpreadImgs = imgs.filter(i => !i.complete || i.naturalWidth === 0).map(i => i.getAttribute('src'));

      return {
        dialogOpen: Boolean(dialog),
        folderCount: folders.length,
        brokenSpreadImgs,
      };
    })()`);
    if (
      !spreadOpenCheck.dialogOpen ||
      spreadOpenCheck.folderCount !== 2 ||
      spreadOpenCheck.brokenSpreadImgs.length > 0
    ) {
      failures.push(`Scene 2 Spread folder view failed: ${JSON.stringify(spreadOpenCheck)}`);
    }
    await shot("scene2-spread-folders-1440.png");

    const spreadBriefingCheck = await cdp.eval(`(async () => {
      const dialog = document.querySelector('[role="dialog"]');
      const folders = dialog ? Array.from(dialog.querySelectorAll('[data-dossier-folder]')) : [];
      // Click folder 1 to open 4-field briefing sheet
      folders[0]?.click();
      await new Promise(r => setTimeout(r, 250));
      const sheet1 = dialog?.querySelector('[data-briefing-sheet]');
      const sheet1Id = sheet1?.getAttribute('data-briefing-sheet');
      const sheet1Text = sheet1?.textContent || '';
      const has4Fields =
        sheet1Text.includes('项目背景') &&
        sheet1Text.includes('核心痛点') &&
        sheet1Text.includes('如何解决痛点') &&
        sheet1Text.includes('项目成果');

      return {
        sheet1Id,
        has4Fields,
      };
    })()`);
    if (!spreadBriefingCheck.sheet1Id || !spreadBriefingCheck.has4Fields) {
      failures.push(`Scene 2 Spread briefing failed: ${JSON.stringify(spreadBriefingCheck)}`);
    }
    await shot("scene2-spread-briefing-1440.png");

    const spreadSwapAndEsc = await cdp.eval(`(async () => {
      const dialog = document.querySelector('[role="dialog"]');
      const folders = dialog ? Array.from(dialog.querySelectorAll('[data-dossier-folder]')) : [];
      const beforeId = dialog?.querySelector('[data-briefing-sheet]')?.getAttribute('data-briefing-sheet');
      folders[1]?.click();
      await new Promise(r => setTimeout(r, 250));
      const afterId = dialog?.querySelector('[data-briefing-sheet]')?.getAttribute('data-briefing-sheet');
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await new Promise(r => setTimeout(r, 250));
      const closed = !document.querySelector('[role="dialog"]');
      const lenisResumed = !document.documentElement.classList.contains('lenis-stopped') && document.body.style.overflow !== 'hidden';
      return { beforeId, afterId, closed, lenisResumed };
    })()`);
    if (
      !spreadSwapAndEsc.afterId ||
      spreadSwapAndEsc.beforeId === spreadSwapAndEsc.afterId ||
      !spreadSwapAndEsc.closed ||
      !spreadSwapAndEsc.lenisResumed
    ) {
      failures.push(`Scene 2 sibling swap or Esc close failed: ${JSON.stringify(spreadSwapAndEsc)}`);
    }

    // 3c. Navbar 自检 popover -> 12 栏栅格 + 规则自检
    const inspectorCheck = await cdp.eval(`(async () => {
      const auditTrigger = Array.from(document.querySelectorAll('header button')).find(
        b => b.textContent?.includes('自检')
      );
      auditTrigger?.click();
      await new Promise(r => setTimeout(r, 150));
      const pop = document.getElementById('nav-audit-popover');
      const gridBtn = Array.from(pop?.querySelectorAll('button') || []).find(b => b.textContent?.includes('12 栏栅格'));
      const ruleBtn = Array.from(pop?.querySelectorAll('button') || []).find(b => b.textContent?.includes('规则自检'));
      gridBtn?.click();
      ruleBtn?.click();
      await new Promise(r => setTimeout(r, 150));
      const auditShown = Boolean(document.querySelector('aside[aria-label="minimal-design 实时规则自检栏"]'));
      const gridPressed = gridBtn?.getAttribute('aria-pressed');
      // Toggle off cleanly before leaving
      gridBtn?.click();
      ruleBtn?.click();
      auditTrigger?.click();
      return { popOpen: Boolean(pop), auditShown, gridPressed };
    })()`);
    if (!inspectorCheck.popOpen || !inspectorCheck.auditShown || inspectorCheck.gridPressed !== "true") {
      failures.push(`Navbar 自检 popover flow failed: ${JSON.stringify(inspectorCheck)}`);
    }

    // 3d. Scene 3 Living Worlds: /work/kkh (scene progression + pin 2 + storyboard 06 + Lightbox)
    await navigateAndWait(`http://127.0.0.1:${PORT}/work/kkh`);
    const kkhChecks = await cdp.eval(`(async () => {
      const getBadge = () => document.querySelector('[data-world-scene-badge]')?.textContent?.trim() || '';
      const initialBadge = getBadge();

      const scrollToId = async (id) => {
        const el = document.getElementById(id);
        if (el) {
          const y = el.getBoundingClientRect().top + window.scrollY - 120;
          window.scrollTo(0, y);
        }
        await new Promise(r => setTimeout(r, 350));
        return getBadge();
      };

      const researchBadge = await scrollToId('kkh-research');
      const uiBadge = await scrollToId('kkh-ui');
      const storyBadge = await scrollToId('kkh-storyboard');

      // Pin 2 + Storyboard frame 06
      const pin2 = Array.from(document.querySelectorAll('button')).find(
        b => b.getAttribute('aria-label')?.startsWith('解剖节点 2')
      );
      pin2?.click();
      const nextFrame = document.querySelector('button[aria-label="下一帧分镜"]');
      nextFrame?.click();
      await new Promise(r => setTimeout(r, 150));
      const pin2Pressed = pin2?.getAttribute('aria-pressed');
      const bodyHas06 = document.body.innerText.includes('分镜 06 / 07');

      return { initialBadge, researchBadge, uiBadge, storyBadge, pin2Pressed, bodyHas06 };
    })()`);
    if (
      !kkhChecks.initialBadge.includes("SCENE 01") ||
      !kkhChecks.researchBadge.includes("SCENE 02") ||
      !kkhChecks.uiBadge.includes("SCENE 03") ||
      !kkhChecks.storyBadge.includes("SCENE 04") ||
      kkhChecks.pin2Pressed !== "true" ||
      !kkhChecks.bodyHas06
    ) {
      failures.push(`/work/kkh living world / interactive check failed: ${JSON.stringify(kkhChecks)}`);
    }

    // Scroll to #kkh-ui for KKH Hospital World screenshot (shows clear plane + scene 03)
    await cdp.eval(`(() => {
      const el = document.getElementById('kkh-ui');
      if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 100);
    })()`);
    await new Promise((r) => setTimeout(r, 650));
    await shot("kkh-world-1440.png");

    // Lightbox check on /work/kkh
    const lightboxCheck = await cdp.eval(`(async () => {
      const plateBtn = document.querySelector('figure button');
      plateBtn?.click();
      await new Promise(r => setTimeout(r, 200));
      const dialog = document.querySelector('[role="dialog"]');
      const zoomBtn = Array.from(dialog?.querySelectorAll('button') || []).find(
        b => b.textContent?.includes('100% 原尺寸')
      );
      zoomBtn?.click();
      await new Promise(r => setTimeout(r, 120));
      const zoomPressed = zoomBtn?.getAttribute('aria-pressed');
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await new Promise(r => setTimeout(r, 180));
      const closed = !document.querySelector('[role="dialog"]');
      return { dialogOpen: Boolean(dialog), zoomPressed, closed };
    })()`);
    if (!lightboxCheck.dialogOpen || lightboxCheck.zoomPressed !== "true" || !lightboxCheck.closed) {
      failures.push(`Lightbox check failed: ${JSON.stringify(lightboxCheck)}`);
    }

    // 3e. /work/eodd (Darkroom World + Blackbox vs Trace switch)
    await navigateAndWait(`http://127.0.0.1:${PORT}/work/eodd`);
    const eoddChecks = await cdp.eval(`(async () => {
      const initialBadge = document.querySelector('[data-world-scene-badge]')?.textContent?.trim() || '';
      const simEl = document.getElementById('eodd-simulator');
      if (simEl) window.scrollTo(0, simEl.getBoundingClientRect().top + window.scrollY - 110);
      await new Promise(r => setTimeout(r, 400));
      const simBadge = document.querySelector('[data-world-scene-badge]')?.textContent?.trim() || '';

      const bbBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.includes('对照基线 · 单体黑盒'));
      bbBtn?.click();
      await new Promise(r => setTimeout(r, 120));
      const hasSingle = document.body.innerText.includes('系统唯一输出');
      const eoddBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.includes('EODD · 四字段轨迹'));
      eoddBtn?.click();
      await new Promise(r => setTimeout(r, 120));
      const hasStep = document.body.innerText.includes('校验者（Verifier）');
      return { initialBadge, simBadge, hasSingle, hasStep };
    })()`);
    if (
      !eoddChecks.initialBadge.includes("SCENE 01") ||
      !eoddChecks.simBadge.includes("SCENE 02") ||
      !eoddChecks.hasSingle ||
      !eoddChecks.hasStep
    ) {
      failures.push(`/work/eodd check failed: ${JSON.stringify(eoddChecks)}`);
    }
    await new Promise((r) => setTimeout(r, 600));
    await shot("eodd-world-1440.png");

    // 3f. /work/minimal-design (仅看 ✕ 病灶)
    await navigateAndWait(`http://127.0.0.1:${PORT}/work/minimal-design`);
    const mdChecks = await cdp.eval(`(async () => {
      const badOnly = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.includes('仅看 ✕ 病灶'));
      badOnly?.click();
      await new Promise(r => setTimeout(r, 150));
      return { badPressed: badOnly?.getAttribute('aria-pressed') };
    })()`);
    if (mdChecks.badPressed !== "true") {
      failures.push(`/work/minimal-design anti-pattern toggle failed: ${JSON.stringify(mdChecks)}`);
    }
    await cdp.eval(`window.scrollTo(0, 0)`);
    await new Promise((r) => setTimeout(r, 400));
    await shot("md-world-1440.png");

    // 3g. /work/cyber-newspaper (dark scene 1 -> light scene 3 morning-table)
    await navigateAndWait(`http://127.0.0.1:${PORT}/work/cyber-newspaper`);
    await new Promise((r) => setTimeout(r, 400));
    await shot("digest-dark-1440.png");
    const digestChecks = await cdp.eval(`(async () => {
      const badgeEl = () => document.querySelector('[data-world-scene-badge]');
      const s1Theme = badgeEl()?.getAttribute('data-scene-theme');
      const outEl = document.getElementById('digest-outputs');
      if (outEl) window.scrollTo(0, outEl.getBoundingClientRect().top + window.scrollY - 110);
      await new Promise(r => setTimeout(r, 650));
      const s3Theme = badgeEl()?.getAttribute('data-scene-theme');
      const s3Text = badgeEl()?.textContent?.trim() || '';
      return { s1Theme, s3Theme, s3Text };
    })()`);
    if (
      digestChecks.s1Theme !== "dark" ||
      digestChecks.s3Theme !== "light" ||
      !digestChecks.s3Text.includes("SCENE 03")
    ) {
      failures.push(`/work/cyber-newspaper theme transition failed: ${JSON.stringify(digestChecks)}`);
    }
    await shot("digest-light-1440.png");

    // 3h. /work/pet-bench (Chair Park World scene transitions + screenshot)
    await navigateAndWait(`http://127.0.0.1:${PORT}/work/pet-bench`);
    const chairChecks = await cdp.eval(`(async () => {
      const getBadge = () => document.querySelector('[data-world-scene-badge]')?.textContent?.trim() || '';
      const initialBadge = getBadge();
      const sketchEl = document.getElementById('chair-sketch');
      if (sketchEl) window.scrollTo(0, sketchEl.getBoundingClientRect().top + window.scrollY - 110);
      await new Promise(r => setTimeout(r, 400));
      const sketchBadge = getBadge();
      const evoEl = document.getElementById('chair-evolution');
      if (evoEl) window.scrollTo(0, evoEl.getBoundingClientRect().top + window.scrollY - 110);
      await new Promise(r => setTimeout(r, 400));
      const evoBadge = getBadge();
      // Scroll back to #chair-sketch for screenshot
      if (sketchEl) window.scrollTo(0, sketchEl.getBoundingClientRect().top + window.scrollY - 110);
      return { initialBadge, sketchBadge, evoBadge };
    })()`);
    if (
      !chairChecks.initialBadge.includes("SCENE 01") ||
      !chairChecks.sketchBadge.includes("SCENE 02") ||
      !chairChecks.evoBadge.includes("SCENE 03")
    ) {
      failures.push(`/work/pet-bench living world check failed: ${JSON.stringify(chairChecks)}`);
    }
    await new Promise((r) => setTimeout(r, 600));
    await shot("chair-world-1440.png");

    // 3h2. Verify 1366x768 Scene 1 Sheet 1 & Sheet 2 fit cleanly below navbar without clipping
    await setViewport(VIEWPORTS[1]);
    await navigateAndWait(`http://127.0.0.1:${PORT}/`);
    const fit1366 = await cdp.eval(`(async () => {
      document.querySelector('[data-open-dossier="true"]')?.click();
      await new Promise(r => setTimeout(r, 2600));
      const r1 = document.getElementById('dossier-sheet-1')?.getBoundingClientRect();
      document.querySelector('[data-dossier-next-sheet="true"]')?.click();
      await new Promise(r => setTimeout(r, 700));
      const r2 = document.getElementById('dossier-sheet-2')?.getBoundingClientRect();
      return {
        s1Top: r1 ? Math.round(r1.top) : null,
        s1Bottom: r1 ? Math.round(r1.bottom) : null,
        s2Top: r2 ? Math.round(r2.top) : null,
        s2Bottom: r2 ? Math.round(r2.bottom) : null,
      };
    })()`);
    if (
      fit1366.s1Top === null ||
      fit1366.s1Bottom === null ||
      fit1366.s2Top === null ||
      fit1366.s2Bottom === null ||
      fit1366.s1Top < 52 ||
      fit1366.s1Bottom > 768 ||
      fit1366.s2Top < 52 ||
      fit1366.s2Bottom > 768
    ) {
      failures.push(`[1366] Scene 1 Sheet 1/2 vertical fit exceeded 56..768px: ${JSON.stringify(fit1366)}`);
    }
    await shot("scene1-sheet2-1366.png");

    cdp.close();

    if (consoleErrors.length > 0) failures.push(`Console errors: ${consoleErrors.join(" | ")}`);
    if (networkFailures.length > 0) failures.push(`Network 4xx/5xx: ${networkFailures.join(" | ")}`);

    if (failures.length > 0) {
      console.error("QA FAILURES:\n" + failures.map((f) => " - " + f).join("\n"));
      process.exitCode = 1;
    } else {
      console.log(
        `PASS: All 7 routes x 4 viewports + reducedMotion + Scene 1/2/3 spatial & legacy flows + ${savedShots.length} screenshots succeeded with 0 errors.`
      );
      for (const s of savedShots) {
        console.log(`SHOT: ${s}`);
      }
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
