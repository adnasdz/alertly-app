/** Pure helpers for the emergency contact. No React in here, so they are easy to test. */

export const CONTACT_STORAGE_KEY = "alertly.silent.contact";

/** "+387 61 000 000" -> "tel:+387610000000" */
export function formatTelHref(phone) {
  return "tel:" + String(phone || "").replace(/[^\d+]/g, "");
}

/** "Amra Hodzic" -> "AH" */
export function getInitials(name) {
  return String(name || "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0] || "")
    .join("")
    .toUpperCase();
}

export function getFirstName(name) {
  return String(name || "").trim().split(/\s+/)[0] || "";
}

/** Returns an object with an error message per invalid field; empty object = valid. */
export function validateContact({ name, phone }) {
  const errors = {};
  if (name.trim().length < 2) {
    errors.name = "Please enter a name.";
  }
  const digits = phone.replace(/\D/g, "").length;
  if (!/^\+?[\d\s()-]{6,18}$/.test(phone.trim()) || digits < 6) {
    errors.phone = "Enter a valid phone number, e.g. +387 61 000 000.";
  }
  return errors;
}
