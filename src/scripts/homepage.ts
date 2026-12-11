import { BRANCHES, BRANCH_ORDER } from "../data/branches";
import { DAY_PASSES } from "../data/dayPasses";
import type { BranchKey, DayPassKey } from "../types/lodging";
import { getRequiredElement } from "../lib/dom";
import { observeReveals, updateScrollImageMotion } from "./revealOnScroll";

const branchSelect = getRequiredElement<HTMLSelectElement>("booking-branch");
const roomSelect = getRequiredElement<HTMLSelectElement>("booking-room");
const siteDialog = getRequiredElement<HTMLDivElement>("site-dialog");
const bookingDialogPanel = getRequiredElement<HTMLDivElement>("booking-dialog-panel");
const accountDialogPanel = getRequiredElement<HTMLDivElement>("signup-or-signin");
const branchPickerTrack = getRequiredElement<HTMLDivElement>("branch-picker-track");
const branchChoices = Array.from(branchPickerTrack.querySelectorAll<HTMLButtonElement>(".branch-choice"));
const branchRoomCards = Array.from(document.querySelectorAll<HTMLElement>(".stay-card[data-branch]"));
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let activeBranch: BranchKey = BRANCH_ORDER[0];
let passCount = 1;
const branchEntryAnimations = new WeakMap<HTMLElement, Animation>();

function scrollToElement(target: HTMLElement, block: ScrollLogicalPosition = "start"): void {
  target.scrollIntoView({
    behavior: prefersReducedMotion.matches ? "auto" : "smooth",
    block,
  });
}

function animateBranchEntry(element: HTMLElement, delay = 0): void {
  branchEntryAnimations.get(element)?.cancel();

  const animation = element.animate(
    [
      { opacity: 0, transform: "translate3d(0, 10px, 0)" },
      { opacity: 1, transform: "translate3d(0, 0, 0)" },
    ],
    { duration: 320, delay, easing: "cubic-bezier(.22,.61,.36,1)", fill: "both" },
  );

  branchEntryAnimations.set(element, animation);
  animation.onfinish = () => {
    if (branchEntryAnimations.get(element) === animation) {
      animation.cancel();
      branchEntryAnimations.delete(element);
    }
  };
}

function isBranchKey(value: string | undefined): value is BranchKey {
  return value !== undefined && Object.hasOwn(BRANCHES, value);
}

function isDayPassKey(value: string): value is DayPassKey {
  return Object.hasOwn(DAY_PASSES, value);
}

function chooseBranch(key: BranchKey, animateRoomChange = false): void {
  const branch = BRANCHES[key];
  const branchChanged = activeBranch !== key;
  activeBranch = key;
  let visibleCardIndex = 0;

  document.querySelectorAll<HTMLElement>("[data-branch-content]").forEach((content) => {
    const isSelected = content.dataset.branch === key;
    content.hidden = !isSelected;

    if (
      isSelected &&
      content.dataset.branchContent !== "rooms" &&
      animateRoomChange &&
      branchChanged &&
      !prefersReducedMotion.matches
    ) {
      if (content.classList.contains("section-heading")) content.classList.add("is-visible");
      animateBranchEntry(content);
    }
  });

  branchRoomCards.forEach((card) => {
    const isVisible = card.dataset.branch === key;
    branchEntryAnimations.get(card)?.cancel();
    branchEntryAnimations.delete(card);
    card.hidden = !isVisible;

    if (isVisible) {
      card.classList.add("is-visible");
      if (animateRoomChange && branchChanged && !prefersReducedMotion.matches) {
        animateBranchEntry(card, Math.min(visibleCardIndex, 3) * 55);
      }
      visibleCardIndex += 1;
    }
  });

  branchChoices.forEach((button, index) => {
    const isSelected = button.dataset.branch === key;
    button.classList.toggle("is-active", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
    if (isSelected) {
      branchPickerTrack.style.setProperty("--branch-offset", `${index * 100}%`);
    }
  });

  branchSelect.value = key;
  roomSelect.querySelectorAll<HTMLOptionElement>("option").forEach((option) => {
    option.hidden = option.dataset.branch !== key;
  });
  roomSelect.value = branch.sections.rooms.rooms[0]?.id ?? "";
  getRequiredElement<HTMLElement>("booking-branch-copy").textContent = `${branch.name} · ${branch.address}`;

  document.querySelectorAll<HTMLElement>("[data-location]").forEach((card) => {
    card.classList.toggle("location-active", card.dataset.location === key);
  });
}

function openBooking(): void {
  navigateToOverlay("booking", window.location.hash === "#menu");
}

function closeDialog(): void {
  closeCurrentOverlay();
}

function sendWhatsApp(phone: string, message?: string): void {
  const query = message ? `?text=${encodeURIComponent(message)}` : "";
  window.open(`https://wa.me/${phone}${query}`, "_blank", "noopener,noreferrer");
}

document.querySelectorAll<HTMLButtonElement>(".branch-choice").forEach((button) => {
  button.addEventListener("click", () => {
    const branchKey = button.dataset.branch;
    if (!isBranchKey(branchKey)) return;

    chooseBranch(branchKey, true);
  });
});

document.querySelectorAll<HTMLButtonElement>("[data-select-branch]").forEach((button) => {
  button.addEventListener("click", () => {
    const branchKey = button.dataset.selectBranch;
    if (!isBranchKey(branchKey)) return;

    chooseBranch(branchKey, true);
    const rooms = document.querySelector<HTMLElement>("#rooms");
    if (rooms) scrollToElement(rooms);
  });
});

branchSelect.addEventListener("change", () => {
  if (isBranchKey(branchSelect.value)) chooseBranch(branchSelect.value);
});

document.querySelectorAll<HTMLElement>("[data-book-room]").forEach((button) => {
  button.addEventListener("click", (event: MouseEvent) => {
    event.preventDefault();
    const roomId = button.dataset.bookRoom;
    if (!roomId) return;

    const owner = Object.values(BRANCHES).find((branch) => branch.sections.rooms.rooms.some((room) => room.id === roomId));
    if (!owner) return;

    chooseBranch(owner.key);
    roomSelect.value = roomId;
    openBooking();
  });
});

getRequiredElement<HTMLButtonElement>("header-book").addEventListener("click", openBooking);
document.querySelectorAll<HTMLButtonElement>("[data-dialog-close]").forEach((button) => {
  button.addEventListener("click", closeDialog);
});
siteDialog.addEventListener("click", (event: MouseEvent) => {
  if (event.target === siteDialog) closeDialog();
});

getRequiredElement<HTMLFormElement>("booking-form").addEventListener("submit", (event: SubmitEvent) => {
  event.preventDefault();
  const branchKey = branchSelect.value;
  if (!isBranchKey(branchKey)) return;

  const branch = BRANCHES[branchKey];
  const room = branch.sections.rooms.rooms.find((item) => item.id === roomSelect.value);
  const checkIn = getRequiredElement<HTMLInputElement>("booking-date").value;
  const message = [
    `Hello Acamm's Lodge (${branch.name}),`,
    `I would like to enquire about ${room?.name ?? "a stay"}.`,
    `Check-in: ${checkIn}`,
    "Guests: 2",
  ].join("\n");

  sendWhatsApp(branch.phone, message);
  closeDialog();
});

document.querySelectorAll<HTMLButtonElement>("[data-event-type]").forEach((button) => {
  button.addEventListener("click", () => {
    const eventType = button.dataset.eventType;
    if (eventType) getRequiredElement<HTMLSelectElement>("event-type").value = eventType;
    const eventForm = document.querySelector<HTMLFormElement>("#event-form");
    if (eventForm) scrollToElement(eventForm, "center");
    getRequiredElement<HTMLInputElement>("event-name").focus({ preventScroll: true });
  });
});

getRequiredElement<HTMLFormElement>("event-form").addEventListener("submit", (event: SubmitEvent) => {
  event.preventDefault();
  const branchKey = getRequiredElement<HTMLSelectElement>("footer-branch").value;
  if (!isBranchKey(branchKey)) return;

  const branch = BRANCHES[branchKey];
  const guests = getRequiredElement<HTMLInputElement>("event-guests").value || "Not specified";
  const date = getRequiredElement<HTMLInputElement>("event-date").value || "Flexible";
  const message = [
    `Hello Acamm's Lodge (${branch.name}),`,
    `Event enquiry: ${getRequiredElement<HTMLSelectElement>("event-type").value}`,
    `Name: ${getRequiredElement<HTMLInputElement>("event-name").value}`,
    `Guests: ${guests}`,
    `Date: ${date}`,
  ].join("\n");

  sendWhatsApp(branch.phone, message);
});

getRequiredElement<HTMLButtonElement>("contact-branch").addEventListener("click", () => {
  const branchKey = getRequiredElement<HTMLSelectElement>("footer-branch").value;
  if (isBranchKey(branchKey)) sendWhatsApp(BRANCHES[branchKey].phone);
});

getRequiredElement<HTMLButtonElement>("pass-minus").addEventListener("click", () => {
  passCount = Math.max(1, passCount - 1);
  getRequiredElement<HTMLElement>("pass-count").textContent = String(passCount);
});
getRequiredElement<HTMLButtonElement>("pass-plus").addEventListener("click", () => {
  passCount = Math.min(20, passCount + 1);
  getRequiredElement<HTMLElement>("pass-count").textContent = String(passCount);
});
getRequiredElement<HTMLButtonElement>("pass-book").addEventListener("click", () => {
  const branch = BRANCHES[activeBranch];
  const selectedPass = getRequiredElement<HTMLSelectElement>("day-pass-kind");
  if (!isDayPassKey(selectedPass.value)) return;

  const pass = DAY_PASSES[selectedPass.value];
  const label = selectedPass.selectedOptions[0]?.text ?? pass.label;
  const message = `Hello Acamm's Lodge (${branch.name}), I would like to enquire about ${passCount} ${label} (K${(pass.price * passCount).toLocaleString()}).`;
  sendWhatsApp(branch.phone, message);
});

const menuButton = getRequiredElement<HTMLButtonElement>("menu-toggle");
const menu = getRequiredElement<HTMLElement>("menu");
const menuLabel = getRequiredElement<HTMLSpanElement>("menu-label");
const overlayHistoryKey = "acammsOverlay";
type OverlayName = "menu" | "booking" | "signup-or-signin";
type DialogPanelName = "booking" | "account" | null;

function getCurrentOverlay(): OverlayName | null {
  if (window.location.hash === "#menu") return "menu";
  if (window.location.hash === "#booking") return "booking";
  if (window.location.hash === "#signup-or-signin") return "signup-or-signin";
  return null;
}

function getHistoryState(): Record<string, unknown> {
  const state: unknown = window.history.state;
  return state !== null && typeof state === "object" && !Array.isArray(state)
    ? { ...(state as Record<string, unknown>) }
    : {};
}

function setMenu(open: boolean): void {
  menuButton.setAttribute("aria-expanded", String(open));
  menuLabel.textContent = open
    ? menuLabel.dataset.openLabel ?? "Close"
    : menuLabel.dataset.defaultLabel ?? "Menu";
  menu.inert = !open;
  menu.classList.toggle("is-open", open);
  document.body.classList.toggle("menu-open", open);
}

function setDialog(panel: DialogPanelName): void {
  const open = panel !== null;
  const wasOpen = siteDialog.classList.contains("is-open");
  const accountWasOpen = !accountDialogPanel.hidden;
  siteDialog.classList.toggle("is-open", open);
  siteDialog.setAttribute("aria-hidden", String(!open));
  siteDialog.inert = !open;
  bookingDialogPanel.hidden = panel !== "booking";
  accountDialogPanel.hidden = panel !== "account";
  document.body.classList.toggle("modal-open", open);

  if (accountWasOpen && panel !== "account") {
    window.dispatchEvent(new Event("lodge:auth-dialog-closed"));
  }

  if (panel === "account" && !wasOpen) {
    window.requestAnimationFrame(() => {
      accountDialogPanel.querySelector<HTMLButtonElement>("[data-dialog-close]")?.focus({ preventScroll: true });
    });
  }
}

function syncOverlayFromLocation(): void {
  const overlay = getCurrentOverlay();
  setMenu(overlay === "menu");
  setDialog(overlay === "booking" ? "booking" : overlay === "signup-or-signin" ? "account" : null);
}

function navigateToOverlay(overlay: OverlayName, replaceCurrentOverlay = false): void {
  if (getCurrentOverlay() === overlay) return;

  const state = getHistoryState();
  state[overlayHistoryKey] = overlay;
  const url = `${window.location.pathname}${window.location.search}#${overlay}`;

  if (replaceCurrentOverlay && getCurrentOverlay() !== null) {
    window.history.replaceState(state, "", url);
  } else {
    window.history.pushState(state, "", url);
  }

  syncOverlayFromLocation();
}

function closeCurrentOverlay(): void {
  const overlay = getCurrentOverlay();
  if (!overlay) {
    syncOverlayFromLocation();
    return;
  }

  const state = getHistoryState();
  if (state[overlayHistoryKey] === overlay) {
    window.history.back();
    return;
  }

  delete state[overlayHistoryKey];
  window.history.replaceState(state, "", `${window.location.pathname}${window.location.search}`);
  syncOverlayFromLocation();
}

function navigateFromMenu(link: HTMLAnchorElement, event: MouseEvent): void {
  const target = document.querySelector<HTMLElement>(link.hash);
  if (!target) return;

  event.preventDefault();
  const state = getHistoryState();
  delete state[overlayHistoryKey];
  window.history.replaceState(
    state,
    "",
    `${window.location.pathname}${window.location.search}${link.hash}`,
  );
  syncOverlayFromLocation();
  scrollToElement(target);
}

menuButton.addEventListener("click", () => {
  if (getCurrentOverlay() === "menu") closeCurrentOverlay();
  else navigateToOverlay("menu");
});
menu.querySelectorAll<HTMLAnchorElement>("a").forEach((link) => {
  link.addEventListener("click", (event: MouseEvent) => navigateFromMenu(link, event));
});
getRequiredElement<HTMLButtonElement>("menu-book").addEventListener("click", () => {
  openBooking();
});
document.addEventListener("keydown", (event: KeyboardEvent) => {
  if (event.key === "Escape" && getCurrentOverlay()) closeCurrentOverlay();
});
window.addEventListener("popstate", syncOverlayFromLocation);
window.addEventListener("hashchange", syncOverlayFromLocation);
syncOverlayFromLocation();

window.addEventListener("lodge:open-auth-dialog", () => {
  navigateToOverlay("signup-or-signin");
});
window.addEventListener("lodge:auth-complete", () => {
  if (getCurrentOverlay() === "signup-or-signin") closeCurrentOverlay();
});

document.querySelectorAll<HTMLAnchorElement>(".chapter-link,.nav-link").forEach((link) => {
  link.addEventListener("click", (event: MouseEvent) => {
    const target = document.querySelector<HTMLElement>(link.hash);
    if (!target) return;

    event.preventDefault();
    const state = getHistoryState();
    delete state[overlayHistoryKey];
    history.replaceState(state, "", link.hash);
    syncOverlayFromLocation();
    scrollToElement(target);
  });
});

observeReveals();

const siteHeader = getRequiredElement<HTMLElement>("site-header");
const chapterNavSentinel = getRequiredElement<HTMLElement>("chapter-nav-sentinel");
const chapterNav = document.querySelector<HTMLElement>(".chapter-nav");
const scrollLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>(".chapter-link[href^='#'],.nav-link[href^='#']"));
const navigableSectionIds = new Set(scrollLinks.map((link) => link.hash.slice(1)));
const navigableSections = Array.from(document.querySelectorAll<HTMLElement>("main > section[id],.editorial-section[id]"))
  .filter((section) => navigableSectionIds.has(section.id));
const headerFillDistance = Math.max(
  1,
  Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-fill-distance")) || 180,
);
let activeSectionId: string | undefined;
let scrollStateFrame: number | null = null;
let headerFillProgress = Number.NaN;

function syncHeaderFill(): DOMRect {
  const headerRect = siteHeader.getBoundingClientRect();
  const sentinelTop = chapterNavSentinel.getBoundingClientRect().top;
  const stickyBarReachedHeader = sentinelTop <= headerRect.bottom;
  const linearProgress = Math.min(1, Math.max(0, (headerRect.bottom + headerFillDistance - sentinelTop) / headerFillDistance));
  const nextHeaderFillProgress = prefersReducedMotion.matches
    ? Number(stickyBarReachedHeader)
    : linearProgress * linearProgress * (3 - 2 * linearProgress);

  if (!Number.isFinite(headerFillProgress) || Math.abs(nextHeaderFillProgress - headerFillProgress) >= 0.001) {
    siteHeader.style.setProperty("--header-fill-progress", nextHeaderFillProgress.toFixed(3));
    headerFillProgress = nextHeaderFillProgress;
  }
  siteHeader.classList.toggle("is-scrolled", stickyBarReachedHeader);
  return headerRect;
}

function syncScrollState(): void {
  scrollStateFrame = null;
  updateScrollImageMotion();
  const headerRect = syncHeaderFill();

  const focusLine = headerRect.bottom + (chapterNav?.getBoundingClientRect().height ?? 0);
  let nextSectionId: string | undefined;
  for (const section of navigableSections) {
    if (section.getBoundingClientRect().top > focusLine) break;
    nextSectionId = section.id;
  }

  if (nextSectionId === activeSectionId) return;
  activeSectionId = nextSectionId;
  scrollLinks.forEach((link) => link.classList.toggle("is-current", link.hash.slice(1) === activeSectionId));
}

function scheduleScrollStateSync(): void {
  if (scrollStateFrame !== null) return;
  scrollStateFrame = window.requestAnimationFrame(syncScrollState);
}

function handlePageScroll(): void {
  // Keep the header fill in the same frame as the moving hero/page boundary.
  syncHeaderFill();
  scheduleScrollStateSync();
}

syncScrollState();
window.addEventListener("scroll", handlePageScroll, { passive: true });
window.addEventListener("resize", scheduleScrollStateSync, { passive: true });
window.addEventListener("pageshow", scheduleScrollStateSync);
window.addEventListener("load", scheduleScrollStateSync, { once: true });
prefersReducedMotion.addEventListener("change", scheduleScrollStateSync);

if ("ResizeObserver" in window) {
  const scrollLayoutObserver = new ResizeObserver(scheduleScrollStateSync);
  scrollLayoutObserver.observe(siteHeader);
  if (chapterNav) scrollLayoutObserver.observe(chapterNav);
  const hero = document.querySelector<HTMLElement>("#home");
  if (hero) scrollLayoutObserver.observe(hero);
}

const today = new Date();
const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
getRequiredElement<HTMLInputElement>("booking-date").min = localToday;
getRequiredElement<HTMLInputElement>("booking-date").value = localToday;
getRequiredElement<HTMLInputElement>("event-date").min = localToday;
chooseBranch(BRANCH_ORDER[0]);

