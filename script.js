// Mobile navigation toggle
const navToggle = document.querySelector(".nav-toggle");
const mobileNav = document.querySelector(".mobile-nav");
const allNavLinks = document.querySelectorAll(".sidebar-nav-link, .nav-link");

if (navToggle && mobileNav) {
  navToggle.addEventListener("click", () => {
    const isOpen = mobileNav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  mobileNav.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      mobileNav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// Highlight active navigation link on scroll
const sections = document.querySelectorAll("main section[id]");
if ("IntersectionObserver" in window && sections.length > 0) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute("id");
        allNavLinks.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
        });
      });
    },
    { rootMargin: "-30% 0px -60% 0px" }
  );

  sections.forEach((section) => observer.observe(section));
}

// Expandable engineering notes on project cards
document.querySelectorAll(".notes-toggle").forEach((btn) => {
  btn.addEventListener("click", () => {
    const notes = btn.nextElementSibling;
    if (!notes) return;
    const isExpanded = btn.getAttribute("aria-expanded") === "true";
    btn.setAttribute("aria-expanded", String(!isExpanded));
    notes.hidden = isExpanded;
    const label = btn.querySelector("span:first-child");
    if (label) {
      label.textContent = isExpanded ? "Read engineering notes" : "Hide engineering notes";
    }
  });
});

// Subtle cursor spotlight on cards
const spotlightCards = document.querySelectorAll(".spotlight-card");
spotlightCards.forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mouse-x", `${event.clientX - rect.left}px`);
    card.style.setProperty("--mouse-y", `${event.clientY - rect.top}px`);
  });
});

// Copy email button
const copyBtn = document.getElementById("copy-email-btn");
const copyFeedback = document.getElementById("copy-feedback");

if (copyBtn && copyFeedback) {
  let resetTimer;
  copyBtn.addEventListener("click", async () => {
    const email = copyBtn.getAttribute("data-email");
    if (!email) return;

    try {
      await navigator.clipboard.writeText(email);
      copyFeedback.textContent = `Copied ${email} to clipboard.`;
    } catch {
      copyFeedback.textContent = `Email: ${email}`;
    }

    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      copyFeedback.textContent = "";
    }, 3000);
  });
}

// Kyber Crystal accent theme switcher
const kyberDots = document.querySelectorAll(".kyber-dot");
const savedKyber = localStorage.getItem("kyber-theme") || "cyan";

function applyKyberTheme(theme) {
  if (theme === "cyan") {
    document.documentElement.removeAttribute("data-kyber");
  } else {
    document.documentElement.setAttribute("data-kyber", theme);
  }
  kyberDots.forEach((dot) => {
    dot.classList.toggle("is-active", dot.getAttribute("data-theme") === theme);
  });
  localStorage.setItem("kyber-theme", theme);
  if (typeof drawMonteCarlo === "function") {
    drawMonteCarlo();
  }
}

kyberDots.forEach((dot) => {
  dot.addEventListener("click", () => {
    const theme = dot.getAttribute("data-theme") || "cyan";
    applyKyberTheme(theme);
  });
});

// Quant Sandbox: Geometric Brownian Motion (Monte Carlo)
const quantCanvas = document.getElementById("quant-canvas");
const driftInput = document.getElementById("drift-input");
const volInput = document.getElementById("vol-input");
const driftVal = document.getElementById("drift-val");
const volVal = document.getElementById("vol-val");
const quantMeanEl = document.getElementById("quant-mean");
const quantRerunBtn = document.getElementById("quant-rerun");

const NUM_PATHS = 30;
const STEPS = 60;
let shocks = [];

function randomNormal() {
  let u = 0;
  let v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

function generateShocks() {
  shocks = Array.from({ length: NUM_PATHS }, () =>
    Array.from({ length: STEPS }, () => randomNormal())
  );
}

function drawMonteCarlo() {
  if (!quantCanvas || !driftInput || !volInput) return;

  const ctx = quantCanvas.getContext("2d");
  if (!ctx) return;

  const rect = quantCanvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;

  const dpr = window.devicePixelRatio || 1;
  quantCanvas.width = Math.round(rect.width * dpr);
  quantCanvas.height = Math.round(rect.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const mu = Number(driftInput.value) / 100;
  const sigma = Number(volInput.value) / 100;
  const dt = 1 / STEPS;
  const s0 = 100;

  if (driftVal) {
    driftVal.textContent = `${mu >= 0 ? "+" : ""}${Math.round(mu * 100)}%`;
  }
  if (volVal) {
    volVal.textContent = `${Math.round(sigma * 100)}%`;
  }

  const paths = shocks.map((pathShocks) => {
    const series = [s0];
    let price = s0;
    for (let i = 0; i < STEPS; i++) {
      const driftTerm = (mu - 0.5 * sigma * sigma) * dt;
      const diffTerm = sigma * Math.sqrt(dt) * pathShocks[i];
      price = price * Math.exp(driftTerm + diffTerm);
      series.push(price);
    }
    return series;
  });

  const meanPath = Array.from({ length: STEPS + 1 }, (_, step) => {
    const sum = paths.reduce((acc, p) => acc + p[step], 0);
    return sum / paths.length;
  });

  if (quantMeanEl) {
    quantMeanEl.textContent = `$${meanPath[STEPS].toFixed(2)}`;
  }

  let minVal = Infinity;
  let maxVal = -Infinity;
  paths.forEach((p) => {
    p.forEach((val) => {
      if (val < minVal) minVal = val;
      if (val > maxVal) maxVal = val;
    });
  });

  const padX = 10;
  const padY = 14;
  const plotW = rect.width - padX * 2;
  const plotH = rect.height - padY * 2;
  const range = Math.max(maxVal - minVal, 1);

  const toX = (step) => padX + (step / STEPS) * plotW;
  const toY = (val) => padY + plotH - ((val - minVal) / range) * plotH;

  ctx.clearRect(0, 0, rect.width, rect.height);

  // Baseline S0 reference
  const y0 = toY(s0);
  ctx.strokeStyle = "rgba(148, 163, 184, 0.2)";
  ctx.setLineDash([4, 4]);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padX, y0);
  ctx.lineTo(rect.width - padX, y0);
  ctx.stroke();
  ctx.setLineDash([]);

  const styles = getComputedStyle(document.documentElement);
  const accent = styles.getPropertyValue("--accent").trim() || "#38bdf8";
  const accentRgb = styles.getPropertyValue("--accent-rgb").trim() || "56, 189, 248";

  // Simulated paths
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = `rgba(${accentRgb}, 0.24)`;
  paths.forEach((p) => {
    ctx.beginPath();
    p.forEach((val, idx) => {
      const x = toX(idx);
      const y = toY(val);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  });

  // Mean path
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = accent;
  ctx.beginPath();
  meanPath.forEach((val, idx) => {
    const x = toX(idx);
    const y = toY(val);
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
}

if (quantCanvas) {
  generateShocks();
  applyKyberTheme(savedKyber);
  driftInput?.addEventListener("input", drawMonteCarlo);
  volInput?.addEventListener("input", drawMonteCarlo);
  quantRerunBtn?.addEventListener("click", () => {
    generateShocks();
    drawMonteCarlo();
  });
  window.addEventListener("resize", drawMonteCarlo);
} else {
  applyKyberTheme(savedKyber);
}
