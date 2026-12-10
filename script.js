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

// Keep footer year current
const yearEl = document.getElementById("year");
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}
