/* ============================================================
   Miguel Amaral · Software Engineer Portfolio
   Theme toggle, soothing scroll choreography, interactive
   IDE/terminal playground, skill filters & command palette.
   ============================================================ */

(() => {
  "use strict";

  // ============ Helpers & Toast ============
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("visible");
    }, 2600);
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(successMsg),
        () => fallbackCopy(text, successMsg)
      );
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(successMsg);
    } catch {
      showToast(`Email: ${text}`);
    }
    document.body.removeChild(ta);
  }

  // ============ Theme Toggle (Light Pastel Default / Dark Twilight) ============
  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const THEME_KEY = "miguel-portfolio-theme";

  function applyTheme(theme, announce = false) {
    root.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore storage restrictions
    }
    if (themeToggle) {
      const next = theme === "dark" ? "light" : "dark";
      themeToggle.setAttribute("aria-label", `Switch to ${next} mode`);
    }
    if (announce) {
      showToast(
        theme === "dark"
          ? "Switched to twilight pastel dark mode"
          : "Switched to airy pastel light mode"
      );
    }
  }

  function toggleTheme(announce = true) {
    const current = root.getAttribute("data-theme") || "light";
    applyTheme(current === "dark" ? "light" : "dark", announce);
  }

  // Initialize saved theme (defaults to light pastel canvas)
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "dark" || saved === "light") {
      applyTheme(saved, false);
    } else {
      applyTheme("light", false);
    }
  } catch {
    applyTheme("light", false);
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => toggleTheme(true));
  }

  // ============ Zen Mode Easter Egg ============
  function toggleZenMode() {
    const active = document.body.classList.toggle("zen-mode");
    showToast(
      active
        ? "Zen breathing mode enabled — take a deep breath"
        : "Zen breathing mode paused"
    );
    return active;
  }

  // ============ Scroll Progress & Nav State ============
  const nav = document.getElementById("nav");
  const scrollProgress = document.getElementById("scrollProgress");

  const handleScroll = () => {
    const y = window.scrollY;
    if (nav) nav.classList.toggle("nav--scrolled", y > 18);
    if (scrollProgress) {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0;
      scrollProgress.style.width = `${pct}%`;
    }
  };

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  // ============ Gentle Staggered Scroll Reveal ============
  const revealEls = document.querySelectorAll(".reveal");

  // Assign gentle stagger to sibling reveals inside grids
  document.querySelectorAll(".about__facts, .cards, .skills, .creds-grid").forEach((group) => {
    group.querySelectorAll(":scope > .reveal").forEach((el, idx) => {
      el.style.transitionDelay = `${Math.min(idx * 75, 300)}ms`;
    });
  });

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -24px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  // ============ Active Section Highlighting ============
  const sections = document.querySelectorAll("section[id]");
  const navAnchors = document.querySelectorAll(".nav__links a[href^='#']");

  if ("IntersectionObserver" in window && sections.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navAnchors.forEach((link) => {
              link.classList.toggle("active", link.getAttribute("href") === id);
            });
          }
        });
      },
      { rootMargin: "-36% 0px -56% 0px" }
    );
    sections.forEach((sec) => sectionObserver.observe(sec));
  }

  // ============ Mobile Navigation ============
  const burger = document.getElementById("navBurger");
  const navLinks = document.getElementById("navLinks");

  function closeMobileNav() {
    if (!navLinks || !burger) return;
    navLinks.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
  }

  if (burger && navLinks) {
    burger.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      burger.setAttribute("aria-expanded", String(open));
    });
    navLinks.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", closeMobileNav);
    });
  }

  // ============ Interactive Studio Tabs & Terminal ============
  const studioTabs = document.querySelectorAll(".studio__tab");
  const studioPanels = {
    code: document.getElementById("panel-code"),
    mcp: document.getElementById("panel-mcp"),
    term: document.getElementById("panel-term"),
  };
  const tryTerminalBtn = document.getElementById("tryTerminalBtn");
  const termForm = document.getElementById("termForm");
  const termInput = document.getElementById("termInput");
  const termOutput = document.getElementById("termOutput");

  function switchStudioTab(target, focusTerm = false) {
    studioTabs.forEach((tab) => {
      const isMatch = tab.dataset.tab === target;
      tab.classList.toggle("active", isMatch);
      tab.setAttribute("aria-selected", String(isMatch));
    });

    Object.entries(studioPanels).forEach(([key, panel]) => {
      if (!panel) return;
      const show = key === target;
      panel.hidden = !show;
      panel.classList.toggle("active", show);
    });

    if (tryTerminalBtn) {
      tryTerminalBtn.textContent =
        target === "term" ? "view engineer.py →" : "try terminal →";
    }

    if (target === "term" && focusTerm && termInput) {
      termInput.focus();
    }
  }

  studioTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      switchStudioTab(tab.dataset.tab, tab.dataset.tab === "term");
    });
  });

  if (tryTerminalBtn) {
    tryTerminalBtn.addEventListener("click", () => {
      const termVisible = studioPanels.term && !studioPanels.term.hidden;
      switchStudioTab(termVisible ? "code" : "term", !termVisible);
    });
  }

  // Terminal command engine
  const history = [];
  let historyIdx = -1;

  function appendTermLine(text, variant = "") {
    if (!termOutput) return;
    const div = document.createElement("div");
    div.className = variant ? `term__line term__line--${variant}` : "term__line";
    div.textContent = text;
    termOutput.appendChild(div);
    termOutput.scrollTop = termOutput.scrollHeight;
  }

  function appendTermCommand(cmd) {
    if (!termOutput) return;
    const div = document.createElement("div");
    div.className = "term__line";
    const promptSpan = document.createElement("span");
    promptSpan.className = "term__prompt";
    promptSpan.textContent = "miguel@dev:~$";
    div.appendChild(promptSpan);
    div.appendChild(document.createTextNode(cmd));
    termOutput.appendChild(div);
    termOutput.scrollTop = termOutput.scrollHeight;
  }

  function triggerDownload(href, filename) {
    const a = document.createElement("a");
    a.href = href;
    if (filename) a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  function runTerminalCommand(raw) {
    const trimmed = raw.trim();
    if (!trimmed) return;

    appendTermCommand(trimmed);
    history.unshift(trimmed);
    historyIdx = -1;

    const cmd = trimmed.toLowerCase();

    switch (cmd) {
      case "help":
        appendTermLine("Available commands:", "sky");
        appendTermLine("  whoami     — engineer bio & positioning");
        appendTermLine("  stack      — languages, backend & DevOps toolkit");
        appendTermLine("  ai         — AI tooling & Automated Software Factory");
        appendTermLine("  istqb      — ISTQB® CTFL v4.0 certification details");
        appendTermLine("  projects   — key systems & initiatives");
        appendTermLine("  neofetch   — system specs & dev profile");
        appendTermLine("  theme      — toggle light / dark pastel theme");
        appendTermLine("  zen        — toggle calming Zen breathing aura");
        appendTermLine("  resume     — download Resume PDF");
        appendTermLine("  cert       — download ISTQB Certificate PDF");
        appendTermLine("  contact    — email & LinkedIn");
        appendTermLine("  clear      — clear terminal output");
        break;

      case "whoami":
        appendTermLine(
          "Miguel Amaral — Software Engineer (4 yrs) & AI Champion.",
          "accent"
        );
        appendTermLine(
          "MSc ECE (Control, Robotics & AI) @ Instituto Superior Técnico."
        );
        appendTermLine(
          "Focused on C/C++, Python, Golang, backend APIs, CI/CD & AI-powered SDLCs."
        );
        break;

      case "stack":
      case "skills":
        appendTermLine("Core Software Engineering Stack:", "accent");
        appendTermLine("  • Languages: Python, C++, C, Golang, Bash", "sage");
        appendTermLine("  • Backend/Data: FastAPI, Flask, Pydantic, PostgreSQL, Redis", "sky");
        appendTermLine("  • CI/CD & Ops: GitHub Actions, Jenkins, Docker, Robot Framework, WSL");
        break;

      case "ai":
      case "ai --stack":
        appendTermLine("AI & Developer Experience — Automated Software Factory:", "accent");
        appendTermLine("  • Tools: Claude Code, GitHub Copilot, Google Antigravity", "sage");
        appendTermLine("  • Stack: RAG, MCP, Agent Orchestration", "sky");
        appendTermLine(
          "  • Factory: Automated docs, codegen, CI failure diagnostics & code reviews"
        );
        break;

      case "istqb":
        appendTermLine("ISTQB® Certified Tester — Foundation Level (CTFL v4.0)", "sage");
        appendTermLine("  • Issuer: German Testing Board (GTB) / iSQI GmbH");
        appendTermLine("  • Cert ID: 26-CTFL 4-282383-12 · Issued: 24/09/2026");
        appendTermLine("  • Tip: run 'cert' to download the PDF certificate.", "muted");
        break;

      case "projects":
        appendTermLine("1. Automated Software Factory & AI Enablement (Claude Code / Copilot / Antigravity)", "accent");
        appendTermLine("2. Distributed Data Ingestion Tool (MQTT pub/sub for CAN/LIN/Modbus)", "sky");
        appendTermLine("3. Over-The-Air Update Pipeline (secure delivery, 50% faster deployments)", "sage");
        appendTermLine("4. CI/CD & DevOps Pipelines (Jenkins, GitHub Actions, Docker, Robot Framework)");
        break;

      case "neofetch":
        appendTermLine("   ╭──────────╮   miguel@software-engineer", "accent");
        appendTermLine("   │  < MA /> │   ------------------------", "accent");
        appendTermLine("   │  ~ zen ~ │   Role: Software Engineer · AI Champion", "sky");
        appendTermLine("   ╰──────────╯   Cert: ISTQB® CTFL v4.0", "sage");
        appendTermLine("                  Langs: Python, C++, C, Golang, Bash");
        appendTermLine("                  Backend: FastAPI · Flask · Pydantic · PostgreSQL · Redis");
        appendTermLine("                  DevOps: GitHub Actions · Jenkins · Docker · WSL");
        appendTermLine("                  AI: Claude Code · Copilot · Google Antigravity · MCP · RAG");
        break;

      case "theme":
        toggleTheme(true);
        appendTermLine(
          `Theme set to '${root.getAttribute("data-theme")}'.`,
          "accent"
        );
        break;

      case "zen": {
        const isZen = toggleZenMode();
        appendTermLine(
          isZen ? "Zen aura activated. Breathe in... breathe out." : "Zen aura deactivated.",
          "sage"
        );
        break;
      }

      case "resume":
        triggerDownload("Miguel_Amaral_Resume.pdf", "Miguel_Amaral_Resume.pdf");
        appendTermLine("Downloading Miguel_Amaral_Resume.pdf...", "accent");
        break;

      case "cert":
        triggerDownload("26-CTFL%204-282383-12.pdf", "Miguel_Amaral_ISTQB_CTFL_v4.pdf");
        appendTermLine("Downloading ISTQB CTFL v4.0 certificate PDF...", "sage");
        break;

      case "contact":
      case "email":
        appendTermLine("Email:    miguel.s.amaral1999@gmail.com", "accent");
        appendTermLine("LinkedIn: https://linkedin.com/in/miguel-silva-amaral", "sky");
        break;

      case "clear":
        if (termOutput) termOutput.innerHTML = "";
        break;

      default:
        appendTermLine(
          `command not found: '${trimmed}'. Type 'help' to see available commands.`,
          "muted"
        );
    }
  }

  if (termForm && termInput) {
    termForm.addEventListener("submit", (e) => {
      e.preventDefault();
      runTerminalCommand(termInput.value);
      termInput.value = "";
    });

    termInput.addEventListener("keydown", (e) => {
      if (e.key === "ArrowUp") {
        if (history.length && historyIdx < history.length - 1) {
          historyIdx += 1;
          termInput.value = history[historyIdx];
          e.preventDefault();
        }
      } else if (e.key === "ArrowDown") {
        if (historyIdx > 0) {
          historyIdx -= 1;
          termInput.value = history[historyIdx];
        } else {
          historyIdx = -1;
          termInput.value = "";
        }
        e.preventDefault();
      }
    });
  }

  document.querySelectorAll(".term__chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      runTerminalCommand(chip.dataset.cmd || "");
      if (termInput) termInput.focus();
    });
  });

  // ============ Skill Category Filters ============
  const filterPills = document.querySelectorAll(".filter-pill");
  const skillCards = document.querySelectorAll("#skillsGrid .skill");

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const filter = pill.dataset.filter;
      filterPills.forEach((p) => p.classList.toggle("active", p === pill));

      skillCards.forEach((card) => {
        const match = filter === "all" || card.dataset.cat === filter;
        card.classList.toggle("is-hidden", !match);
        if (match) card.classList.add("visible");
      });
    });
  });

  // ============ Copy Email Button ============
  const copyEmailBtn = document.getElementById("copyEmailBtn");
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", () => {
      const email = copyEmailBtn.dataset.email || "miguel.s.amaral1999@gmail.com";
      copyText(email, "Email copied to clipboard");
    });
  }

  // ============ Command Palette (Ctrl+K / Cmd+K) ============
  const cmdTrigger = document.getElementById("cmdTrigger");
  const cmdShortcut = document.getElementById("cmdShortcut");
  const paletteBackdrop = document.getElementById("paletteBackdrop");
  const paletteInput = document.getElementById("paletteInput");
  const paletteList = document.getElementById("paletteList");

  const isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
  if (cmdShortcut) {
    cmdShortcut.textContent = isMac ? "⌘K" : "Ctrl K";
  }
  const footerKbd = document.querySelector(".footer__kbd");
  if (footerKbd) {
    footerKbd.textContent = isMac ? "⌘K" : "Ctrl+K";
  }

  const paletteActions = [
    {
      label: "Jump to About",
      hint: "#about",
      keywords: "about bio intro",
      run: () => scrollToSection("#about"),
    },
    {
      label: "Jump to Experience",
      hint: "#experience",
      keywords: "experience bosch work ai champion",
      run: () => scrollToSection("#experience"),
    },
    {
      label: "Jump to Projects & Software Factory",
      hint: "#projects",
      keywords: "projects factory mcp rag copilot claude antigravity ota mqtt docker",
      run: () => scrollToSection("#projects"),
    },
    {
      label: "Jump to Skills & Stack",
      hint: "#skills",
      keywords: "skills python c++ golang fastapi flask pydantic postgresql redis docker github actions jenkins istqb",
      run: () => scrollToSection("#skills"),
    },
    {
      label: "Jump to ISTQB Certification & Education",
      hint: "#credentials",
      keywords: "istqb ctfl certification education ist msc",
      run: () => scrollToSection("#credentials"),
    },
    {
      label: "Jump to Contact",
      hint: "#contact",
      keywords: "contact email linkedin",
      run: () => scrollToSection("#contact"),
    },
    {
      label: "Open Interactive Terminal",
      hint: "miguel.sh",
      keywords: "terminal shell cli neofetch geek",
      run: () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
        switchStudioTab("term", true);
      },
    },
    {
      label: "Toggle Light / Dark Pastel Theme",
      hint: "theme",
      keywords: "dark light mode theme appearance",
      run: () => toggleTheme(true),
    },
    {
      label: "Toggle Calm Zen Breathing Mode",
      hint: "easter egg",
      keywords: "zen calm breathe pastel animation",
      run: () => toggleZenMode(),
    },
    {
      label: "Download Resume (PDF)",
      hint: "PDF",
      keywords: "resume cv download pdf",
      run: () => {
        triggerDownload("Miguel_Amaral_Resume.pdf", "Miguel_Amaral_Resume.pdf");
        showToast("Downloading Resume PDF...");
      },
    },
    {
      label: "Download ISTQB CTFL v4.0 Certificate (PDF)",
      hint: "PDF",
      keywords: "istqb certificate download pdf ctfl",
      run: () => {
        triggerDownload("26-CTFL%204-282383-12.pdf", "Miguel_Amaral_ISTQB_CTFL_v4.pdf");
        showToast("Downloading ISTQB Certificate PDF...");
      },
    },
    {
      label: "Copy Email Address",
      hint: "clipboard",
      keywords: "copy email mail contact",
      run: () => copyText("miguel.s.amaral1999@gmail.com", "Email copied to clipboard"),
    },
    {
      label: "Open LinkedIn Profile",
      hint: "external",
      keywords: "linkedin social profile",
      run: () => window.open("https://linkedin.com/in/miguel-silva-amaral", "_blank", "noopener"),
    },
  ];

  function scrollToSection(selector) {
    const el = document.querySelector(selector);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }

  let filteredActions = [...paletteActions];
  let selectedIdx = 0;

  function renderPaletteList() {
    if (!paletteList) return;
    paletteList.innerHTML = "";

    if (!filteredActions.length) {
      const empty = document.createElement("li");
      empty.className = "palette__empty mono";
      empty.textContent = "No matching commands found.";
      paletteList.appendChild(empty);
      return;
    }

    filteredActions.forEach((item, idx) => {
      const li = document.createElement("li");
      li.className = "palette__item";
      li.setAttribute("role", "option");
      li.setAttribute("aria-selected", String(idx === selectedIdx));

      const labelSpan = document.createElement("span");
      labelSpan.textContent = item.label;

      const hintSpan = document.createElement("span");
      hintSpan.className = "palette__item-hint";
      hintSpan.textContent = item.hint;

      li.appendChild(labelSpan);
      li.appendChild(hintSpan);

      li.addEventListener("mouseenter", () => {
        selectedIdx = idx;
        updateSelectedVisual();
      });

      li.addEventListener("click", () => {
        closePalette();
        item.run();
      });

      paletteList.appendChild(li);
    });
  }

  function updateSelectedVisual() {
    if (!paletteList) return;
    paletteList.querySelectorAll(".palette__item").forEach((el, idx) => {
      el.setAttribute("aria-selected", String(idx === selectedIdx));
      if (idx === selectedIdx) {
        el.scrollIntoView({ block: "nearest" });
      }
    });
  }

  function openPalette() {
    if (!paletteBackdrop || !paletteInput) return;
    paletteBackdrop.hidden = false;
    paletteBackdrop.setAttribute("aria-hidden", "false");
    paletteInput.value = "";
    filteredActions = [...paletteActions];
    selectedIdx = 0;
    renderPaletteList();
    setTimeout(() => paletteInput.focus(), 10);
  }

  function closePalette() {
    if (!paletteBackdrop) return;
    paletteBackdrop.hidden = true;
    paletteBackdrop.setAttribute("aria-hidden", "true");
  }

  if (cmdTrigger) {
    cmdTrigger.addEventListener("click", openPalette);
  }

  if (paletteBackdrop) {
    paletteBackdrop.addEventListener("click", (e) => {
      if (e.target === paletteBackdrop) closePalette();
    });
  }

  if (paletteInput) {
    paletteInput.addEventListener("input", () => {
      const q = paletteInput.value.trim().toLowerCase();
      filteredActions = paletteActions.filter(
        (a) =>
          a.label.toLowerCase().includes(q) ||
          a.hint.toLowerCase().includes(q) ||
          a.keywords.includes(q)
      );
      selectedIdx = 0;
      renderPaletteList();
    });

    paletteInput.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (filteredActions.length) {
          selectedIdx = (selectedIdx + 1) % filteredActions.length;
          updateSelectedVisual();
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (filteredActions.length) {
          selectedIdx =
            (selectedIdx - 1 + filteredActions.length) % filteredActions.length;
          updateSelectedVisual();
        }
      } else if (e.key === "Enter") {
        e.preventDefault();
        const item = filteredActions[selectedIdx];
        if (item) {
          closePalette();
          item.run();
        }
      } else if (e.key === "Escape") {
        e.preventDefault();
        closePalette();
      }
    });
  }

  // Global keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (paletteBackdrop && !paletteBackdrop.hidden) {
        closePalette();
      } else {
        openPalette();
      }
    } else if (e.key === "Escape") {
      closePalette();
      closeMobileNav();
    }
  });
})();
