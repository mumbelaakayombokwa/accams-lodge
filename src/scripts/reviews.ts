interface GuestUser {
  id: string;
  email: string;
  displayName: string;
}

interface GuestReview {
  id: string;
  rating: number;
  content: string;
  createdAt: string;
  user: { displayName: string };
}

interface ReviewListResponse {
  reviews: GuestReview[];
  hasReviewed: boolean;
}

interface SessionResponse {
  user: GuestUser | null;
}

interface ApiMessage {
  message?: string;
}

function requireElement<T extends HTMLElement>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Required reviews element is missing: ${selector}`);
  return element;
}

const reviewList = requireElement<HTMLDivElement>("#reviews-list");
const reviewsStatus = requireElement<HTMLParagraphElement>("#reviews-status");
const visitorPanel = requireElement<HTMLDivElement>("#review-visitor");
const memberPanel = requireElement<HTMLDivElement>("#review-member");
const memberName = requireElement<HTMLSpanElement>("#review-member-name");
const memberNote = requireElement<HTMLParagraphElement>("#review-member-note");
const authDialogTitle = requireElement<HTMLHeadingElement>("#auth-dialog-title");
const authDialogDescription = requireElement<HTMLParagraphElement>("#auth-dialog-description");
const authDialogPanel = requireElement<HTMLElement>("#signup-or-signin");
const authSwitchCopy = requireElement<HTMLSpanElement>("#auth-switch-copy");
const authModeSwitch = requireElement<HTMLButtonElement>("#auth-mode-switch");
const authMessage = requireElement<HTMLParagraphElement>("#auth-message");
const signupForm = requireElement<HTMLFormElement>("#signup-form");
const loginForm = requireElement<HTMLFormElement>("#login-form");
const reviewForm = requireElement<HTMLFormElement>("#review-form");
const reviewContent = requireElement<HTMLTextAreaElement>("#review-content");
const logoutButton = requireElement<HTMLButtonElement>("#logout-button");

let hasReviewed = false;
let authDialogContext: "default" | "review" = "default";

async function requestJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.body) headers.set("Content-Type", "application/json");

  const response = await fetch(path, { ...init, headers, credentials: "same-origin" });
  let payload: unknown = {};
  try {
    payload = await response.json();
  } catch {
    // The API can return an empty response for network and proxy errors.
  }

  if (!response.ok) {
    const message = typeof payload === "object" && payload !== null && "message" in payload
      ? String((payload as ApiMessage).message)
      : "The request could not be completed. Please try again.";
    throw new Error(message);
  }
  return payload as T;
}

function renderReviews(reviews: GuestReview[]): void {
  reviewList.replaceChildren();

  for (const review of reviews) {
    const card = document.createElement("article");
    card.className = "border border-stone-300 bg-[#FAF8F4] p-5 sm:p-6";

    const rating = document.createElement("p");
    rating.className = "text-bronze-dark text-sm tracking-[.12em]";
    rating.setAttribute("aria-label", `${review.rating} out of 5 stars`);
    rating.textContent = `${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)}`;

    const content = document.createElement("p");
    content.className = "mt-3 whitespace-pre-wrap text-sm leading-6 text-stone-700";
    content.textContent = review.content;

    const author = document.createElement("p");
    author.className = "mt-5 text-espresso text-[10px] font-bold uppercase tracking-[.14em]";
    author.textContent = review.user.displayName;

    const date = document.createElement("p");
    date.className = "mt-1 text-xs text-stone-500";
    const parsedDate = new Date(review.createdAt);
    date.textContent = Number.isNaN(parsedDate.getTime())
      ? "Guest review"
      : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(parsedDate);

    card.append(rating, content, author, date);
    reviewList.append(card);
  }

  reviewsStatus.textContent = reviews.length === 0
    ? "No guest reviews yet. Be the first to share your stay."
    : `${reviews.length} guest ${reviews.length === 1 ? "review" : "reviews"}`;
}

function setAuthMode(mode: "signup" | "login"): void {
  const showSignup = mode === "signup";
  signupForm.hidden = !showSignup;
  signupForm.classList.toggle("grid", showSignup);
  signupForm.classList.toggle("hidden", !showSignup);
  loginForm.hidden = showSignup;
  loginForm.classList.toggle("grid", !showSignup);
  loginForm.classList.toggle("hidden", showSignup);
  authMessage.textContent = "";
  const reviewSignup = showSignup && authDialogContext === "review";
  authDialogTitle.textContent = reviewSignup ? "Share your stay" : showSignup ? "Create account" : "Sign in";
  authDialogDescription.textContent = reviewSignup ? "Create an account to publish your review." : "";
  authDialogDescription.hidden = !reviewSignup;
  if (reviewSignup) authDialogPanel.setAttribute("aria-describedby", authDialogDescription.id);
  else authDialogPanel.removeAttribute("aria-describedby");
  authSwitchCopy.textContent = showSignup ? "Already have an account?" : "Need an account?";
  authModeSwitch.dataset.authMode = mode === "signup" ? "login" : "signup";
  authModeSwitch.textContent = showSignup ? "Sign in" : "Sign up";
}

function showAuthPanel(mode: "signup" | "login"): void {
  setAuthMode(mode);
  window.dispatchEvent(new Event("lodge:open-auth-dialog"));
}

function showCurrentUser(user: GuestUser | null): void {
  visitorPanel.hidden = user !== null;
  memberPanel.hidden = user === null;
  if (!user) return;

  memberName.textContent = user.displayName;
  memberNote.textContent = hasReviewed
    ? "Thanks for sharing your experience. We allow one review per account."
    : "You can leave one review for other guests to read.";
  reviewForm.hidden = hasReviewed;
}

async function loadReviewsAndSession(): Promise<void> {
  const [reviewResult, sessionResult] = await Promise.all([
    requestJson<ReviewListResponse>("/api/reviews"),
    requestJson<SessionResponse>("/api/auth/session"),
  ]);
  hasReviewed = reviewResult.hasReviewed;
  renderReviews(reviewResult.reviews);
  showCurrentUser(sessionResult.user);
}

document.querySelectorAll<HTMLButtonElement>("[data-auth-open]").forEach((button) => {
  button.addEventListener("click", () => {
    const mode = button.dataset.authOpen === "login" ? "login" : "signup";
    authDialogContext = button.dataset.authContext === "review" ? "review" : "default";
    showAuthPanel(mode);
  });
});

authModeSwitch.addEventListener("click", () => {
  setAuthMode(authModeSwitch.dataset.authMode === "login" ? "login" : "signup");
});

window.addEventListener("lodge:auth-dialog-closed", () => {
  authDialogContext = "default";
  setAuthMode("signup");
});

async function submitAuth(form: HTMLFormElement, endpoint: string): Promise<void> {
  const submitButton = form.querySelector<HTMLButtonElement>("button[type='submit'], button:not([type])");
  if (submitButton) submitButton.disabled = true;
  authModeSwitch.disabled = true;
  authMessage.textContent = "";

  try {
    const values = Object.fromEntries(new FormData(form).entries());
    await requestJson<{ user: GuestUser }>(endpoint, {
      method: "POST",
      body: JSON.stringify(values),
    });
    form.reset();
    await loadReviewsAndSession();
    window.dispatchEvent(new Event("lodge:auth-complete"));
  } catch (error) {
    authMessage.textContent = error instanceof Error ? error.message : "Unable to sign in.";
  } finally {
    if (submitButton) submitButton.disabled = false;
    authModeSwitch.disabled = false;
  }
}

signupForm.addEventListener("submit", (event) => {
  event.preventDefault();
  void submitAuth(signupForm, "/api/auth/signup");
});
loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  void submitAuth(loginForm, "/api/auth/login");
});

reviewForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submitButton = reviewForm.querySelector<HTMLButtonElement>("button");
  if (submitButton) submitButton.disabled = true;
  memberNote.textContent = "Submitting your review...";

  try {
    const rating = Number(new FormData(reviewForm).get("rating"));
    await requestJson("/api/reviews", {
      method: "POST",
      body: JSON.stringify({ rating, content: reviewContent.value }),
    });
    reviewForm.reset();
    await loadReviewsAndSession();
    memberNote.textContent = "Thank you. Your review is now visible to other guests.";
  } catch (error) {
    memberNote.textContent = error instanceof Error ? error.message : "Unable to submit your review.";
  } finally {
    if (submitButton) submitButton.disabled = false;
  }
});

logoutButton.addEventListener("click", async () => {
  logoutButton.disabled = true;
  try {
    await requestJson("/api/auth/logout", { method: "POST", body: "{}" });
    showCurrentUser(null);
  } catch (error) {
    memberNote.textContent = error instanceof Error ? error.message : "Unable to log out.";
  } finally {
    logoutButton.disabled = false;
  }
});

void loadReviewsAndSession().catch(() => {
  reviewsStatus.textContent = "Guest reviews are temporarily unavailable. Please try again later.";
  visitorPanel.hidden = false;
});
