const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

document.querySelectorAll<HTMLDivElement>("[data-image-slideshow]").forEach((carousel) => {
  const slides = Array.from(carousel.querySelectorAll<HTMLImageElement>(".image-slideshow__image"));
  const dots = Array.from(carousel.querySelectorAll<HTMLButtonElement>("[data-slide-to]"));
  const interval = Number.parseInt(carousel.dataset.interval ?? "", 10) || 6500;

  if (slides.length < 2) return;

  let activeIndex = 0;
  let timerId: ReturnType<typeof window.setTimeout> | undefined;
  let paused = false;
  let inView = true;
  let exitDirection: "left" | "right" = "left";

  const select = (index: number): void => {
    const previousSlide = slides[activeIndex];
    const nextIndex = (index + slides.length) % slides.length;
    const nextSlide = slides[nextIndex];
    if (!previousSlide || !nextSlide || nextIndex === activeIndex) return;

    const previousDot = dots[activeIndex];
    const nextDot = dots[nextIndex];
    const enterDirection = exitDirection === "left" ? "right" : "left";
    const enterClass = `is-entering-from-${enterDirection}`;
    const exitClass = `is-leaving-to-${exitDirection}`;

    nextSlide.classList.remove("is-leaving-to-left", "is-leaving-to-right");
    nextSlide.classList.add(enterClass);
    void nextSlide.offsetWidth;

    previousSlide.classList.remove("is-active", "is-leaving-to-left", "is-leaving-to-right");
    previousSlide.classList.add(exitClass);
    previousSlide.setAttribute("aria-hidden", "true");
    previousDot?.classList.remove("is-active");
    previousDot?.setAttribute("aria-pressed", "false");

    nextSlide.classList.remove(enterClass);
    nextSlide.classList.add("is-active");
    nextSlide.removeAttribute("aria-hidden");
    nextDot?.classList.add("is-active");
    nextDot?.setAttribute("aria-pressed", "true");

    window.setTimeout(() => previousSlide.classList.remove(exitClass), 1100);
    activeIndex = nextIndex;
    exitDirection = exitDirection === "left" ? "right" : "left";
  };

  const schedule = (): void => {
    if (timerId !== undefined) window.clearTimeout(timerId);
    if (paused || !inView || document.hidden || reducedMotion.matches) return;

    timerId = window.setTimeout(() => {
      select(activeIndex + 1);
      schedule();
    }, interval);
  };

  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      select(index);
      schedule();
    });
  });

  carousel.addEventListener("mouseenter", () => { paused = true; schedule(); });
  carousel.addEventListener("mouseleave", () => { paused = false; schedule(); });
  carousel.addEventListener("focusin", () => { paused = true; schedule(); });
  carousel.addEventListener("focusout", (event: FocusEvent) => {
    const nextTarget = event.relatedTarget;
    if (!(nextTarget instanceof Node) || !carousel.contains(nextTarget)) {
      paused = false;
      schedule();
    }
  });
  document.addEventListener("visibilitychange", schedule);
  reducedMotion.addEventListener("change", schedule);
  new IntersectionObserver(([entry]) => {
    inView = entry?.isIntersecting ?? false;
    schedule();
  }).observe(carousel);

  schedule();
});
