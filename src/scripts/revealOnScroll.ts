const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const observedRevealElements = new WeakSet<HTMLElement>();
const observedImageReveals = new WeakSet<HTMLElement>();
const smallScreen = window.matchMedia("(max-width: 639px)");
type ScrollMotionPresetName = "subtle" | "standard" | "featured";

interface ScrollMotionPreset {
  desktopDistance: number;
  mobileDistance: number;
  scale: number;
}

interface ScrollImageMotion {
  image: HTMLElement;
  preset: ScrollMotionPreset;
}

const scrollMotionPresets: Record<ScrollMotionPresetName, ScrollMotionPreset> = {
  // Markup selects a restrained preset per image frame; mobile travel stays shorter.
  subtle: { desktopDistance: 18, mobileDistance: 12, scale: 0.02 },
  standard: { desktopDistance: 30, mobileDistance: 20, scale: 0.035 },
  featured: { desktopDistance: 50, mobileDistance: 28, scale: 0.05 },
};

const scrollImages = new Map<HTMLElement, ScrollImageMotion>();
const visibleScrollFrames = new Set<HTMLElement>();
const revealStaggerStep = Number.parseFloat(
  getComputedStyle(document.documentElement).getPropertyValue("--motion-stagger-step"),
) || 80;
const scrollFrameMargin = 120;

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

function createImageRevealObserver(options: IntersectionObserverInit): IntersectionObserver | null {
  if (typeof IntersectionObserver === "undefined") return null;

  return new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting || !(entry.target instanceof HTMLElement) || entry.target.getClientRects().length === 0) return;

      const image = entry.target;
      observer.unobserve(image);

      const revealImage = (): void => image.classList.add("is-image-visible");
      if (image instanceof HTMLImageElement && !image.complete) {
        image.addEventListener("load", revealImage, { once: true });
        image.addEventListener("error", revealImage, { once: true });
        return;
      }

      revealImage();
    });
  }, options);
}

const imageRevealObserver = createImageRevealObserver({ threshold: 0.15 });
const galleryImageRevealObservers = new WeakMap<HTMLElement, IntersectionObserver>();

const scrollFrameObserver = typeof IntersectionObserver === "undefined"
  ? null
  : new IntersectionObserver((entries) => {
      let visibilityChanged = false;

      entries.forEach((entry) => {
        if (!(entry.target instanceof HTMLElement)) return;

        const frame = entry.target;
        const motion = scrollImages.get(frame);
        if (!motion) return;

        if (entry.isIntersecting && frame.getClientRects().length > 0 && !prefersReducedMotion.matches) {
          visibleScrollFrames.add(frame);
          motion.image.classList.add("is-scroll-active");
          visibilityChanged = true;
        } else {
          visibleScrollFrames.delete(frame);
          motion.image.classList.remove("is-scroll-active");
          resetScrollImage(motion.image);
          visibilityChanged = true;
        }
      });

      if (visibilityChanged) updateScrollImageMotion();
    }, { rootMargin: `${scrollFrameMargin}px 0px` });

function resetScrollImage(image: HTMLElement): void {
  image.style.setProperty("--scroll-image-offset", "0px");
  image.style.setProperty("--scroll-image-scale", "1");
}

function getScrollMotionPreset(frame: HTMLElement): ScrollMotionPreset {
  const presetName = frame.dataset.scrollMotion as ScrollMotionPresetName | undefined;
  return presetName && Object.hasOwn(scrollMotionPresets, presetName)
    ? scrollMotionPresets[presetName]
    : scrollMotionPresets.standard;
}

export function observeReveals(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>("[data-image-reveal]").forEach((image) => {
    if (observedImageReveals.has(image)) return;
    observedImageReveals.add(image);

    const galleryTrack = image.closest<HTMLElement>("[data-gallery-track]");
    let observer = imageRevealObserver;

    if (galleryTrack) {
      observer = galleryImageRevealObservers.get(galleryTrack) ?? createImageRevealObserver({ root: galleryTrack, threshold: 0.6 });
      if (observer) galleryImageRevealObservers.set(galleryTrack, observer);
    }

    if (prefersReducedMotion.matches || !observer) {
      image.classList.add("is-image-visible");
      return;
    }

    observer.observe(image);
  });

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

    scrollImages.set(frame, { image, preset: getScrollMotionPreset(frame) });
    scrollFrameObserver?.observe(frame);
  });
}

export function updateScrollImageMotion(): void {
  if (prefersReducedMotion.matches || visibleScrollFrames.size === 0) return;

  const viewportHeight = window.innerHeight || document.documentElement.clientHeight;

  visibleScrollFrames.forEach((frame) => {
    const motion = scrollImages.get(frame);
    if (!motion) return;

    const frameRect = frame.getBoundingClientRect();
    const frameHeight = Math.max(1, frameRect.height);
    const frameCenter = frameRect.top + frameRect.height / 2;
    const travelRange = Math.max(1, (viewportHeight + frameRect.height) / 2);
    const progress = Math.max(-1, Math.min(1, (frameCenter - viewportHeight / 2) / travelRange));
    const requestedDistance = smallScreen.matches ? motion.preset.mobileDistance : motion.preset.desktopDistance;
    const distance = Math.min(requestedDistance, frameHeight * 0.05);
    const offset = -progress * distance;
    const centerProgress = 1 - Math.abs(progress);
    const coverageScale = 1 + (distance * 2) / frameHeight;
    const availableScale = Math.max(0, 1.12 - coverageScale);
    const scale = coverageScale + centerProgress * Math.min(motion.preset.scale, availableScale);

    motion.image.style.setProperty("--scroll-image-offset", `${offset.toFixed(2)}px`);
    motion.image.style.setProperty("--scroll-image-scale", scale.toFixed(4));
  });
}

let scrollMotionInitialized = false;

export function initializeScrollMotion(): void {
  if (scrollMotionInitialized) return;
  scrollMotionInitialized = true;

  observeReveals();

  let animationFrame: number | null = null;
  const scheduleMotionUpdate = (): void => {
    if (animationFrame !== null) return;

    animationFrame = window.requestAnimationFrame(() => {
      animationFrame = null;
      updateScrollImageMotion();
    });
  };

  window.addEventListener("scroll", scheduleMotionUpdate, { passive: true });
  window.addEventListener("resize", scheduleMotionUpdate, { passive: true });
  window.addEventListener("pageshow", scheduleMotionUpdate);
  scheduleMotionUpdate();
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
    const motion = scrollImages.get(frame);
    if (!motion) return;

    resetScrollImage(motion.image);
    motion.image.classList.remove("is-scroll-active");
  });
  visibleScrollFrames.clear();
});
