import { useState } from 'react'
import EducationPage from '../education/EducationPage.jsx'
import PrivacyPage from '../privacy/PrivacyPage.jsx'
import ResourcesPage from '../resources/ResourcesPage.jsx'
import { AssistantChat } from '../silent-support/assistant/AssistantChat.jsx'
import { useAssistantChat } from '../silent-support/assistant/useAssistantChat.js'
import supportStyles from '../silent-support/SilentSupportPage.module.css'
import { rememberPage, usePageHistory } from '../../usePageHistory.js'
import FullAppCard from './FullAppCard.jsx'
import GuestHeader from './GuestHeader.jsx'
import '../../styles/tailwind.css'

const HOME_PAGE = 'Resources'
const PAGES = [HOME_PAGE, 'Education', 'Safety Chatbot', 'Privacy']

/** Emergency information without an account. No map, personal data or Human Support. */
export default function GuestApp({ theme, textSize, onSignIn, onRegister }) {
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
      <GuestHeader
        pages={PAGES}
        page={page}
        onOpenPage={openPage}
        onOpenSosLines={openSosLines}
        onSignIn={onSignIn}
      />

      <div hidden={page !== 'Resources'}>
        <ResourcesPage sosFocusRequest={sosFocusRequest} visible={page === 'Resources'} />
      </div>

      {page === 'Education' && <EducationPage onOpenResources={() => openPage(HOME_PAGE)} />}

      <section className={supportStyles.page} aria-labelledby="guest-assistant-title" hidden={page !== 'Safety Chatbot'}>
        <header className={supportStyles.header}>
          <h2 id="guest-assistant-title">Safety Chatbot</h2>
          <p>Automated safety steps you can read quietly. To text with a team member, sign in.</p>
        </header>
        <AssistantChat
          chat={assistant}
          visible={page === 'Safety Chatbot'}
          onOpenSosLines={openSosLines}
        />
      </section>

      {page === 'Privacy' && <PrivacyPage guest />}

      <FullAppCard onSignIn={onSignIn} onRegister={onRegister} />
    </div>
  )
}
