// Small, dependency-free interactions for the single-page portfolio.
(() => {
  "use strict";
  const data = window.PORTFOLIO_DATA;
  if (!data) return;
  const site = data.site;
  document.querySelectorAll("#profile-photo, .about-profile img").forEach((image) => {
    image.src = site.avatar;
    image.alt = site.photoAlt || "Portrait of Fardin Islam Fuad";
  });
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const themeToggle = $(`[data-theme-toggle]`);
  const themeLabel = $(`[data-theme-label]`);
  const applyTheme = (theme) => {
    const isDark = theme !== "light";
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
    if (themeToggle) themeToggle.setAttribute("aria-pressed", String(isDark));
    if (themeLabel) themeLabel.textContent = isDark ? "Dark" : "Light";
  };
  let savedTheme = "dark";
  try { savedTheme = localStorage.getItem("fuadfolio-theme") || "dark"; } catch { /* Storage may be unavailable. */ }
  applyTheme(savedTheme);
  themeToggle?.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    try { localStorage.setItem("fuadfolio-theme", nextTheme); } catch { /* Keep the in-page toggle usable. */ }
  });
  const escapeHTML = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);

  // Render cards from the one editable data file; the HTML remains meaningful without JavaScript.
  const projectCard = (project, index, compact = false) => compact
    ? `<article class="featured-card"><p class="eyebrow">${escapeHTML(project.category)}</p><h3>${escapeHTML(project.title)}</h3><p>${escapeHTML(project.summary)}</p></article>`
    : `<article class="project-card" data-category="${escapeHTML(project.category)}">
        <div class="project-card-top"><span class="eyebrow">${escapeHTML(project.category)}</span><span class="project-index" aria-hidden="true">${String(index + 1).padStart(2, "0")}</span></div>
        <h3>${escapeHTML(project.title)}</h3><p>${escapeHTML(project.summary)}</p>
        <ul class="tag-list" aria-label="Technologies">${project.tech.map((tag) => `<li>${escapeHTML(tag)}</li>`).join("")}</ul>
        <div class="project-links"><a href="${escapeHTML(project.repo)}" target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a><a href="${escapeHTML(project.demo)}" target="_blank" rel="noopener noreferrer">Live Demo <span aria-hidden="true">↗</span></a><button class="text-button details-trigger" type="button" data-project="${escapeHTML(project.id)}" aria-haspopup="dialog">Details <span aria-hidden="true">↗</span></button></div>
      </article>`;

  const featured = $("[data-featured-projects]");
  if (featured) featured.innerHTML = site.projects.slice(0, 3).map((project, index) => projectCard(project, index, true)).join("");
  const projectGrid = $("[data-project-grid]");
  if (projectGrid) projectGrid.innerHTML = site.projects.map((project, index) => projectCard(project, index)).join("");
  const stack = $("[data-tech-stack]");
  if (stack) stack.innerHTML = site.techStack.map((tool) => `<li>${escapeHTML(tool)}</li>`).join("");
  const skills = $("[data-skills]");
  if (skills) skills.innerHTML = site.skills.map((skill) => `<li>${escapeHTML(skill)}</li>`).join("");
  if ($("[data-site-bio]")) $("[data-site-bio]").textContent = site.bio;
  if ($("[data-about-copy]")) $("[data-about-copy]").textContent = site.about;
  if ($("[data-about-more]")) $("[data-about-more]").textContent = site.aboutMore;

  const education = $("[data-education]");
  if (education) education.innerHTML = site.education.map((item) => `<article class="timeline-item"><p class="eyebrow">${escapeHTML(item.period)}</p><h4>${escapeHTML(item.program)}</h4><p class="school">${escapeHTML(item.school)}</p><p>${escapeHTML(item.description)}</p></article>`).join("");
  const stats = $("[data-stats]");
  if (stats) stats.innerHTML = site.stats.map((item) => `<a class="stat-card" href="${escapeHTML(item.url)}" target="_blank" rel="noopener noreferrer"><span class="stat-label">${escapeHTML(item.label)}</span><strong>${escapeHTML(item.value)}</strong><span class="stat-detail">${escapeHTML(item.detail)}</span></a>`).join("");
  const emailLink = $("[data-email-link]");
  if (emailLink) { emailLink.href = `mailto:${site.email}`; emailLink.textContent = site.email; }
  const phoneLink = $("[data-phone-link]");
  if (phoneLink) { phoneLink.href = `tel:${site.phoneDial || site.phone}`; phoneLink.textContent = site.phone; }
  const socials = $("[data-social-links]");
  if (socials) socials.innerHTML = site.socials.map((item) => `<li><a href="${escapeHTML(item.url)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHTML(item.label)} ${escapeHTML(item.handle)} (opens in new tab)"><span class="social-mark" aria-hidden="true">${escapeHTML(item.mark)}</span><span>${escapeHTML(item.label)}</span></a></li>`).join("");

  // Category controls keep the complete six-project collection filterable without a framework.
  const filterBar = $("[data-project-filters]");
  const count = $("[data-project-count]");
  if (filterBar && projectGrid) {
    const categories = ["All", ...new Set(site.projects.map((project) => project.category))];
    filterBar.innerHTML = categories.map((category, index) => `<button class="filter-button${index === 0 ? " is-active" : ""}" type="button" data-filter="${escapeHTML(category)}" aria-pressed="${index === 0}">${escapeHTML(category)}</button>`).join("");
    const applyFilter = (category) => {
      let visible = 0;
      $$(".project-card", projectGrid).forEach((card) => {
        const show = category === "All" || card.dataset.category === category;
        card.hidden = !show;
        if (show) visible += 1;
      });
      if (count) count.textContent = `${visible} ${visible === 1 ? "project" : "projects"}`;
      $$("[data-filter]", filterBar).forEach((button) => {
        const active = button.dataset.filter === category;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
      });
    };
    filterBar.addEventListener("click", (event) => {
      const button = event.target.closest("[data-filter]");
      if (button) applyFilter(button.dataset.filter);
    });
    applyFilter("All");
  }

  // Native dialog provides modal semantics; explicit key handling cycles focus and restores it.
  const dialog = $("#project-dialog");
  let opener = null;
  const focusableInDialog = () => $$("a[href], button:not([disabled]), [tabindex]:not([tabindex='-1'])", dialog);
  if (dialog) {
    document.addEventListener("click", (event) => {
      const trigger = event.target.closest(".details-trigger");
      if (!trigger) return;
      const project = site.projects.find((item) => item.id === trigger.dataset.project);
      if (!project) return;
      opener = trigger;
      $("[data-dialog-category]", dialog).textContent = project.category;
      $("#dialog-title", dialog).textContent = project.title;
      $("[data-dialog-description]", dialog).textContent = project.description;
      $("[data-dialog-tags]", dialog).innerHTML = project.tech.map((tag) => `<li>${escapeHTML(tag)}</li>`).join("");
      const repo = $("[data-dialog-repo]", dialog);
      const demo = $("[data-dialog-demo]", dialog);
      repo.href = project.repo;
      demo.href = project.demo;
      if (typeof dialog.showModal === "function") dialog.showModal();
    });
    $(".dialog-close", dialog).addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener("keydown", (event) => {
      if (event.key !== "Tab") return;
      const items = focusableInDialog();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    });
    dialog.addEventListener("close", () => opener?.focus());
  }

  // Copy feedback is announced accessibly; a fallback supports non-secure/local previews.
  const copyButton = $("[data-copy-email]");
  const copyStatus = $("[data-copy-status]");
  copyButton?.addEventListener("click", async () => {
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(site.email);
      else {
        const field = document.createElement("textarea");
        field.value = site.email; field.setAttribute("readonly", ""); field.style.position = "fixed"; field.style.opacity = "0";
        document.body.append(field); field.select();
        const copied = document.execCommand("copy"); field.remove();
        if (!copied) throw new Error("Clipboard unavailable");
      }
      if (copyStatus) copyStatus.textContent = "Email copied to clipboard.";
    } catch { if (copyStatus) copyStatus.textContent = `Copy unavailable — email: ${site.email}`; }
  });

  // The contact form prepares a mailto message; no server or data collection is added.
  $("[data-contact-form]")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const subject = encodeURIComponent(`Portfolio message from ${form.get("name")}`);
    const body = encodeURIComponent(`From: ${form.get("name")} (${form.get("email")})\n\n${form.get("message")}`);
    const status = $("[data-form-status]");
    if (status) status.textContent = "Opening your email app with the message ready to send.";
    window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`;
  });

  // Soft coral spotlight follows a mouse/pen pointer over tiles; touch stays native.
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    $$(".glass-tile, .project-card, .featured-card, .stat-card").forEach((tile) => {
      tile.addEventListener("pointermove", (event) => {
        if (event.pointerType === "touch") return;
        const bounds = tile.getBoundingClientRect();
        tile.style.setProperty("--spotlight-x", `${event.clientX - bounds.left}px`);
        tile.style.setProperty("--spotlight-y", `${event.clientY - bounds.top}px`);
        tile.style.setProperty("--spotlight-alpha", "0.13");
      }, { passive: true });
      tile.addEventListener("pointerleave", () => tile.style.setProperty("--spotlight-alpha", "0"));
    });
  }

  // Reveal transitions are progressive enhancement and remain off for reduced-motion users.
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reducedMotion && "IntersectionObserver" in window) {
    document.body.classList.add("reveal-ready");
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); }
      });
    }, { threshold: 0.12 });
    $$('[data-reveal]').forEach((element, index) => {
      element.style.setProperty("--reveal-delay", `${Math.min(index, 7) * 55}ms`);
      revealObserver.observe(element);
    });
  } else {
    $$('[data-reveal]').forEach((element) => element.classList.add("is-visible"));
  }

  // Keep the rail current and mirror the visible section in the plain URL hash.
  const sections = $$("main .page-section[id]");
  const navLinks = $$(".nav-link");
  if ("IntersectionObserver" in window) {
    const activeObserver = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      const id = visible.target.id;
      navLinks.forEach((link) => {
        const active = link.hash === `#${id}`;
        link.classList.toggle("is-active", active);
        if (active) link.setAttribute("aria-current", "location"); else link.removeAttribute("aria-current");
      });
      if (location.hash !== `#${id}`) history.replaceState(null, "", `#${id}`);
    }, { rootMargin: "-30% 0px -50% 0px", threshold: [0, 0.15, 0.35, 0.6] });
    sections.forEach((section) => activeObserver.observe(section));
  }
  navLinks.forEach((link) => link.addEventListener("click", (event) => {
    const target = $(link.hash);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", link.hash);
  }));
})();
