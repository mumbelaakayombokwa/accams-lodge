document.querySelectorAll<HTMLElement>("[data-image-slideshow]").forEach((gallery) => {
  const track = gallery.querySelector<HTMLElement>("[data-gallery-track]");
  const cards = Array.from(gallery.querySelectorAll<HTMLElement>("[data-gallery-card]"));
  const openButtons = Array.from(gallery.querySelectorAll<HTMLButtonElement>("[data-gallery-open]"));
  const previousButton = gallery.querySelector<HTMLButtonElement>("[data-gallery-prev]");
  const nextButton = gallery.querySelector<HTMLButtonElement>("[data-gallery-next]");
  const counter = gallery.querySelector<HTMLElement>("[data-gallery-counter]");
  const progress = gallery.querySelector<HTMLElement>("[data-gallery-progress]");
  const lightbox = gallery.querySelector<HTMLDialogElement>("[data-gallery-lightbox]");
  const lightboxImage = gallery.querySelector<HTMLImageElement>("[data-gallery-lightbox-image]");
  const lightboxTitle = gallery.querySelector<HTMLElement>("[data-gallery-lightbox-title]");
  const lightboxDescription = gallery.querySelector<HTMLElement>("[data-gallery-lightbox-description]");
  const lightboxCount = gallery.querySelector<HTMLElement>("[data-gallery-lightbox-count]");
  const lightboxClose = gallery.querySelector<HTMLButtonElement>("[data-gallery-close]");
  const lightboxPrevious = gallery.querySelector<HTMLButtonElement>("[data-gallery-lightbox-prev]");
  const lightboxNext = gallery.querySelector<HTMLButtonElement>("[data-gallery-lightbox-next]");

  if (!track || cards.length === 0 || !lightbox || !lightboxImage) return;

  const total = cards.length;
  let activeIndex = 0;
  let activeIndexUpdateFrame: number | null = null;
  let lightboxTrigger: HTMLButtonElement | null = null;

  const normalizeIndex = (index: number): number => {
    const integer = Number.isFinite(index) ? Math.trunc(index) : 0;
    return ((integer % total) + total) % total;
  };
  const getSlide = (index: number): HTMLElement => cards[normalizeIndex(index)]!;
  const warmImage = (index: number): void => {
    const image = getSlide(index).querySelector<HTMLImageElement>("img");
    if (image?.loading === "lazy") image.loading = "eager";
  };

  const updateCounter = (): void => {
    if (counter) counter.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
    if (progress) progress.style.width = `${((activeIndex + 1) / total) * 100}%`;
  };

  const updateLightbox = (index: number): void => {
    const nextIndex = normalizeIndex(index);
    const slide = getSlide(nextIndex);
    const image = slide.querySelector<HTMLImageElement>("img");
    if (!image) return;

    activeIndex = nextIndex;
    lightboxImage.src = image.dataset.fullSrc || image.currentSrc || image.src;
    lightboxImage.alt = image.alt;
    if (lightboxTitle) lightboxTitle.textContent = slide.querySelector<HTMLElement>(".gallery-card__caption > span:nth-child(2)")?.textContent?.trim() ?? image.alt;
    if (lightboxDescription) lightboxDescription.textContent = image.dataset.description ?? "";
    if (lightboxCount) lightboxCount.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
    updateCounter();
  };

  const updateActiveIndex = (): void => {
    activeIndexUpdateFrame = null;
    const trackLeft = track.getBoundingClientRect().left;
    let closestIndex = 0;
    let closestDistance = Number.POSITIVE_INFINITY;

    cards.forEach((card, index) => {
      const distance = Math.abs(card.getBoundingClientRect().left - trackLeft);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });

    activeIndex = closestIndex;
    warmImage(activeIndex + 1);
    updateCounter();
  };

  const scheduleActiveIndexUpdate = (): void => {
    if (activeIndexUpdateFrame !== null) return;
    activeIndexUpdateFrame = window.requestAnimationFrame(updateActiveIndex);
  };

  const alignTrackTo = (index: number, behavior: ScrollBehavior): void => {
    const target = getSlide(index);
    const horizontalOffset = target.getBoundingClientRect().left - track.getBoundingClientRect().left;
    track.scrollTo({ left: track.scrollLeft + horizontalOffset, behavior });
  };

  const goTo = (index: number): void => {
    const nextIndex = normalizeIndex(index);
    warmImage(nextIndex);
    warmImage(nextIndex + 1);
    alignTrackTo(nextIndex, "auto");
    activeIndex = nextIndex;
    updateCounter();
    if (lightbox.open) updateLightbox(activeIndex);
  };

  const navigateLightbox = (index: number): void => {
    updateLightbox(index);
    alignTrackTo(activeIndex, "auto");
  };

  previousButton?.addEventListener("click", () => goTo(activeIndex - 1));
  nextButton?.addEventListener("click", () => goTo(activeIndex + 1));
  track.addEventListener("scroll", scheduleActiveIndexUpdate, { passive: true });
  window.addEventListener("resize", scheduleActiveIndexUpdate, { passive: true });

  openButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number.parseInt(button.dataset.galleryOpen ?? "0", 10);
      lightboxTrigger = button;
      updateLightbox(index);
      if (!lightbox.open) {
        lightbox.showModal();
        document.body.classList.add("gallery-open");
      }
    });
  });

  const closeLightbox = (): void => {
    if (lightbox.open) lightbox.close();
  };

  lightboxClose?.addEventListener("click", closeLightbox);
  lightboxPrevious?.addEventListener("click", () => navigateLightbox(activeIndex - 1));
  lightboxNext?.addEventListener("click", () => navigateLightbox(activeIndex + 1));
  lightbox.addEventListener("close", () => {
    document.body.classList.remove("gallery-open");
    lightboxTrigger?.focus({ preventScroll: true });
  });
  lightbox.addEventListener("click", (event: MouseEvent) => {
    if (event.target === lightbox) closeLightbox();
  });
  lightbox.addEventListener("keydown", (event: KeyboardEvent) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      navigateLightbox(activeIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      navigateLightbox(activeIndex + 1);
    }
  });

  warmImage(activeIndex + 1);
  scheduleActiveIndexUpdate();
});
