const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const observedRevealElements = new WeakSet<HTMLElement>();
const scrollImages = new Map<HTMLElement, HTMLElement>();
const visibleScrollFrames = new Set<HTMLElement>();
const revealStaggerStep = Number.parseFloat(
  getComputedStyle(document.documentElement).getPropertyValue("--motion-stagger-step"),
) || 80;
const scrollFrameMargin = 120;
const maxScrollImageOffset = Number.parseFloat(
  getComputedStyle(document.documentElement).getPropertyValue("--motion-parallax-distance"),
) || 6;

const revealObserver = typeof IntersectionObserver === "undefined"
  ? null
  : new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting || !(entry.target instanceof HTMLElement) || entry.target.getClientRects().length === 0) return;

        const element = entry.target;
        const siblings = Array.from(element.parentElement?.children ?? [])
          .filter((sibling): sibling is HTMLElement => sibling instanceof HTMLElement && sibling.classList.contains("reveal"));
        const siblingIndex = siblings.indexOf(element);
        if (siblingIndex > 0) {
          element.style.setProperty("--reveal-delay", `${Math.min(siblingIndex, 4) * revealStaggerStep}ms`);
        }

        element.classList.add("is-visible");
        revealObserver?.unobserve(element);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

const scrollFrameObserver = typeof IntersectionObserver === "undefined"
  ? null
  : new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!(entry.target instanceof HTMLElement)) return;

        const frame = entry.target;
        const image = scrollImages.get(frame);
        if (!image) return;

        if (entry.isIntersecting && frame.getClientRects().length > 0 && !prefersReducedMotion.matches) {
          visibleScrollFrames.add(frame);
          image.classList.add("is-scroll-active");
        } else {
          visibleScrollFrames.delete(frame);
          image.classList.remove("is-scroll-active");
          image.style.setProperty("--scroll-image-offset", "0px");
        }
      });
    }, { rootMargin: `${scrollFrameMargin}px 0px` });

export function observeReveals(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>(".reveal").forEach((element) => {
    if (observedRevealElements.has(element)) return;
    observedRevealElements.add(element);

    if (prefersReducedMotion.matches || !revealObserver) {
      element.classList.add("is-visible");
      return;
    }

    revealObserver.observe(element);
  });

  root.querySelectorAll<HTMLElement>("[data-scroll-frame]").forEach((frame) => {
    const image = frame.querySelector<HTMLElement>("[data-scroll-image]");
    if (!image || scrollImages.has(frame)) return;

    scrollImages.set(frame, image);
    scrollFrameObserver?.observe(frame);
  });
}

export function updateScrollImageMotion(): void {
  if (prefersReducedMotion.matches || visibleScrollFrames.size === 0) return;

  const viewportHeight = window.innerHeight || document.documentElement.clientHeight;

  visibleScrollFrames.forEach((frame) => {
    const image = scrollImages.get(frame);
    if (!image) return;

    const frameRect = frame.getBoundingClientRect();
    const frameCenter = frameRect.top + frameRect.height / 2;
    const travelRange = Math.max(1, (viewportHeight + frameRect.height) / 2);
    const progress = Math.max(-1, Math.min(1, (frameCenter - viewportHeight / 2) / travelRange));
    const offset = -progress * maxScrollImageOffset;
    image.style.setProperty("--scroll-image-offset", `${offset.toFixed(2)}px`);
  });
}

prefersReducedMotion.addEventListener("change", (event) => {
  if (!event.matches) {
    scrollImages.forEach((_, frame) => {
      scrollFrameObserver?.unobserve(frame);
      scrollFrameObserver?.observe(frame);
    });
    return;
  }

  visibleScrollFrames.forEach((frame) => {
    const image = scrollImages.get(frame);
    image?.style.setProperty("--scroll-image-offset", "0px");
    image?.classList.remove("is-scroll-active");
  });
  visibleScrollFrames.clear();
});
