import { useRef } from 'react'
import SafetyPanel from '../features/safety/SafetyPanel.jsx'

export default function AppHeader({
  pages,
  user,
  mobile,
  activePage,
  onNavigate,
  onSignOut,
  safetyTrigger,
  emergencyContact,
  onOpenSosLines,
}) {
  const menuRef = useRef(null)

  const navigation = (
    <nav className={mobile ? 'mobile-nav' : 'alertly-nav'} aria-label="Main navigation">
      {pages.map((page) => (
        <button
          key={page}
          type="button"
          aria-label={page}
          aria-pressed={activePage === page}
          onClick={() => {
            menuRef.current?.hidePopover()
            onNavigate(page)
          }}
        >
          <span className="alertly-nav__label">{page}</span>
        </button>
      ))}
    </nav>
  )

  const account = (
    <div className="alertly-header__account">
      <span>{user.name || user.email}</span>
      <button
        className="alertly-header__logout"
        type="button"
        onClick={() => {
          menuRef.current?.hidePopover()
          onSignOut()
        }}
      >
        Sign out
      </button>
    </div>
  )

  return (
    <header className="alertly-header alertly-header--capsule">
      <button
        className="alertly-wordmark"
        type="button"
        aria-label="Alertly home"
        onClick={() => onNavigate('About')}
      >
        <svg className="alertly-mark" viewBox="0 0 64 64" aria-hidden="true">
          <use href="/alertly-sign.svg#alertly-mark" />
        </svg>

        <span className="alertly-wordmark__text">
          Alertly<span className="alertly-wordmark__dot">.</span>
        </span>
      </button>

      {!mobile && navigation}

      <div className="alertly-header__actions">
        {!mobile && account}
        <SafetyPanel
          triggerRef={safetyTrigger}
          emergencyContact={emergencyContact}
          onOpenSettings={() => onNavigate('Settings')}
          onOpenSosLines={onOpenSosLines}
          onOpenSupport={() => onNavigate('Silent Support')}
        />
        {mobile && (
          <>
            <button type="button" className="mobile-menu-toggle" popoverTarget="mobile-menu" aria-label="Navigation menu">
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
            <div id="mobile-menu" ref={menuRef} popover="auto">
              {navigation}
              {account}
            </div>
          </>
        )}
      </div>
    </header>
  )
}
