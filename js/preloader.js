(() => {
  const PRELOADER_IMAGE_FILES = [
    "tax-01-advisory-desk.jpg",
    "tax-02-financial-charts.jpg",
    "tax-03-boardroom.jpg",
    "tax-04-consultation.jpg",
    "tax-05-compliance-audit.jpg",
    "tax-06-financial-district.jpg",
    "tax-07-tax-library.jpg",
  ];

  const PRELOADER_CONFIG = {
    delayMs: 260,
    nHoldMs: 450,
    nMoveMs: 850,
    brandHoldMs: 1000,
    scrollUpMs: 1050,
    fontReadyCapMs: 250,
    firstImageCapMs: 600,
    safetyDismissMs: 7000,
  };

  const preloaderEl = document.getElementById("preloader");
  const imageLayers = [
    document.getElementById("preloader-image-a"),
    document.getElementById("preloader-image-b"),
  ];
  const nAssemblyEl = document.getElementById("n-assembly");
  const nWallLeftEl = document.getElementById("n-wall-left");
  const nWallRightEl = document.getElementById("n-wall-right");
  const nWedgeTopEl = document.getElementById("n-wedge-top");
  const nWedgeBottomEl = document.getElementById("n-wedge-bottom");
  const measureNEl = document.getElementById("measure-n");
  const brandRestEl = document.getElementById("brand-rest");

  if (
    !preloaderEl ||
    !imageLayers[0] ||
    !imageLayers[1] ||
    !nAssemblyEl ||
    !nWallLeftEl ||
    !nWallRightEl ||
    !nWedgeTopEl ||
    !nWedgeBottomEl ||
    !measureNEl ||
    !brandRestEl
  ) {
    document.documentElement.classList.remove("js-preloader");
    return;
  }

  const imageBase = preloaderEl.dataset.imageBase || "assets/Images/preloader/";
  const sessionKey = preloaderEl.dataset.sessionKey || "";
  const PRELOADER_IMAGES = PRELOADER_IMAGE_FILES.map((file) => imageBase + file);

  let activeRunId = 0;
  let dismissed = false;
  let safetyTimerId = null;
  let cachedLayoutWidth = 0;
  let cachedLayoutHeight = 0;
  let cachedNGeometry = null;

  function safeGetSession(key) {
    if (!key) return null;
    try {
      return window.sessionStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function safeSetSession(key, value) {
    if (!key) return;
    try {
      window.sessionStorage.setItem(key, value);
    } catch {
      // Ignore storage restrictions in private browsing
    }
  }

  function prefersReducedMotion() {
    return (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function easeInOutQuart(t) {
    return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
  }

  function skipPreloaderImmediately() {
    dismissed = true;
    preloaderEl.style.display = "none";
    preloaderEl.setAttribute("aria-hidden", "true");
    document.body.classList.remove("preloader-active");
    document.documentElement.classList.remove("js-preloader");
  }

  function preloadImage(src, loadedSet) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        loadedSet.add(src);
        resolve(true);
      };
      img.onerror = () => resolve(false);
      img.src = encodeURI(src);
    });
  }

  function showFrame(src, index, total) {
    const incoming = imageLayers[index % 2];
    const outgoing = imageLayers[(index + 1) % 2];

    outgoing.style.zIndex = "1";
    incoming.style.zIndex = "2";
    incoming.style.transition = "none";
    incoming.classList.remove("is-visible");
    incoming.src = encodeURI(src);
    incoming.alt = `Preloader visual ${index + 1} of ${total}`;

    // Force reflow so the crossfade and scale reset cleanly
    void incoming.offsetWidth;
    incoming.style.transition = "";
    incoming.classList.add("is-visible");
  }

  function getNGeometry() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    if (
      cachedNGeometry &&
      width === cachedLayoutWidth &&
      height === cachedLayoutHeight
    ) {
      return cachedNGeometry;
    }

    const fontSize = parseFloat(getComputedStyle(brandRestEl).fontSize) || 40;
    const measuredNWidth = measureNEl.getComputedTextLength() || fontSize * 0.78;
    const nWidth = Math.max(measuredNWidth * 0.88, fontSize * 0.6);
    const nHeight = fontSize * 0.72;
    const stem = nWidth * 0.24;
    const diagDrop = stem * 1.18;

    const cx = width / 2;
    const cy = height / 2;
    const xL = cx - nWidth / 2;
    const xR = cx + nWidth / 2;
    const yT = cy - nHeight / 2;
    const yB = cy + nHeight / 2;

    nWallLeftEl.setAttribute("x", String(-width));
    nWallLeftEl.setAttribute("y", String(-height));
    nWallLeftEl.setAttribute("width", String(width + xL));
    nWallLeftEl.setAttribute("height", String(height * 3));

    nWallRightEl.setAttribute("x", String(xR));
    nWallRightEl.setAttribute("y", String(-height));
    nWallRightEl.setAttribute("width", String(width * 2 - xR));
    nWallRightEl.setAttribute("height", String(height * 3));

    const topNotchBottom = yB - diagDrop;
    const topD = [
      `M ${-width} ${-height}`,
      `L ${width * 2} ${-height}`,
      `L ${width * 2} ${yT}`,
      `L ${xR - stem} ${yT}`,
      `L ${xR - stem} ${topNotchBottom}`,
      `L ${xL + stem} ${yT}`,
      `L ${-width} ${yT}`,
      "Z",
    ].join(" ");
    nWedgeTopEl.setAttribute("d", topD);

    const bottomNotchTop = yT + diagDrop;
    const bottomD = [
      `M ${-width} ${yB}`,
      `L ${xL + stem} ${yB}`,
      `L ${xL + stem} ${bottomNotchTop}`,
      `L ${xR - stem} ${yB}`,
      `L ${width * 2} ${yB}`,
      `L ${width * 2} ${height * 2}`,
      `L ${-width} ${height * 2}`,
      "Z",
    ].join(" ");
    nWedgeBottomEl.setAttribute("d", bottomD);

    cachedLayoutWidth = width;
    cachedLayoutHeight = height;
    cachedNGeometry = {
      width,
      height,
      cx,
      cy,
      xL,
      xR,
      yT,
      yB,
      nWidth,
      measuredNWidth,
      fontSize,
      topNotchBottom,
      bottomNotchTop,
    };
    return cachedNGeometry;
  }

  function setNCoverProgress(progress) {
    const g = getNGeometry();
    const remaining = 1 - easeInOutQuart(progress);

    const leftOffset = -(g.xL + 24) * remaining;
    const rightOffset = (g.width - g.xR + 24) * remaining;
    const topOffset = -(g.topNotchBottom + 24) * remaining;
    const bottomOffset = (g.height - g.bottomNotchTop + 24) * remaining;

    nWallLeftEl.setAttribute("transform", `translate(${leftOffset}, 0)`);
    nWallRightEl.setAttribute("transform", `translate(${rightOffset}, 0)`);
    nWedgeTopEl.setAttribute("transform", `translate(0, ${topOffset})`);
    nWedgeBottomEl.setAttribute("transform", `translate(0, ${bottomOffset})`);
  }

  function animateProgress(durationMs, runId, onUpdate) {
    return new Promise((resolve) => {
      const start = performance.now();

      function tick(now) {
        if (runId !== activeRunId || dismissed) {
          resolve();
          return;
        }
        const progress = Math.min((now - start) / durationMs, 1);
        onUpdate(progress);

        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          resolve();
        }
      }

      requestAnimationFrame(tick);
    });
  }

  function getBrandMetrics() {
    const g = getNGeometry();
    const restWidth =
      brandRestEl.getComputedTextLength() || g.fontSize * 8.5;
    const gap = g.fontSize * 0.05;

    return {
      shiftX: -((gap + restWidth) / 2),
      restX: g.cx + (g.nWidth + gap - restWidth) / 2,
      restY: g.yB,
    };
  }

  function resetPreloaderUI() {
    dismissed = false;
    document.documentElement.classList.add("js-preloader");
    document.body.classList.add("preloader-active");
    preloaderEl.style.transition = "none";
    preloaderEl.style.display = "";
    preloaderEl.classList.remove("is-hidden");
    preloaderEl.setAttribute("aria-hidden", "false");
    void preloaderEl.offsetWidth;
    preloaderEl.style.transition = "";

    imageLayers.forEach((layer) => {
      layer.style.transition = "none";
      layer.style.zIndex = "";
      layer.classList.remove("is-visible");
      layer.removeAttribute("src");
      void layer.offsetWidth;
      layer.style.transition = "";
    });
    cachedNGeometry = null;
    nAssemblyEl.setAttribute("transform", "translate(0, 0)");
    setNCoverProgress(0);
    brandRestEl.classList.remove("is-visible");
  }

  async function dismissPreloader(runId) {
    if (dismissed || runId !== activeRunId) return;
    dismissed = true;
    if (safetyTimerId) {
      clearTimeout(safetyTimerId);
      safetyTimerId = null;
    }

    safeSetSession(sessionKey, "1");
    preloaderEl.classList.add("is-hidden");
    preloaderEl.setAttribute("aria-hidden", "true");

    await wait(PRELOADER_CONFIG.scrollUpMs);
    if (runId !== activeRunId) return;

    preloaderEl.style.display = "none";
    document.body.classList.remove("preloader-active");
    document.documentElement.classList.remove("js-preloader");
    document.dispatchEvent(new CustomEvent("preloader:complete"));
  }

  async function playImageSequence(sources, loadedSet, runId) {
    let lastShownSrc = null;
    for (let i = 0; i < sources.length; i += 1) {
      if (runId !== activeRunId || dismissed) return;
      const src = loadedSet.has(sources[i]) ? sources[i] : lastShownSrc;
      if (src) {
        showFrame(src, i, sources.length);
        lastShownSrc = src;
      }
      await wait(PRELOADER_CONFIG.delayMs);
    }
  }

  async function runPreloader() {
    if (prefersReducedMotion() || safeGetSession(sessionKey) === "1") {
      skipPreloaderImmediately();
      return;
    }

    const runId = ++activeRunId;
    resetPreloaderUI();
    safeSetSession(sessionKey, "1");

    safetyTimerId = setTimeout(() => {
      dismissPreloader(runId);
    }, PRELOADER_CONFIG.safetyDismissMs);

    const loadedSet = new Set();
    const firstImgPromise = preloadImage(PRELOADER_IMAGES[0], loadedSet);
    PRELOADER_IMAGES.slice(1).forEach((src) => preloadImage(src, loadedSet));

    const fontPromise =
      document.fonts && document.fonts.ready
        ? Promise.race([document.fonts.ready, wait(PRELOADER_CONFIG.fontReadyCapMs)])
        : Promise.resolve();

    await Promise.all([
      fontPromise,
      Promise.race([firstImgPromise, wait(PRELOADER_CONFIG.firstImageCapMs)]),
    ]);
    if (runId !== activeRunId || dismissed) return;

    cachedNGeometry = null;
    const totalImageMs = PRELOADER_IMAGES.length * PRELOADER_CONFIG.delayMs;

    if (loadedSet.size > 0) {
      await Promise.all([
        playImageSequence(PRELOADER_IMAGES, loadedSet, runId),
        animateProgress(totalImageMs, runId, setNCoverProgress),
      ]);
    } else {
      await animateProgress(PRELOADER_CONFIG.delayMs * 3, runId, setNCoverProgress);
    }
    if (runId !== activeRunId || dismissed) return;

    await wait(PRELOADER_CONFIG.nHoldMs);
    if (runId !== activeRunId || dismissed) return;

    const { shiftX, restX, restY } = getBrandMetrics();
    brandRestEl.setAttribute("x", String(restX));
    brandRestEl.setAttribute("y", String(restY));

    await animateProgress(PRELOADER_CONFIG.nMoveMs, runId, (progress) => {
      const x = easeInOutQuart(progress) * shiftX;
      nAssemblyEl.setAttribute("transform", `translate(${x}, 0)`);
    });
    if (runId !== activeRunId || dismissed) return;

    brandRestEl.classList.add("is-visible");
    await wait(PRELOADER_CONFIG.brandHoldMs);
    if (runId !== activeRunId || dismissed) return;

    await dismissPreloader(runId);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", runPreloader);
  } else {
    runPreloader();
  }
})();
