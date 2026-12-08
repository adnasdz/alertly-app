import "./silent-support.css";
import { EmergencyContactCard } from "./EmergencyContactCard";
import { ShareLocationCard } from "./ShareLocationCard";
import { SupportResourcesSection } from "./SupportResourcesSection";

export function SilentSupportPage({ showHeader = true }) {
  return (
    <>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <symbol id="phone" viewBox="0 0 24 24">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
        </symbol>
        <symbol id="pin" viewBox="0 0 24 24">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
          <circle cx="12" cy="10" r="3" />
        </symbol>
        <symbol id="user" viewBox="0 0 24 24">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </symbol>
        <symbol id="shield" viewBox="0 0 24 24">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </symbol>
        <symbol id="copy" viewBox="0 0 24 24">
          <rect x="9" y="9" width="13" height="13" rx="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </symbol>
        <symbol id="share" viewBox="0 0 24 24">
          <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M16 6l-4-4-4 4M12 2v13" />
        </symbol>
        <symbol id="edit" viewBox="0 0 24 24">
          <path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
        </symbol>
        <symbol id="trash" viewBox="0 0 24 24">
          <path d="M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
        </symbol>
        <symbol id="book" viewBox="0 0 24 24">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </symbol>
        <symbol id="check" viewBox="0 0 24 24">
          <path d="M20 6 9 17l-5-5" />
        </symbol>
        <symbol id="ext" viewBox="0 0 24 24">
          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3" />
        </symbol>
      </svg>

      <a className="skip" href="#main">
        Skip to main content
      </a>

      <div className="wrap">
        {showHeader && (
          <header className="top">
            <div className="logo">
              ALERTLY<i />
            </div>
            <span className="eyebrow">Silent Support</span>
          </header>
        )}

        <main id="main">
          <section className="hero" aria-labelledby="t">
            <h1 id="t">
              Silent Support<b>.</b>
            </h1>
          </section>

          <section className="sos" aria-labelledby="unsafe">
            <div>
              <p className="eyebrow live">
                <i />
                Help is available
              </p>
              <h2 id="unsafe">Feeling Unsafe?</h2>
              <p>Call the police now. Just say where you are. That’s enough.</p>
            </div>
            <div>
              <div className="big" aria-hidden="true">
                122
              </div>
              <a
                className="call"
                href="tel:122"
                aria-label="Call Police, emergency number 122"
              >
                <span>Call Police</span>
                <svg className="i" aria-hidden="true">
                  <use href="#phone" />
                </svg>
              </a>
            </div>
          </section>

          <div className="grid">
            <EmergencyContactCard />
            <ShareLocationCard />
          </div>

          <SupportResourcesSection />
        </main>

        <div className="spacer" aria-hidden="true" />
      </div>

      <a className="fab" href="tel:122" aria-label="Call Police 122">
        <svg className="i" aria-hidden="true">
          <use href="#phone" />
        </svg>
        Call Police · 122
      </a>
    </>
  );
}

export default SilentSupportPage;