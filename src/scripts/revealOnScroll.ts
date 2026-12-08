export function observeReveals(root: ParentNode = document): void {
  const elements = Array.from(root.querySelectorAll<HTMLElement>(".reveal"));
  if (elements.length === 0) return;

  const observer = new IntersectionObserver((entries: IntersectionObserverEntry[]) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting || !(entry.target instanceof HTMLElement)) return;

      const siblings = Array.from(entry.target.parentElement?.children ?? [])
        .filter((element): element is HTMLElement => element instanceof HTMLElement && element.classList.contains("reveal"));
      const siblingIndex = siblings.indexOf(entry.target);
      if (siblingIndex > 0) {
        entry.target.style.setProperty("--reveal-delay", `${Math.min(siblingIndex, 5) * 90}ms`);
      }

      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

  elements.forEach((element) => observer.observe(element));
}
