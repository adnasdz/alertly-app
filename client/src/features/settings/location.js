const GEO_ERRORS = {
  1: "Location access was denied. Allow it in your browser’s site settings, then try again.",
  2: "Your location is unavailable right now. Check GPS or signal and try again.",
  3: "Finding your location took too long. Try again, ideally with a clearer signal.",
};

/** Asks the device for its position once and resolves with a map link. Rejects with a readable message. */
export function getLocationLink() {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error("Your browser doesn’t support location sharing."));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        resolve(
          `https://www.google.com/maps?q=${coords.latitude.toFixed(6)},${coords.longitude.toFixed(6)}`,
        );
      },
      (error) => reject(new Error(GEO_ERRORS[error.code] || "We couldn’t get your location.")),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  });
}
