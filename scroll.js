// Scroll effects are optional. All content remains available without JavaScript.
(() => {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const progress = document.querySelector(".reading-progress span");
  const topLink = document.querySelector(".back-to-top");
  const header = document.querySelector(".site-header");
  const hero = document.querySelector(".hero, .mood-hero");
  const revealSelector = ".section-heading, .mood-card, .radio-panel, .spotify-pick, .mix-card, .saved-card, .notes-card, .empty-state";
  const registered = new WeakSet();
  let frame = 0;

  function updateScroll() {
    frame = 0;
    const root = document.documentElement;
    const range = Math.max(0, root.scrollHeight - root.clientHeight);
    const position = Math.max(0, window.scrollY);
    if (progress) progress.style.transform = "scaleX(" + (range ? Math.min(1, position / range) : 0) + ")";
    if (header) header.classList.toggle("is-scrolled", position > 8);
    if (topLink) {
      const show = position > Math.max(240, window.innerHeight * .65);
      // Keep a focused control available until focus moves away.
      if (show || document.activeElement !== topLink) topLink.hidden = !show;
    }
    if (hero) {
      const offset = motion.matches ? 0 : Math.min(20, Math.max(0, -hero.getBoundingClientRect().top * .09));
      hero.style.setProperty("--hero-scroll", offset + "px");
    }
  }

  function queueScroll() {
    if (!frame) frame = requestAnimationFrame(updateScroll);
  }

  window.addEventListener("scroll", queueScroll, { passive: true });
  window.addEventListener("resize", queueScroll, { passive: true });
  window.addEventListener("pageshow", queueScroll);
  window.addEventListener("load", queueScroll);
  topLink?.addEventListener("blur", queueScroll);
  updateScroll();

  if (!("IntersectionObserver" in window)) return;

  function reveal(element, immediate = false) {
    observer.unobserve(element);
    element.classList.remove("reveal-pending");
    if (!immediate && !motion.matches) {
      element.classList.add("reveal-in");
      element.addEventListener("animationend", () => element.classList.remove("reveal-in"), { once: true });
    }
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) reveal(entry.target);
    }
  }, { threshold: .08, rootMargin: "0px 0px -20px 0px" });

  function register(element) {
    if (registered.has(element)) return;
    registered.add(element);
    if (motion.matches) return;
    // Leave the initial viewport visible, including on restored scroll positions.
    const box = element.getBoundingClientRect();
    if (box.top < window.innerHeight + 20) return;
    const siblings = Array.from(element.parentElement?.children || []).filter((child) => child.matches(revealSelector));
    const index = Math.max(0, siblings.indexOf(element));
    element.style.setProperty("--reveal-delay", Math.min(index, 3) * 45 + "ms");
    element.classList.add("reveal-pending");
    observer.observe(element);
  }

  document.querySelectorAll(revealSelector).forEach(register);

  // Remixes and saved cards are inserted after the initial page load.
  if ("MutationObserver" in window) {
    const changes = new MutationObserver((records) => {
      queueScroll();
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (!(node instanceof Element)) continue;
          if (node.matches(revealSelector)) register(node);
          node.querySelectorAll(revealSelector).forEach(register);
        }
      }
    });
    document.querySelectorAll("#mix-content, #saved-list").forEach((root) => {
      changes.observe(root, { childList: true, subtree: true });
    });
  }

  document.addEventListener("focusin", (event) => {
    const pending = event.target.closest?.(".reveal-pending");
    if (pending) reveal(pending, true);
  });

  motion.addEventListener?.("change", () => {
    if (motion.matches) {
      document.querySelectorAll(".reveal-pending").forEach((element) => reveal(element, true));
      document.querySelectorAll(".reveal-in").forEach((element) => element.classList.remove("reveal-in"));
    }
    queueScroll();
  });
})();
