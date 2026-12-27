import { useState } from 'react'
import EducationPage from '../education/EducationPage.jsx'
import PrivacyPage from '../privacy/PrivacyPage.jsx'
import ResourcesPage from '../resources/ResourcesPage.jsx'
import SafetyPanel from '../safety/SafetyPanel.jsx'
import { AssistantChat } from '../silent-support/assistant/AssistantChat.jsx'
import { useAssistantChat } from '../silent-support/assistant/useAssistantChat.js'
import supportStyles from '../silent-support/SilentSupportPage.module.css'
import { Button } from '../../components/ui/Button.jsx'
import { rememberPage, usePageHistory } from '../../usePageHistory.js'
import '../../styles/tailwind.css'

const HOME_PAGE = 'Resources'
const PAGES = [HOME_PAGE, 'Education', 'Safety Chatbot', 'Privacy']
const TAB = 'min-h-11 rounded-full border border-solid border-line bg-nav px-3.5 py-1.5 font-semibold text-muted aria-pressed:border-mint aria-pressed:bg-nav-active aria-pressed:text-mint'

/** Emergency information without an account. No map, personal data or Human Support. */
export default function GuestApp({ theme, textSize, discreet, onHide, onSignIn }) {
  const [page, setPage] = useState(HOME_PAGE)
  const [sosFocusRequest, setSosFocusRequest] = useState(0)
  const assistant = useAssistantChat({ humanSupport: false })

  usePageHistory(HOME_PAGE, (next) => setPage(PAGES.includes(next) ? next : HOME_PAGE))

  function openPage(next) {
    if (next !== page) rememberPage(next)
    setPage(next)
  }

  function openSosLines() {
    openPage(HOME_PAGE)
    setSosFocusRequest((request) => request + 1)
  }

  return (
    <div className="alertly-page" data-theme={theme} data-text-size={textSize}>
      <header className="alertly-header alertly-header--capsule">
        <button className="alertly-wordmark" type="button" aria-label="Alertly resources" onClick={() => openPage(HOME_PAGE)}>
          <span className="alertly-wordmark__text">
            Alertly<span className="alertly-wordmark__dot">.</span>
          </span>
        </button>
        <div className="alertly-header__actions col-[-2/-1]">
          <button className="alertly-header__logout" type="button" onClick={onSignIn}>Sign in</button>
          <SafetyPanel
            onOpenSosLines={openSosLines}
            onOpenSupport={() => openPage('Safety Chatbot')}
            supportLabel="Open Safety Chatbot"
            supportDetail="Can’t speak? Type and get automated safety steps."
          />
        </div>
      </header>

      <nav className="mx-auto mt-3 flex w-[min(960px,calc(100%-1rem))] flex-wrap justify-center gap-1.5" aria-label="Main navigation">
        {PAGES.map((item) => (
          <button key={item} type="button" className={TAB} aria-pressed={page === item} onClick={() => openPage(item)}>{item}</button>
        ))}
      </nav>

      <div hidden={page !== 'Resources'}>
        <ResourcesPage sosFocusRequest={sosFocusRequest} visible={page === 'Resources'} />
      </div>

      {page === 'Education' && <EducationPage onOpenResources={() => openPage(HOME_PAGE)} />}

      <section className={supportStyles.page} aria-labelledby="guest-assistant-title" hidden={page !== 'Safety Chatbot'}>
        <header className={supportStyles.header}>
          <h2 id="guest-assistant-title">Safety Chatbot</h2>
          <p>Automated safety steps you can read quietly. To text with a team member, sign in.</p>
        </header>
        <p className="text-muted">
          Hide screen opens a neutral game. To come back, tap “v1.0” under it twice. Your browser history stays.
        </p>
        <AssistantChat
          chat={assistant}
          visible={page === 'Safety Chatbot' && !discreet}
          onHide={onHide}
          onOpenSosLines={openSosLines}
        />
      </section>

      {page === 'Privacy' && <PrivacyPage />}

      <p className="flex flex-wrap items-center justify-center gap-3 px-4 pb-8 text-muted">
        You are browsing without an account. <Button onClick={onSignIn}>Sign in for the map and more</Button>
      </p>
    </div>
  )
}
