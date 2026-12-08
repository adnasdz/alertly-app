import { useEffect, useState } from "react";

export function ShareLocationCard() {
  const [loading, setLoading] = useState(false);
  const [hasLocation, setHasLocation] = useState(false);
  const [locationLink, setLocationLink] = useState("");
  const [canNativeShare, setCanNativeShare] = useState(false);
  const [status, setStatus] = useState({ message: "", type: "" });

  useEffect(() => {
    setCanNativeShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  function handleGetLocation() {
    if (!("geolocation" in navigator)) {
      setStatus({
        message:
          "Your browser doesn’t support location sharing. You can still call 122 or your contact.",
        type: "bad",
      });
      return;
    }

    setLoading(true);
    setStatus({
      message: "Looking for your location. Please allow access if asked.",
      type: "",
    });

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const url = `https://www.google.com/maps?q=${latitude.toFixed(6)},${longitude.toFixed(6)}`;
        setLocationLink(url);
        setHasLocation(true);
        setLoading(false);
        setStatus({
          message: "Location found. Copy or share the link below.",
          type: "good",
        });
      },
      (err) => {
        setLoading(false);
        const messages = {
          1: "Location access was denied. Allow it in your browser’s site settings, then try again.",
          2: "Your location is unavailable right now. Check GPS or signal and try again.",
          3: "Finding your location took too long. Try again, ideally with a clearer signal.",
        };
        setStatus({
          message: messages[err.code] || "We couldn’t get your location.",
          type: "bad",
        });
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  }

  async function handleCopy() {
    if (!locationLink) return;
    try {
      await navigator.clipboard.writeText(locationLink);
      setStatus({ message: "Link copied to clipboard.", type: "good" });
    } catch {
      const inputEl = document.getElementById("locLink");
      if (inputEl) {
        inputEl.focus();
        inputEl.select();
        try {
          document.execCommand("copy");
          setStatus({ message: "Link copied to clipboard.", type: "good" });
          return;
        } catch {
          // Fallback below
        }
      }
      setStatus({
        message: "Couldn’t copy automatically. The link is selected, so copy it manually.",
        type: "bad",
      });
    }
  }

  async function handleShare() {
    if (!locationLink) return;
    try {
      await navigator.share({
        title: "My location",
        text: "This is where I am right now:",
        url: locationLink,
      });
    } catch (err) {
      if (err && err.name !== "AbortError") {
        setStatus({
          message: "Sharing isn’t available here. Use Copy link instead.",
          type: "bad",
        });
      }
    }
  }

  const buttonLabel = loading
    ? "Finding you…"
    : hasLocation
      ? "Update my location"
      : "Get my location";

  return (
    <section className="card" aria-labelledby="loc">
      <div className="ch">
        <p className="eyebrow">02 / Where you are</p>
        <h2 id="loc">Share My Location</h2>
      </div>

      <button
        className="btn pri"
        id="locBtn"
        type="button"
        disabled={loading}
        onClick={handleGetLocation}
        style={{ width: "100%" }}
      >
        <svg className="i" aria-hidden="true">
          <use href="#pin" />
        </svg>
        <span>{buttonLabel}</span>
      </button>

      {hasLocation && (
        <div className="sharebox show" id="shareBox">
          <div>
            <label htmlFor="locLink">Your location link</label>
            <input id="locLink" type="text" readOnly value={locationLink} />
          </div>
          <div className="row">
            <button className="btn" id="copyBtn" type="button" onClick={handleCopy}>
              <svg className="i" aria-hidden="true">
                <use href="#copy" />
              </svg>
              Copy link
            </button>
            {canNativeShare && (
              <button className="btn" id="shareBtn" type="button" onClick={handleShare}>
                <svg className="i" aria-hidden="true">
                  <use href="#share" />
                </svg>
                Share
              </button>
            )}
            <a
              className="btn"
              id="openBtn"
              href={locationLink}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open map (opens in a new tab)"
            >
              <svg className="i" aria-hidden="true">
                <use href="#ext" />
              </svg>
              Open map
            </a>
          </div>
        </div>
      )}

      <p
        id="lStatus"
        className={`status${status.message ? " show" : ""}${status.type ? ` ${status.type}` : ""}`}
        role="status"
        aria-live="polite"
      >
        {status.message}
      </p>
    </section>
  );
}