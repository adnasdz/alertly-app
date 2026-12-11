import { useRef, useState } from "react";
import { Button } from "../../components/ui/Button";
import { ButtonRow } from "../../components/ui/ButtonRow";
import { StatusMessage } from "../../components/ui/StatusMessage";
import { TextField } from "../../components/ui/TextField";
import { getLocationLink } from "./location";
import { useLocationPermission } from "./useLocationPermission";
import styles from "./ShareLocationSettings.module.css";

const PERMISSION_LABELS = {
  granted: "Allowed",
  prompt: "Your browser will ask when needed",
  denied: "Blocked. Allow location for this site in your browser settings.",
  unknown: "Your browser doesn’t report this",
};

const canNativeShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

/** Location permission, the Silent Support sharing preference, and a one-off shareable map link. */
export function ShareLocationSettings({ supportSharing, onSupportSharingChange }) {
  const permission = useLocationPermission();
  const [loading, setLoading] = useState(false);
  const [link, setLink] = useState("");
  const [status, setStatus] = useState({ message: "", type: undefined });
  const linkInputRef = useRef(null);

  async function handleGetLocation() {
    setLoading(true);
    setStatus({
      message: "Looking for your location. Please allow access if asked.",
      type: undefined,
    });

    try {
      setLink(await getLocationLink());
      setStatus({ message: "Location found. Copy or share the link below.", type: "good" });
    } catch (error) {
      setStatus({ message: error.message, type: "bad" });
    } finally {
      setLoading(false);
    }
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

  const buttonLabel = loading ? "Finding you…" : link ? "Update my location" : "Get my location link";

  return (
    <div className={styles.layout}>
      <p className={styles.permission}>
        <span>Location access</span>
        <strong data-permission={permission}>{PERMISSION_LABELS[permission]}</strong>
      </p>

      <label className="settings-toggle">
        <span>
          Offer location sharing in Silent Support
          <small id="support-location-hint" className={styles.hint}>
            Adds a Share location button to the chat. Your location is only sent when you press it.
          </small>
        </span>
        <input
          type="checkbox"
          role="switch"
          checked={supportSharing}
          aria-describedby="support-location-hint"
          onChange={(event) => onSupportSharingChange(event.target.checked)}
        />
      </label>

      <div>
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
      </div>
    </div>
  );
}
