import { useEffect, useState } from "react";

/** The browser's geolocation permission: "granted" | "prompt" | "denied" | "unknown". Updates live. */
export function useLocationPermission() {
  const [permission, setPermission] = useState("unknown");

  useEffect(() => {
    if (!navigator.permissions?.query) return undefined;

    let active = true;
    let status = null;
    const update = () => setPermission(status.state);

    navigator.permissions
      .query({ name: "geolocation" })
      .then((result) => {
        if (!active) return;
        status = result;
        update();
        status.addEventListener("change", update);
      })
      .catch(() => setPermission("unknown"));

    return () => {
      active = false;
      status?.removeEventListener("change", update);
    };
  }, []);

  return permission;
}
