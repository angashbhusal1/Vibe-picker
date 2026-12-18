// Pointer reactions are decorative. Links and controls work without them.
(() => {
  const targets = ".hero, .mood-hero, .section-heading, .mood-card, .radio-panel, .mix-card, .spotify-pick, .saved-card";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let active = null;
  let frame = 0;
  let point = null;
  let needleAngle = 0;

  function shortestAngle(target, previous) {
    const difference = ((target - previous + 540) % 360 + 360) % 360 - 180;
    return previous + difference;
  }

  function clear() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    if (!active) return;
    const resetAngle = shortestAngle(0, needleAngle);
    active._needleAngle = resetAngle;
    active.style.setProperty("--needle-angle", resetAngle + "deg");
    active.style.setProperty("--mx", "0");
    active.style.setProperty("--my", "0");
    active.classList.remove("has-pointer");
    active = null;
    point = null;
    needleAngle = 0;
  }

  function draw() {
    frame = 0;
    if (!active || !point) return;
    const box = active.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const x = Math.max(0, Math.min(1, (point.x - box.left) / box.width));
    const y = Math.max(0, Math.min(1, (point.y - box.top) / box.height));
    active.style.setProperty("--mx", String((x - .5) * 2));
    active.style.setProperty("--my", String((y - .5) * 2));
    active.style.setProperty("--px", (x * 100) + "%");
    active.style.setProperty("--py", (y * 100) + "%");
    const needle = active.querySelector(".compass-needle");
    if (needle) {
      const svg = needle.ownerSVGElement;
      let center;
      const matrix = svg.getScreenCTM && svg.getScreenCTM();
      if (matrix && window.DOMPoint) center = new DOMPoint(72, 60).matrixTransform(matrix);
      else {
        const art = svg.getBoundingClientRect();
        center = { x: art.left + art.width * 72 / 140, y: art.top + art.height / 2 };
      }
      const dx = point.x - center.x;
      const dy = point.y - center.y;
      if (Math.hypot(dx, dy) > 3) {
        const target = Math.atan2(dy, dx) * 180 / Math.PI + 69;
        needleAngle = shortestAngle(target, needleAngle);
        active._needleAngle = needleAngle;
        active.style.setProperty("--needle-angle", needleAngle + "deg");
      }
    }
  }

  function move(event) {
    if (reducedMotion.matches || (event.pointerType !== "mouse" && event.pointerType !== "pen")) return;
    const target = event.target.closest && event.target.closest(targets);
    if (!target) {
      clear();
      return;
    }
    if (target !== active) {
      clear();
      active = target;
      needleAngle = active._needleAngle || 0;
      active.classList.add("has-pointer");
    }
    point = { x: event.clientX, y: event.clientY };
    if (!frame) frame = requestAnimationFrame(draw);
  }

  document.addEventListener("pointermove", move, { passive: true });
  document.addEventListener("pointerover", move, { passive: true });
  document.addEventListener("pointerout", (event) => {
    if (active && (!(event.relatedTarget instanceof Node) || !active.contains(event.relatedTarget))) clear();
  }, { passive: true });
  window.addEventListener("blur", clear);
  reducedMotion.addEventListener?.("change", () => { if (reducedMotion.matches) clear(); });
})();
