/** Return a required page element with its concrete DOM type. */
export function getRequiredElement<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);

  if (!element) {
    throw new Error(`Required page element "${id}" was not found.`);
  }

  return element as T;
}
