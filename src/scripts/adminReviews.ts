export {};

interface AdminReview {
  id: string;
  rating: number;
  content: string;
  createdAt: string;
  user: { displayName: string; email: string };
}

const status = document.querySelector<HTMLParagraphElement>("#admin-review-status");
const list = document.querySelector<HTMLDivElement>("#admin-review-list");

async function loadReviews(): Promise<void> {
  if (!status || !list) return;
  try {
    const response = await fetch("/api/admin/reviews", {
      credentials: "same-origin",
      headers: { Accept: "application/json" },
    });
    const payload: unknown = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = typeof payload === "object" && payload !== null && "message" in payload
        ? String((payload as { message: unknown }).message)
        : "Unable to load reviews.";
      throw new Error(message);
    }

    const reviews = (payload as { reviews: AdminReview[] }).reviews;
    list.replaceChildren();
    if (reviews.length === 0) {
      status.textContent = "There are no reviews yet.";
      return;
    }
    status.textContent = reviews.length + " review" + (reviews.length === 1 ? "" : "s");

    for (const review of reviews) {
      const card = document.createElement("article");
      card.className = "border border-stone-300 bg-[#FAF8F4] p-5 sm:p-6";
      const heading = document.createElement("div");
      heading.className = "flex flex-wrap items-start justify-between gap-4";
      const details = document.createElement("div");
      const author = document.createElement("h2");
      author.className = "font-semibold text-espresso";
      author.textContent = review.user.displayName + " (" + review.user.email + ")";
      const rating = document.createElement("p");
      rating.className = "mt-1 text-sm text-stone-600";
      rating.textContent = review.rating + " out of 5 stars";
      details.append(author, rating);
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "text-sm font-semibold text-red-800 underline";
      remove.textContent = "Delete review";
      remove.addEventListener("click", () => void deleteReview(review.id));
      heading.append(details, remove);
      const content = document.createElement("p");
      content.className = "mt-4 whitespace-pre-wrap text-sm leading-6 text-stone-700";
      content.textContent = review.content;
      const date = document.createElement("p");
      date.className = "mt-3 text-xs text-stone-500";
      date.textContent = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(review.createdAt));
      card.append(heading, content, date);
      list.append(card);
    }
  } catch (error) {
    status.textContent = error instanceof Error ? error.message : "Unable to load reviews.";
  }
}

async function deleteReview(id: string): Promise<void> {
  if (!window.confirm("Delete this guest review?")) return;
  try {
    const response = await fetch("/api/admin/reviews/" + encodeURIComponent(id), {
      method: "DELETE",
      credentials: "same-origin",
      headers: { Accept: "application/json" },
    });
    const payload: unknown = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = typeof payload === "object" && payload !== null && "message" in payload
        ? String((payload as { message: unknown }).message)
        : "Unable to delete review.";
      throw new Error(message);
    }
    await loadReviews();
  } catch (error) {
    if (status) status.textContent = error instanceof Error ? error.message : "Unable to delete review.";
  }
}

void loadReviews();
