import { useEffect, useState } from "react";
import { CONTACT_STORAGE_KEY } from "./contact";

function load() {
  try {
    const raw = localStorage.getItem(CONTACT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.name === "string" && typeof parsed.phone === "string") {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

/** Emergency contact state that is kept in localStorage on this device. */
export function useSavedContact() {
  const [contact, setContact] = useState(load);

  useEffect(() => {
    try {
      if (contact) {
        localStorage.setItem(CONTACT_STORAGE_KEY, JSON.stringify(contact));
      } else {
        localStorage.removeItem(CONTACT_STORAGE_KEY);
      }
    } catch {
      // Storage can be full or blocked (private mode). The app still works for this visit.
    }
  }, [contact]);

  return [contact, setContact];
}
