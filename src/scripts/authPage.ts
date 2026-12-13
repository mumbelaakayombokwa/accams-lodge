export {};

const form = document.querySelector<HTMLFormElement>("#auth-page-form");
const status = document.querySelector<HTMLParagraphElement>("#account-form-status");

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!status) return;

  const submitButton = form.querySelector<HTMLButtonElement>("button[type='submit']");
  if (submitButton) submitButton.disabled = true;
  status.textContent = "Please wait...";

  try {
    const values = Object.fromEntries(new FormData(form).entries());
    const response = await fetch(form.dataset.endpoint ?? "", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(values),
    });
    const payload: unknown = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = typeof payload === "object" && payload !== null && "message" in payload
        ? String((payload as { message: unknown }).message)
        : "Unable to complete your request.";
      throw new Error(message);
    }

    const next = new URLSearchParams(window.location.search).get("next");
    const destination = next && next.startsWith("/") && !next.startsWith("//") ? next : "/#reviews";
    window.location.assign(destination);
  } catch (error) {
    status.textContent = error instanceof Error ? error.message : "Unable to complete your request.";
    if (submitButton) submitButton.disabled = false;
  }
});
