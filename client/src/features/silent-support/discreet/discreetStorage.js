/* Keeps the game on screen after a reload of the same tab. The key is deliberately neutral. */
const STORAGE_KEY = "view.game";

export function wasDiscreet() {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function rememberDiscreet(discreet) {
  try {
    sessionStorage.setItem(STORAGE_KEY, String(discreet));
  } catch {
    // Discreet Mode still works until the page is reloaded.
  }
}
