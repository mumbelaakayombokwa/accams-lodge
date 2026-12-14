import { BRANCHES, BRANCH_ORDER } from "../data/branches";
import { SITE_CONTENT } from "../data/site";
import type { BranchKey } from "../types/lodging";
import { getRequiredElement } from "../lib/dom";

const branchSelect = getRequiredElement<HTMLSelectElement>("booking-branch");
const eventBranchSelect = getRequiredElement<HTMLSelectElement>("event-branch");
const siteDialog = getRequiredElement<HTMLDivElement>("site-dialog");
const bookingDialogPanel = getRequiredElement<HTMLDivElement>("booking-dialog-panel");
const accountDialogPanel = getRequiredElement<HTMLDivElement>("signup-or-signin");

function scrollToElement(target: HTMLElement, block: ScrollLogicalPosition = "start"): void {
  target.scrollIntoView({
    behavior: "auto",
    block,
  });
}

function scrollToElementAfterOverlayClose(target: HTMLElement): void {
  // Allow the overlay and body scroll lock to settle before scrolling on mobile browsers.
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      if (target.isConnected) scrollToElement(target);
    });
  });
}

function isBranchKey(value: string | undefined): value is BranchKey {
  return value !== undefined && Object.hasOwn(BRANCHES, value);
}

function selectBookingBranch(key: BranchKey): void {
  const branch = BRANCHES[key];
  branchSelect.value = key;
  getRequiredElement<HTMLElement>("booking-branch-copy").textContent = `${branch.name} · ${branch.address ?? branch.locationNote}`;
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

branchSelect.addEventListener("change", () => {
  if (isBranchKey(branchSelect.value)) selectBookingBranch(branchSelect.value);
});

document.querySelectorAll<HTMLButtonElement>("[data-book-branch]").forEach((button) => {
  button.addEventListener("click", (event: MouseEvent) => {
    event.preventDefault();
    const branchKey = button.dataset.bookBranch;
    if (!isBranchKey(branchKey)) return;

    selectBookingBranch(branchKey);
    openBooking();
  });
});

document.querySelectorAll<HTMLButtonElement>("[data-open-booking]").forEach((button) => {
  button.addEventListener("click", openBooking);
});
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
  const checkIn = getRequiredElement<HTMLInputElement>("booking-date").value;
  const message = [
    `Hello ${SITE_CONTENT.brand.fullName} (${branch.name}),`,
    "I would like to enquire about accommodation availability and current rates.",
    `Check-in: ${checkIn}`,
  ].join("\n");

  sendWhatsApp(SITE_CONTENT.contact.whatsappNumber, message);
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
  const branchKey = eventBranchSelect.value;
  if (!isBranchKey(branchKey)) return;

  const branch = BRANCHES[branchKey];
  const guests = getRequiredElement<HTMLInputElement>("event-guests").value || "Not specified";
  const date = getRequiredElement<HTMLInputElement>("event-date").value || "Flexible";
  const message = [
    `Hello ${SITE_CONTENT.brand.fullName} (${branch.name}),`,
    `Event enquiry: ${getRequiredElement<HTMLSelectElement>("event-type").value}`,
    `Name: ${getRequiredElement<HTMLInputElement>("event-name").value}`,
    `Guests: ${guests}`,
    `Date: ${date}`,
  ].join("\n");

  sendWhatsApp(SITE_CONTENT.contact.whatsappNumber, message);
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
  if (link.hash === "#signup-or-signin") {
    event.preventDefault();
    navigateToOverlay("signup-or-signin", true);
    return;
  }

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
  scrollToElementAfterOverlayClose(target);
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

const today = new Date();
const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
getRequiredElement<HTMLInputElement>("booking-date").min = localToday;
getRequiredElement<HTMLInputElement>("booking-date").value = localToday;
getRequiredElement<HTMLInputElement>("event-date").min = localToday;
selectBookingBranch(BRANCH_ORDER[0]);

