import { useRef, useState } from "react";
import { Button } from "../../components/ui/Button";
import { ButtonRow } from "../../components/ui/ButtonRow";
import { Card } from "../../components/ui/Card";
import { StatusMessage } from "../../components/ui/StatusMessage";
import { TextField } from "../../components/ui/TextField";
import { POLICE_NUMBER } from "./constants";
import styles from "./ShareLocationCard.module.css";

const GEO_ERRORS = {
  1: "Location access was denied. Allow it in your browser’s site settings, then try again.",
  2: "Your location is unavailable right now. Check GPS or signal and try again.",
  3: "Finding your location took too long. Try again, ideally with a clearer signal.",
};

const canNativeShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

/** Gets the device position once and turns it into a map link the person can copy or share. */
export function ShareLocationCard() {
  const [loading, setLoading] = useState(false);
  const [link, setLink] = useState("");
  const [status, setStatus] = useState({ message: "", type: undefined });
  const linkInputRef = useRef(null);

  function handleGetLocation() {
    if (!("geolocation" in navigator)) {
      setStatus({
        message: `Your browser doesn’t support location sharing. You can still call ${POLICE_NUMBER} or your contact.`,
        type: "bad",
      });
      return;
    }

    setLoading(true);
    setStatus({
      message: "Looking for your location. Please allow access if asked.",
      type: undefined,
    });

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLink(
          `https://www.google.com/maps?q=${coords.latitude.toFixed(6)},${coords.longitude.toFixed(6)}`,
        );
        setLoading(false);
        setStatus({ message: "Location found. Copy or share the link below.", type: "good" });
      },
      (error) => {
        setLoading(false);
        setStatus({ message: GEO_ERRORS[error.code] || "We couldn’t get your location.", type: "bad" });
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(link);
      setStatus({ message: "Link copied to clipboard.", type: "good" });
    } catch {
      // Older browsers / insecure contexts: select the text and use the legacy copy command.
      const input = linkInputRef.current;
      input?.focus();
      input?.select();
      try {
        if (!document.execCommand("copy")) throw new Error("copy failed");
        setStatus({ message: "Link copied to clipboard.", type: "good" });
      } catch {
        setStatus({
          message: "Couldn’t copy automatically. The link is selected, so copy it manually.",
          type: "bad",
        });
      }
    }
  }

  async function handleShare() {
    try {
      await navigator.share({
        title: "My location",
        text: "This is where I am right now:",
        url: link,
      });
    } catch (error) {
      if (error?.name !== "AbortError") {
        setStatus({ message: "Sharing isn’t available here. Use Copy link instead.", type: "bad" });
      }
    }
  }

  const buttonLabel = loading ? "Finding you…" : link ? "Update my location" : "Get my location";

  return (
    <Card eyebrow="02 / Where you are" title="Share My Location">
      <Button variant="primary" fullWidth icon="pin" disabled={loading} onClick={handleGetLocation}>
        {buttonLabel}
      </Button>

      {link && (
        <div className={styles.shareBox}>
          <TextField ref={linkInputRef} label="Your location link" type="text" readOnly value={link} />
          <ButtonRow>
            <Button icon="copy" onClick={handleCopy}>
              Copy link
            </Button>
            {canNativeShare && (
              <Button icon="share" onClick={handleShare}>
                Share
              </Button>
            )}
            <Button
              icon="external"
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open map (opens in a new tab)"
            >
              Open map
            </Button>
          </ButtonRow>
        </div>
      )}

      <StatusMessage message={status.message} type={status.type} />
    </Card>
  );
}
