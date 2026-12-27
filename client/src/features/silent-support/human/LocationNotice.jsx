import { useState } from "react";
import { Button } from "../../../components/ui/Button";
import { ButtonRow } from "../../../components/ui/ButtonRow";
import styles from "./LocationNotice.module.css";

/* The public demo only offers a fictional position. */
const allowRealLocation = import.meta.env.VITE_ALLOW_REAL_LOCATION === "true";
const DEMO_LOCATION = { latitude: 43.8563, longitude: 18.4131 };

function describeLocation(label, { latitude, longitude, accuracy }) {
  const lat = latitude.toFixed(5);
  const lng = longitude.toFixed(5);
  const detail = accuracy ? ` (accuracy about ${Math.round(accuracy)} m)` : "";
  return `${label}: ${lat}, ${lng}${detail} https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=17/${lat}/${lng}`;
}

/** Explains what sharing means before anything is sent. */
export function LocationNotice({ requested, retentionDays, onShare, onClose }) {
  const [error, setError] = useState("");

  function shareRealLocation() {
    setError("");

    if (!navigator.geolocation) {
      setError("Your device cannot share its location.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => onShare(describeLocation("My location", coords)),
      () => setError("Location could not be read. Check your browser's location permission."),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  return (
    <section className={styles.notice} role="alert" aria-labelledby="location-notice-title">
      <h3 id="location-notice-title">
        {requested ? "The operator asked for your location" : "Before you share a location"}
      </h3>
      <ul>
        <li><strong>Who receives it:</strong> the team member who answers this chat.</li>
        <li><strong>What they see:</strong> the coordinates and a map link. One message, no live tracking.</li>
        <li>
          <strong>Is it stored:</strong> yes, with the chat, until you delete your chats in Settings
          or {retentionDays} days after the chat ends.
        </li>
      </ul>
      <p>This demo sends a made-up point in central Sarajevo, not where you are.</p>
      {error && <p role="alert">{error}</p>}
      <ButtonRow>
        <Button variant="primary" onClick={() => onShare(describeLocation("Demo location (fictional)", DEMO_LOCATION))}>
          Send fictional location
        </Button>
        {allowRealLocation && <Button onClick={shareRealLocation}>Send my real location</Button>}
        <Button onClick={onClose}>Not now</Button>
      </ButtonRow>
    </section>
  );
}
