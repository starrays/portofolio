/**
 * starrays — Dual-Theme Modular LEGO & Mathematics Portfolio
 * File: assets/js/main.js
 */

document.addEventListener("DOMContentLoaded", () => {
  initThemeToggle();
  initMobileNav();
  initSmoothScroll();
  initActiveSectionHighlight();
  initOceanWaveAnimation();
  initConstructionBlockFilter();
  initSkillBaseplateFilter();
  initProjectCoordTooltips();
  initCaseStudyModal();
  initCertificateModal();
  initCopyEmail();
  initTactileLegoButtons();
  initScrollReveal();
});

/* ==================== 1. LIGHT / DARK THEME SWITCHER ==================== */
function initThemeToggle() {
  const toggleBtn = document.getElementById("theme-toggle-btn");
  const iconEl = document.getElementById("theme-toggle-icon");
  const labelEl = document.getElementById("theme-toggle-label");
  const metaTheme = document.getElementById("meta-theme-color");

  if (!toggleBtn) return;

  const applyThemeUI = (theme) => {
    document.documentElement.setAttribute("data-theme", theme);
    if (theme === "light") {
      if (iconEl) iconEl.textContent = "\u263E"; // Moon icon to switch back to Dark
      if (labelEl) labelEl.textContent = "Dark";
      toggleBtn.setAttribute("aria-label", "Switch to Dark mode");
      if (metaTheme) metaTheme.setAttribute("content", "#FFC900");
    } else {
      if (iconEl) iconEl.textContent = "\u2600"; // Sun icon to switch to Light
      if (labelEl) labelEl.textContent = "Light";
      toggleBtn.setAttribute("aria-label", "Switch to Light mode");
      if (metaTheme) metaTheme.setAttribute("content", "#0B132B");
    }
  };

  const currentTheme =
    document.documentElement.getAttribute("data-theme") === "light"
      ? "light"
      : "dark";
  applyThemeUI(currentTheme);

  toggleBtn.addEventListener("click", () => {
    const active = document.documentElement.getAttribute("data-theme");
    const nextTheme = active === "light" ? "dark" : "light";
    applyThemeUI(nextTheme);
    try {
      localStorage.setItem("starrays-theme", nextTheme);
    } catch {
      // Ignore storage errors in private browsing
    }
  });
}

/* ==================== 2. MOBILE & TABLET LEGO NAVIGATION ==================== */
function initMobileNav() {
  const navToggle = document.querySelector(".nav-toggle");
  const navMenu = document.getElementById("primary-menu");

  if (!navToggle || !navMenu) return;

  const closeMenu = () => {
    navMenu.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  };

  navToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("click", (event) => {
    if (!navMenu.contains(event.target) && !navToggle.contains(event.target)) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
    }
  });
}

/* ==================== 3. SMOOTH SCROLL & RETURN TO ORIGIN (0,0) FIX ==================== */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      const targetId = anchor.getAttribute("href");
      if (!targetId || targetId === "#") return;

      // Dedicated window.scrollTo(0, 0) for #top / Return to Origin button
      if (targetId === "#top") {
        event.preventDefault();
        window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
        return;
      }

      if (targetId === "#experience" || targetId === "#projects") {
        const allFilterBtn = document.querySelector('[data-block-filter="all"]');
        if (allFilterBtn && !allFilterBtn.classList.contains("is-active")) {
          allFilterBtn.click();
        }
      }

      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      event.preventDefault();
      targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

/* ==================== 4. ACTIVE NAV LINK ON SCROLL ==================== */
function initActiveSectionHighlight() {
  const navLinks = Array.from(document.querySelectorAll(".nav-menu .lego-nav-btn"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (!sections.length || !("IntersectionObserver" in window)) return;

  const setActiveLink = (id) => {
    navLinks.forEach((link) => {
      const matches = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("is-active", matches);
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveLink(entry.target.id);
        }
      });
    },
    {
      rootMargin: "-30% 0px -55% 0px",
      threshold: 0.05,
    }
  );

  sections.forEach((section) => observer.observe(section));
}

/* ==================== 5. INTERACTIVE MATH WAVE LAB & BATTERY OPTIMIZATION ==================== */
function initOceanWaveAnimation() {
  const heroSection = document.getElementById("hero");
  const wavePrimary = document.getElementById("ocean-wave-primary");
  const waveSecondary = document.getElementById("ocean-wave-secondary");
  const waveTertiary = document.getElementById("ocean-wave-tertiary");

  const ampInput = document.getElementById("wave-amp-input");
  const freqInput = document.getElementById("wave-freq-input");
  const ampVal = document.getElementById("wave-amp-val");
  const freqVal = document.getElementById("wave-freq-val");
  const toggleBtn = document.getElementById("wave-toggle-btn");

  if (!wavePrimary || !waveSecondary) return;

  const width = 1200;
  const centerY = 120;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let amplitude = Number(ampInput?.value) || 22;
  let freqScale = (Number(freqInput?.value) || 11) / 1000;
  let time = 0;
  let scrollOffset = 0;
  let isManualPaused = prefersReducedMotion;
  let isHeroVisible = true;
  let rafId = null;

  const buildWavePath = (amp, freq, phase, yBase) => {
    const step = 24;
    let d = "";
    for (let x = 0; x <= width; x += step) {
      const y = yBase + amp * Math.sin(freq * x - phase);
      d += x === 0 ? `M ${x} ${y.toFixed(2)}` : ` L ${x} ${y.toFixed(2)}`;
    }
    return d;
  };

  const drawFrame = () => {
    const phase = time + scrollOffset;
    wavePrimary.setAttribute("d", buildWavePath(amplitude, freqScale, phase, centerY));
    waveSecondary.setAttribute(
      "d",
      buildWavePath(amplitude * 0.68, freqScale * 1.35, phase * 1.25 + 1.3, centerY + 14)
    );
    if (waveTertiary) {
      waveTertiary.setAttribute(
        "d",
        buildWavePath(amplitude * 0.45, freqScale * 1.75, phase * 0.9 + 2.5, centerY - 12)
      );
    }
  };

  const tick = () => {
    if (isManualPaused || !isHeroVisible) {
      rafId = null;
      return;
    }
    time += 0.024;
    drawFrame();
    rafId = requestAnimationFrame(tick);
  };

  const startLoopIfEligible = () => {
    if (!isManualPaused && isHeroVisible && rafId === null) {
      rafId = requestAnimationFrame(tick);
    }
  };

  drawFrame();

  if (toggleBtn && prefersReducedMotion) {
    toggleBtn.textContent = "Play \u03c9";
    toggleBtn.setAttribute("aria-pressed", "true");
  }

  ampInput?.addEventListener("input", () => {
    amplitude = Number(ampInput.value);
    if (ampVal) ampVal.textContent = String(amplitude);
    drawFrame();
  });

  freqInput?.addEventListener("input", () => {
    const raw = Number(freqInput.value);
    freqScale = raw / 1000;
    if (freqVal) freqVal.textContent = (raw / 10).toFixed(1);
    drawFrame();
  });

  toggleBtn?.addEventListener("click", () => {
    isManualPaused = !isManualPaused;
    toggleBtn.textContent = isManualPaused ? "Play \u03c9" : "Pause \u03c9";
    toggleBtn.setAttribute("aria-pressed", String(isManualPaused));
    startLoopIfEligible();
  });

  window.addEventListener(
    "scroll",
    () => {
      scrollOffset = window.scrollY * 0.012;
      if (isManualPaused && isHeroVisible) {
        drawFrame();
      }
    },
    { passive: true }
  );

  if (heroSection && "IntersectionObserver" in window) {
    const heroObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isHeroVisible = entry.isIntersecting;
          startLoopIfEligible();
        });
      },
      { threshold: 0.02 }
    );
    heroObserver.observe(heroSection);
  } else {
    startLoopIfEligible();
  }
}

/* ==================== 6. PROJECTS & EXPERIENCE LEGO FILTER ==================== */
function initConstructionBlockFilter() {
  const filterButtons = Array.from(document.querySelectorAll("[data-block-filter]"));
  const projectsGroup = document.getElementById("projects-group");
  const experienceSection = document.getElementById("experience");
  const orgGroup = document.getElementById("org-group");
  const awardsGroup = document.getElementById("awards-group");

  if (!filterButtons.length) return;

  const applyFilter = (selectedBtn) => {
    const filter = selectedBtn.dataset.blockFilter || "all";

    filterButtons.forEach((btn) => {
      const isSelected = btn === selectedBtn;
      btn.classList.toggle("is-active", isSelected);
      btn.setAttribute("aria-pressed", String(isSelected));
    });

    if (projectsGroup) {
      projectsGroup.classList.toggle(
        "is-hidden",
        !(filter === "all" || filter === "project")
      );
    }

    if (experienceSection) {
      experienceSection.classList.toggle(
        "is-hidden",
        !(filter === "all" || filter === "organization" || filter === "award")
      );
    }

    if (orgGroup) {
      orgGroup.classList.toggle(
        "is-hidden",
        !(filter === "all" || filter === "organization")
      );
    }

    if (awardsGroup) {
      awardsGroup.classList.toggle(
        "is-hidden",
        !(filter === "all" || filter === "award")
      );
    }
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => applyFilter(btn));
  });
}

/* ==================== 7. LEGO BASEPLATE SKILL SET FILTER ==================== */
function initSkillBaseplateFilter() {
  const filterButtons = Array.from(document.querySelectorAll("[data-skill-filter]"));
  const skillBricks = Array.from(document.querySelectorAll(".skill-badge-brick"));
  const activeLabel = document.getElementById("skill-active-label");

  if (!filterButtons.length || !skillBricks.length) return;

  const categoryLabels = {
    all: "All Bricks",
    frontend: "Frontend",
    backend: "Backend & DB",
    languages: "Languages",
    tools: "Tools & Modeling",
  };

  const applySkillFilter = (selectedBtn) => {
    const filter = selectedBtn.dataset.skillFilter || "all";

    filterButtons.forEach((btn) => {
      const isSelected = btn === selectedBtn;
      btn.classList.toggle("is-active", isSelected);
      btn.setAttribute("aria-pressed", String(isSelected));
    });

    let visibleCount = 0;
    skillBricks.forEach((brick) => {
      const matches = filter === "all" || brick.dataset.category === filter;
      brick.classList.toggle("is-hidden", !matches);
      if (matches) visibleCount += 1;
    });

    if (activeLabel) {
      activeLabel.textContent = `|S| = ${visibleCount} (${categoryLabels[filter] || filter})`;
    }
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => applySkillFilter(btn));
  });
}

/* ==================== 8. CARTESIAN COORDINATE TOOLTIP ON PROJECT CARDS ==================== */
function initProjectCoordTooltips() {
  const projectCards = Array.from(document.querySelectorAll(".project-card"));
  if (!projectCards.length) return;

  projectCards.forEach((card) => {
    const tooltip = card.querySelector(".math-coord-tooltip");
    if (!tooltip) return;

    const baseCoord = card.dataset.coordBase || "[2, 0]";

    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = Math.round(event.clientX - rect.left);
      const y = Math.round(event.clientY - rect.top);
      tooltip.textContent = `${baseCoord} | (x:${x}, y:${y})`;
    });

    card.addEventListener("mouseleave", () => {
      tooltip.textContent = `${baseCoord} | f(x, y)`;
    });
  });
}

/* ==================== 9. CASE STUDY ARCHITECTURE MODAL ==================== */
function initCaseStudyModal() {
  const modal = document.getElementById("case-study-modal");
  const closeBtn = document.getElementById("modal-close-btn");
  const modalTitle = document.getElementById("modal-title");
  const modalRole = document.getElementById("modal-role");
  const modalBody = document.getElementById("modal-body");
  const modalLinks = document.getElementById("modal-links");
  const triggers = document.querySelectorAll("[data-case-study]");

  if (!modal || !triggers.length) return;

  const caseStudies = {
    easygo: {
      title: "EasyGo \u2013 Vehicle Rental Web Application",
      role: "Frontend & JavaScript Architecture // 2026",
      summary:
        "Designed and built a multi-page vehicle rental web experience focused on frictionless vehicle selection, transparent dynamic pricing, and client-side order persistence without requiring an external server round-trip.",
      highlights: [
        "URL query-string vehicle auto-selection so clicking any catalog card pre-populates the booking form accurately.",
        "Real-time mathematical cost calculator computing duration \u00d7 daily rate + service options instantaneously.",
        "Persistent booking & order tracking state stored in structured JSON via browser localStorage.",
        "Viewport-aware scroll reveal animations powered by the native IntersectionObserver API."
      ],
      demoUrl: "https://starrays.github.io/EasyGo/",
      repoUrl: "https://github.com/starrays/EasyGo"
    },
    starrays: {
      title: "starrays \u2013 Modular LEGO & Math Portfolio",
      role: "Personal Design System & Vanilla JS Engineering // 2026",
      summary:
        "Engineered a zero-dependency web portfolio uniting modular 3D LEGO brick tactility, Light/Dark Color Hunt theming, interactive trigonometry, and official certificate verification.",
      highlights: [
        "Dual Light & Dark theme engine powered by CSS Custom Properties and localStorage with zero flash on load.",
        "Interactive Sine Wave Lab allowing real-time DOM manipulation of amplitude (A) and wave number (k) on SVG paths.",
        "Built-in Certificate Preview Modal supporting both high-resolution PNG/JPEG images and embedded PDF documents."
      ],
      demoUrl: "#top",
      repoUrl: "https://github.com/starrays"
    }
  };

  let lastFocusedEl = null;

  const closeModal = () => {
    modal.classList.add("is-hidden");
    document.body.style.overflow = "";
    lastFocusedEl?.focus();
  };

  const openModal = (key, triggerEl) => {
    const data = caseStudies[key];
    if (!data) return;

    lastFocusedEl = triggerEl;
    modalTitle.textContent = data.title;
    modalRole.textContent = data.role;

    modalBody.innerHTML = "";
    const p = document.createElement("p");
    p.textContent = data.summary;
    const ul = document.createElement("ul");
    ul.className = "modal-list";
    data.highlights.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      ul.appendChild(li);
    });
    modalBody.append(p, ul);

    modalLinks.innerHTML = "";
    const demoLink = document.createElement("a");
    demoLink.href = data.demoUrl;
    demoLink.className = "btn btn-primary lego-btn";
    demoLink.textContent = "Open Live Project";
    if (data.demoUrl.startsWith("http")) {
      demoLink.target = "_blank";
      demoLink.rel = "noopener noreferrer";
    } else {
      demoLink.addEventListener("click", (e) => {
        e.preventDefault();
        closeModal();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    const repoLink = document.createElement("a");
    repoLink.href = data.repoUrl;
    repoLink.className = "btn btn-secondary lego-btn";
    repoLink.target = "_blank";
    repoLink.rel = "noopener noreferrer";
    repoLink.textContent = "View GitHub";

    modalLinks.append(demoLink, repoLink);

    modal.classList.remove("is-hidden");
    document.body.style.overflow = "hidden";
    closeBtn?.focus();
  };

  triggers.forEach((btn) => {
    btn.addEventListener("click", () => {
      openModal(btn.dataset.caseStudy, btn);
    });
  });

  closeBtn?.addEventListener("click", closeModal);

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.classList.contains("is-hidden")) {
      closeModal();
    }
  });
}

/* ==================== 10. CERTIFICATE PREVIEW MODAL (IMAGE & PDF) ==================== */
function initCertificateModal() {
  const modal = document.getElementById("cert-modal");
  const closeBtn = document.getElementById("cert-close-btn");
  const titleEl = document.getElementById("cert-modal-title");
  const issuerEl = document.getElementById("cert-modal-issuer");
  const stageEl = document.getElementById("cert-preview-stage");
  const openTabLink = document.getElementById("cert-open-tab");
  const downloadLink = document.getElementById("cert-download-link");
  const certButtons = document.querySelectorAll("[data-cert-src]");

  if (!modal || !stageEl || !certButtons.length) return;

  let lastFocusedEl = null;

  const closeCertModal = () => {
    modal.classList.add("is-hidden");
    stageEl.innerHTML = "";
    document.body.style.overflow = "";
    lastFocusedEl?.focus();
  };

  const openCertModal = (btn) => {
    const src = btn.dataset.certSrc;
    const type = btn.dataset.certType || "image";
    const title = btn.dataset.certTitle || "Official Certificate";
    const issuer = btn.dataset.certIssuer || "";

    if (!src) return;

    lastFocusedEl = btn;
    if (titleEl) titleEl.textContent = title;
    if (issuerEl) issuerEl.textContent = issuer;
    if (openTabLink) openTabLink.href = src;
    if (downloadLink) downloadLink.href = src;

    stageEl.innerHTML = "";

    if (type === "pdf") {
      const iframe = document.createElement("iframe");
      iframe.className = "cert-preview-pdf";
      iframe.src = src;
      iframe.title = title;

      const note = document.createElement("p");
      note.className = "cert-pdf-note";
      note.textContent =
        "If your mobile browser does not preview PDFs inline, tap 'Open Full File' below.";

      stageEl.append(iframe, note);
    } else {
      const img = document.createElement("img");
      img.className = "cert-preview-img";
      img.src = src;
      img.alt = title;
      stageEl.appendChild(img);
    }

    modal.classList.remove("is-hidden");
    document.body.style.overflow = "hidden";
    closeBtn?.focus();
  };

  certButtons.forEach((btn) => {
    btn.addEventListener("click", () => openCertModal(btn));
  });

  closeBtn?.addEventListener("click", closeCertModal);

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeCertModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.classList.contains("is-hidden")) {
      closeCertModal();
    }
  });
}

/* ==================== 11. 1-CLICK COPY EMAIL WITH TOAST ==================== */
function initCopyEmail() {
  const copyBtn = document.getElementById("copy-email-btn");
  const toast = document.getElementById("copy-toast");
  if (!copyBtn || !toast) return;

  let toastTimer = null;

  const showToast = (message) => {
    toast.textContent = message;
    toast.classList.add("is-shown");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-shown");
    }, 2600);
  };

  copyBtn.addEventListener("click", async () => {
    const email = copyBtn.dataset.email || "alfinputra080890@gmail.com";
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(email);
      } else {
        const tempInput = document.createElement("textarea");
        tempInput.value = email;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand("copy");
        tempInput.remove();
      }
      copyBtn.textContent = "Copied \u2713";
      showToast(`\u2713 Email copied: ${email}`);
      window.setTimeout(() => {
        copyBtn.textContent = "Copy Email";
      }, 2200);
    } catch {
      showToast(`Email: ${email}`);
    }
  });
}

/* ==================== 12. TACTILE LEGO BUTTON CLICK FEEDBACK ==================== */
function initTactileLegoButtons() {
  const tactileButtons = document.querySelectorAll(
    ".lego-btn, .lego-filter-btn, .lego-nav-btn, .social-brick"
  );

  tactileButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      btn.classList.add("is-pressed");
      window.setTimeout(() => {
        btn.classList.remove("is-pressed");
      }, 140);
    });
  });
}

/* ==================== 13. SCROLL REVEAL ==================== */
function initScrollReveal() {
  const revealItems = Array.from(document.querySelectorAll(".reveal-on-scroll"));
  if (!revealItems.length) return;

  if (!("IntersectionObserver" in window)) {
    revealItems.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -28px 0px",
    }
  );

  revealItems.forEach((item) => observer.observe(item));
}
