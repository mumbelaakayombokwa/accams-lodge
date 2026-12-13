export {};

interface ReviewPageSession {
  user: { id: string; email: string; displayName: string } | null;
}

interface ReviewPageList {
  hasReviewed: boolean;
}

const status = document.querySelector<HTMLParagraphElement>("#review-page-status");
const signin = document.querySelector<HTMLDivElement>("#review-page-signin");
const form = document.querySelector<HTMLFormElement>("#review-page-form");

async function jsonRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    credentials: "same-origin",
    headers: { Accept: "application/json", ...(init?.headers ?? {}) },
  });
  const payload: unknown = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = typeof payload === "object" && payload !== null && "message" in payload
      ? String((payload as { message: unknown }).message)
      : "Unable to complete your request.";
    throw new Error(message);
  }
  return payload as T;
}

async function prepareForm(): Promise<void> {
  if (!status || !signin || !form) return;
  const [session, reviewList] = await Promise.all([
    jsonRequest<ReviewPageSession>("/api/auth/session"),
    jsonRequest<ReviewPageList>("/api/reviews"),
  ]);

  if (!session.user) {
    status.textContent = "Sign in to share a review.";
    signin.classList.remove("hidden");
  } else if (reviewList.hasReviewed) {
    status.textContent = "You have already shared a review. Thank you.";
  } else {
    status.textContent = "Signed in as " + session.user.displayName + ".";
    form.classList.remove("hidden");
    form.classList.add("grid");
  }
}

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!status || !form) return;
  const submitButton = form.querySelector<HTMLButtonElement>("button[type='submit'], button:not([type])");
  if (submitButton) submitButton.disabled = true;
  status.textContent = "Submitting your review...";

  try {
    const values = Object.fromEntries(new FormData(form).entries());
    await jsonRequest("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating: Number(values.rating), content: values.content }),
    });
    form.reset();
    form.hidden = true;
    form.classList.add("hidden");
    status.textContent = "Thank you. Your review is now visible on the homepage.";
  } catch (error) {
    status.textContent = error instanceof Error ? error.message : "Unable to submit your review.";
  } finally {
    if (submitButton) submitButton.disabled = false;
  }
});

void prepareForm().catch((error: unknown) => {
  if (status) status.textContent = error instanceof Error ? error.message : "Unable to load your account.";
});
