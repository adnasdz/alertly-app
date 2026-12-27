import { useRef } from 'react'
import SafetyPanel from '../safety/SafetyPanel.jsx'

const HEADER = `sticky top-0 z-[1200] flex h-15 animate-[alertly-fade-down_0.45s_ease-out_both] items-center justify-between gap-1
  rounded-b-2xl border border-solid border-line bg-card px-2 light:bg-page
  md:relative md:mx-auto md:my-3 md:grid md:h-auto md:min-h-17 md:w-[calc(100%-1rem)] md:max-w-[1320px] md:grid-cols-[1fr_auto]
  md:gap-x-6 md:gap-y-3 md:rounded-2xl md:bg-black/45 md:px-6 md:py-2 light:md:bg-nav light:md:shadow-lg
  lg:w-[calc(100%-2rem)] lg:grid-cols-[1fr_auto_1fr] lg:rounded-full`

const LOGO = `inline-flex items-center border-0 bg-transparent p-0 font-[family-name:var(--font-display)] text-2xl leading-none
  font-extrabold tracking-[-0.055em] text-ink transition-transform hover:scale-[1.03] md:justify-self-start md:text-[2rem]`

const TABS = `row-start-2 col-span-full hidden justify-center justify-self-center gap-1 rounded-full border border-solid border-line
  bg-nav p-1 md:flex lg:col-span-1 lg:col-start-2 lg:row-start-1`

const TAB = `rounded-full border-0 bg-transparent px-3 py-1.5 text-sm font-semibold whitespace-nowrap text-muted transition
  hover:-translate-y-px hover:text-ink aria-pressed:bg-nav-active aria-pressed:text-mint`

const MENU = `inset-[4.15rem_0.5rem_auto_auto] m-0 w-[min(19rem,calc(100%-1rem))] rounded-2xl border border-solid border-line
  bg-card p-2 text-ink light:bg-page shadow-2xl md:hidden`

const MENU_ITEM = `min-h-11 rounded-xl border-0 bg-transparent px-3 text-left font-semibold text-ink
  hover:bg-nav-active hover:text-mint aria-pressed:bg-nav-active aria-pressed:text-mint`

const SIGN_IN = `rounded-full border border-solid border-line bg-transparent px-3.5 py-2 text-[0.8rem] text-ink transition-colors
  hover:border-accent hover:bg-card`

// SafetyPanel is shared with the rest of the app, so only its shape and position change here
const SAFETY = `flex items-center gap-1 md:col-start-2 md:row-start-1 md:gap-3 md:justify-self-end lg:col-start-3
  [&_details>summary]:rounded-full [&_details>summary]:py-2.5 [&_details>summary]:whitespace-nowrap
  max-md:[&_details]:static max-md:[&_details>summary]:text-xs max-md:[&_details>div]:right-2
  max-md:[&_details>div]:max-h-[calc(100dvh-5rem)] max-md:[&_details>div]:overflow-auto`

export default function GuestHeader({ pages, page, onOpenPage, onOpenSosLines, onSignIn }) {
  const menuRef = useRef(null)

  const renderPages = (className) => pages.map((item) => (
    <button
      key={item}
      type="button"
      className={className}
      aria-pressed={page === item}
      onClick={() => {
        menuRef.current?.hidePopover()
        onOpenPage(item)
      }}
    >
      {item}
    </button>
  ))

  return (
    <header className={HEADER}>
      <button className={LOGO} type="button" aria-label="Alertly resources" onClick={() => onOpenPage(pages[0])}>
        <svg className="me-[0.35em] size-[1em]" viewBox="0 0 64 64" aria-hidden="true">
          <use href="/alertly-sign.svg#alertly-mark" />
        </svg>
        <span>Alertly<span className="text-accent">.</span></span>
      </button>

      <nav className={TABS} aria-label="Main navigation">{renderPages(TAB)}</nav>

      <div className={SAFETY}>
        <button className={`${SIGN_IN} max-md:hidden`} type="button" onClick={onSignIn}>Sign in</button>
        <SafetyPanel
          onOpenSosLines={onOpenSosLines}
          onOpenSupport={() => onOpenPage('Safety Chatbot')}
          supportLabel="Open Safety Chatbot"
          supportDetail="Can’t speak? Type and get automated safety steps."
        />
        <button
          className="grid size-11 place-items-center rounded-xl border border-solid border-line bg-transparent text-ink md:hidden"
          type="button"
          popoverTarget="guest-menu"
          aria-label="Navigation menu"
        >
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
        <div id="guest-menu" ref={menuRef} className={MENU} popover="auto">
          <nav className="grid gap-0.5" aria-label="Main navigation">{renderPages(MENU_ITEM)}</nav>
          <div className="mt-2 border-0 border-t border-solid border-line pt-2">
            <button className={SIGN_IN} type="button" onClick={onSignIn}>Sign in</button>
          </div>
        </div>
      </div>
    </header>
  )
}
