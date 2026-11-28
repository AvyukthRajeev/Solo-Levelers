const canvas = document.getElementById("frame-canvas");
const ctx = canvas.getContext("2d", { alpha: false, desynchronized: true });
const awakeningSection = document.getElementById("awakening-section");
const awakeningPrompt = document.getElementById("awakening-prompt");
const endContent = document.getElementById("end-content");
const skipButton = document.getElementById("skip-button");
const navbar = document.getElementById("navbar");

// --- Configuration ---
const FRAME_COUNT = 600;
const FRAME_W = 1920;
const FRAME_H = 1080;
const LOGO_X_PCT = 1745 / FRAME_W;
const LOGO_Y_PCT = 900 / FRAME_H;

// --- State ---
const imageCache = new Map();
const loadStatus = new Map();
let currentFrame = -1;
let targetFraction = 0;
let smoothFraction = 0;
let isLoopRunning = false;
let lastTimestamp = 0;

// --- Path Helper ---
const getFramePath = (i) =>
    `frames/frame_${String(i).padStart(3, "0")}.jpg`;

const fractionToFrame = (f) => Math.max(1, Math.min(FRAME_COUNT, Math.round(f * (FRAME_COUNT - 1)) + 1));

// --- Sticky Awakening Scroll Calculation (Cached to Prevent Layout Thrashing) ---
let cachedSectionTop = 0;
let cachedTotalDistance = 0;

const updateSectionMetrics = () => {
    if (!awakeningSection) return;
    const rect = awakeningSection.getBoundingClientRect();
    cachedSectionTop = rect.top + window.scrollY;
    cachedTotalDistance = Math.max(1, awakeningSection.offsetHeight - window.innerHeight);
};

const getAwakeningFraction = () => {
    if (!awakeningSection || cachedTotalDistance <= 0) return 0;
    const scrolled = window.scrollY - cachedSectionTop;
    const fraction = scrolled / cachedTotalDistance;
    return Math.max(0, Math.min(1, fraction));
};

// --- Mobile Optimized Canvas Sizing & Rendering ---
let canvasW = 0;
let canvasH = 0;

const resizeCanvas = () => {
    updateSectionMetrics();
    const isMobile = window.innerWidth <= 768;
    const dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    canvasW = Math.round(window.innerWidth * dpr);
    canvasH = Math.round(window.innerHeight * dpr);

    if (canvas.width !== canvasW || canvas.height !== canvasH) {
        canvas.width = canvasW;
        canvas.height = canvasH;
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = isMobile ? "low" : "medium";

    if (currentFrame > 0) {
        drawFrame(currentFrame);
    }
    updateSkipButtonPosition();
};

const drawFrame = (index) => {
    let img = imageCache.get(index);

    // Fallback to nearest loaded frame to eliminate any blank flicker
    if (!img || !img.complete || img.naturalWidth === 0) {
        let nearest = null;
        for (let offset = 1; offset <= 30; offset++) {
            const down = index - offset;
            const up = index + offset;
            if (down >= 1) {
                const imgDown = imageCache.get(down);
                if (imgDown && imgDown.complete && imgDown.naturalWidth > 0) {
                    nearest = imgDown;
                    break;
                }
            }
            if (up <= FRAME_COUNT) {
                const imgUp = imageCache.get(up);
                if (imgUp && imgUp.complete && imgUp.naturalWidth > 0) {
                    nearest = imgUp;
                    break;
                }
            }
        }
        if (nearest) {
            img = nearest;
        } else {
            return false;
        }
    }

    const imgRatio = FRAME_W / FRAME_H;
    const cRatio = canvasW / canvasH;

    let drawW, drawH, drawX, drawY;

    if (cRatio > imgRatio) {
        drawW = canvasW;
        drawH = Math.round(canvasW / imgRatio);
        drawX = 0;
        drawY = Math.round((canvasH - drawH) / 2);
    } else {
        drawH = canvasH;
        drawW = Math.round(canvasH * imgRatio);
        drawX = Math.round((canvasW - drawW) / 2);
        drawY = 0;
    }

    ctx.drawImage(img, drawX, drawY, drawW, drawH);
    currentFrame = index;
    return true;
};

// --- Multi-Threaded Concurrent Priority Preloader ---
const MAX_CONCURRENT_LOADS = 8;
let activeLoads = 0;
const loadQueue = [];

const loadFrame = (index) => {
    if (index < 1 || index > FRAME_COUNT) return;
    if (loadStatus.has(index)) return;

    loadStatus.set(index, "loading");
    loadQueue.push(index);
    processQueue();
};

const processQueue = () => {
    while (activeLoads < MAX_CONCURRENT_LOADS && loadQueue.length > 0) {
        const currentTarget = fractionToFrame(targetFraction);
        loadQueue.sort((a, b) => Math.abs(a - currentTarget) - Math.abs(b - currentTarget));

        const nextIndex = loadQueue.shift();
        if (!nextIndex) break;

        activeLoads++;
        const img = new Image();
        img.src = getFramePath(nextIndex);

        const onDone = () => {
            activeLoads--;
            loadStatus.set(nextIndex, "loaded");
            imageCache.set(nextIndex, img);

            if (Math.abs(fractionToFrame(smoothFraction) - nextIndex) <= 1) {
                drawFrame(nextIndex);
            }
            processQueue();
        };

        if (img.decode) {
            img.decode().then(onDone).catch(() => {
                img.onload = onDone;
                img.onerror = onDone;
            });
        } else {
            img.onload = onDone;
            img.onerror = onDone;
        }
    }
};

const prioritizeNeighborhood = (center) => {
    const AHEAD = 45;
    const BEHIND = 20;

    for (let i = center; i <= Math.min(FRAME_COUNT, center + AHEAD); i++) {
        loadFrame(i);
    }
    for (let i = center - 1; i >= Math.max(1, center - BEHIND); i--) {
        loadFrame(i);
    }
};

// --- Smooth Momentum Physics Loop ---
const tick = (now) => {
    if (!lastTimestamp) lastTimestamp = now;
    const dt = Math.min((now - lastTimestamp) / 1000, 0.1);
    lastTimestamp = now;

    // Delta-time compensated exponential decay
    const decay = 12.0;
    const blend = 1.0 - Math.exp(-decay * dt);

    const diff = targetFraction - smoothFraction;

    if (Math.abs(diff) < 0.00015) {
        smoothFraction = targetFraction;
    } else {
        smoothFraction += diff * blend;
    }

    const frameToDraw = fractionToFrame(smoothFraction);
    if (frameToDraw !== currentFrame) {
        drawFrame(frameToDraw);
        updateUIState();
        pruneCacheIfNeeded(frameToDraw);
    }

    if (Math.abs(smoothFraction - targetFraction) > 0.00015) {
        requestAnimationFrame(tick);
    } else {
        isLoopRunning = false;
        lastTimestamp = 0;
    }
};

// Memory-efficient sliding cache prune for mobile devices
const pruneCacheIfNeeded = (activeFrame) => {
    const isMobile = window.innerWidth <= 768;
    const MAX_CACHE = isMobile ? 65 : 220;
    if (imageCache.size <= MAX_CACHE) return;

    const keys = Array.from(imageCache.keys()).sort(
        (a, b) => Math.abs(b - activeFrame) - Math.abs(a - activeFrame)
    );

    const pruneCount = isMobile ? 12 : 25;
    for (let i = 0; i < pruneCount && i < keys.length; i++) {
        const k = keys[i];
        if (k !== 1 && k !== FRAME_COUNT) {
            imageCache.delete(k);
            loadStatus.delete(k);
        }
    }
};

const requestLoop = () => {
    if (!isLoopRunning) {
        isLoopRunning = true;
        lastTimestamp = 0;
        requestAnimationFrame(tick);
    }
};

const onScroll = () => {
    // 1. Calculate Awakening Section fraction
    targetFraction = getAwakeningFraction();
    prioritizeNeighborhood(fractionToFrame(targetFraction));
    requestLoop();

    // 2. Navbar visual treatment on scroll
    if (window.scrollY > 50) {
        navbar.style.borderBottomColor = "rgba(0, 229, 255, 0.2)";
        navbar.style.boxShadow = "0 4px 20px rgba(0, 0, 0, 0.6)";
    } else {
        navbar.style.borderBottomColor = "rgba(255, 255, 255, 0.08)";
        navbar.style.boxShadow = "none";
    }
};

// --- UI State & Button Alignment ---
const updateSkipButtonPosition = () => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const imgAspect = FRAME_W / FRAME_H;
    const winAspect = vw / vh;

    let renderedW, renderedH, offsetX, offsetY;

    if (winAspect > imgAspect) {
        renderedW = vw;
        renderedH = vw / imgAspect;
        offsetX   = 0;
        offsetY   = (vh - renderedH) / 2;
    } else {
        renderedH = vh;
        renderedW = vh * imgAspect;
        offsetX   = (vw - renderedW) / 2;
        offsetY   = 0;
    }

    const btnLeft = offsetX + renderedW * LOGO_X_PCT;
    const btnTop  = offsetY + renderedH * LOGO_Y_PCT;

    const isVisible =
        btnLeft >= 0 && btnLeft <= vw && btnTop >= 0 && btnTop <= vh;

    if (!isVisible) {
        skipButton.style.left   = "auto";
        skipButton.style.right  = "20px";
        skipButton.style.top    = "auto";
        skipButton.style.bottom = "20px";
        skipButton.style.transform = "none";
        skipButton.dataset.maskable = "false";
    } else {
        skipButton.style.left   = `${btnLeft}px`;
        skipButton.style.right  = "auto";
        skipButton.style.top    = `${btnTop}px`;
        skipButton.style.bottom = "auto";
        skipButton.style.transform = "translate(-50%, -50%)";
        skipButton.dataset.maskable = "true";
    }
};

const updateUIState = () => {
    const fraction = smoothFraction;

    // End Content Transformation
    if (fraction > 0.97) {
        endContent.classList.add("visible");
        if (skipButton.dataset.maskable === "true") {
            skipButton.classList.add("mask-mode");
            skipButton.classList.remove("hidden");
        } else {
            skipButton.classList.remove("mask-mode");
            skipButton.classList.add("hidden");
        }
    } else {
        endContent.classList.remove("visible");
        skipButton.classList.remove("mask-mode");
        skipButton.classList.remove("hidden");
    }

    // Awakening Prompt
    if (fraction > 0.02) {
        awakeningPrompt.classList.add("hidden");
    } else {
        awakeningPrompt.classList.remove("hidden");
    }
};

const handleSkipToEnd = () => {
    if (!awakeningSection) return;
    targetFraction = 1;
    smoothFraction = 1;
    drawFrame(FRAME_COUNT);
    updateUIState();

    const rect = awakeningSection.getBoundingClientRect();
    const targetScrollY = window.scrollY + rect.top + (awakeningSection.offsetHeight - window.innerHeight);
    window.scrollTo({ top: targetScrollY, behavior: "smooth" });
};

// --- Interactive Hero Quest Demo ---
const initInteractiveHeroQuest = () => {
    const questEl = document.getElementById("interactive-quest");
    const checkEl = document.getElementById("demo-check");
    const xpText = document.getElementById("demo-xp-text");
    const xpBar = document.getElementById("demo-xp-bar");
    const lvlEl = document.getElementById("demo-lvl");
    const hintEl = document.getElementById("demo-hint");
    const toastEl = document.getElementById("level-up-toast");

    if (!questEl) return;

    let isCompleted = false;

    questEl.addEventListener("click", () => {
        if (isCompleted) return;
        isCompleted = true;

        // 1. Mark quest complete
        questEl.classList.add("completed");
        if (checkEl) {
            checkEl.textContent = "✓";
            checkEl.classList.remove("pending");
        }
        if (hintEl) {
            hintEl.textContent = "COMPLETED!";
            hintEl.classList.add("done");
        }

        // 2. Animate XP bar to 100%
        if (xpBar) {
            xpBar.style.width = "100%";
            xpBar.style.background = "linear-gradient(90deg, #7B2FFF, #FFD700)";
            xpBar.style.boxShadow = "0 0 20px rgba(255, 215, 0, 0.8)";
        }
        if (xpText) {
            xpText.textContent = "5,500 / 5,500 XP (100%)";
            xpText.style.color = "#FFD700";
        }

        // 3. Trigger level up after slight delay for visual satisfaction
        setTimeout(() => {
            if (lvlEl) {
                lvlEl.textContent = "55";
                lvlEl.style.color = "#FFD700";
                lvlEl.style.textShadow = "0 0 15px rgba(255, 215, 0, 0.8)";
            }
            if (toastEl) {
                toastEl.classList.remove("hidden");
            }
        }, 450);
    });
};

// --- On-Demand Frame Sequence & IntersectionObserver ---
let hasStartedPreload = false;

const startPreloadSequence = () => {
    if (hasStartedPreload) return;
    hasStartedPreload = true;

    const isMobile = window.innerWidth <= 768;
    const step = isMobile ? 2 : 1;

    // Load initial cluster around current position
    for (let i = 1; i <= 30; i += step) {
        loadFrame(i);
    }
    loadFrame(FRAME_COUNT);

    // Background incremental frame filler
    let bgIndex = 31;
    const fillBackground = () => {
        if (bgIndex >= FRAME_COUNT) return;
        if (activeLoads < (isMobile ? 3 : 5)) {
            loadFrame(bgIndex);
            bgIndex += step;
        }
        setTimeout(fillBackground, isMobile ? 35 : 20);
    };
    setTimeout(fillBackground, 250);
};

// --- Initialization ---
const init = () => {
    updateSectionMetrics();
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    skipButton.addEventListener("click", handleSkipToEnd);
    initInteractiveHeroQuest();

    // Initial frame 1 preload only
    loadFrame(1);
    loadFrame(FRAME_COUNT);

    // Initial draw
    const pollFrameOne = () => {
        if (drawFrame(1)) {
            updateSkipButtonPosition();
            updateUIState();
        } else {
            requestAnimationFrame(pollFrameOne);
        }
    };
    pollFrameOne();

    // IntersectionObserver triggers full preload only when approaching section
    if ('IntersectionObserver' in window && awakeningSection) {
        const observer = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                startPreloadSequence();
                observer.disconnect();
            }
        }, { rootMargin: "1000px 0px" });
        observer.observe(awakeningSection);
    } else {
        setTimeout(startPreloadSequence, 1200);
    }
};

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
} else {
    init();
}
