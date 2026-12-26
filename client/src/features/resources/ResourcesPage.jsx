import { useEffect, useRef, useState } from 'react'
import { GuideList } from './GuideList.jsx'
import { HelplineList } from './HelplineList.jsx'
import { ResourceTabs } from './ResourceTabs.jsx'
import SupportFinder from './SupportFinder.jsx'
import styles from './ResourcesPage.module.css'

const TABS = [
  { id: 'finder', label: 'Help Me Find Support', icon: 'lifebuoy', Content: SupportFinder },
  { id: 'sos', label: 'SOS Lines', icon: 'siren', Content: HelplineList },
  { id: 'guides', label: 'Safety Guides', icon: 'shield', Content: GuideList },
]

export default function ResourcesPage({ sosFocusRequest, visible }) {
  const [activeTab, setActiveTab] = useState('finder')
  const [handledRequest, setHandledRequest] = useState(sosFocusRequest)
  const sosRef = useRef(null)

  // Feeling Unsafe? must always land on the phone numbers, whichever tab was open.
  if (sosFocusRequest !== handledRequest) {
    setHandledRequest(sosFocusRequest)
    setActiveTab('sos')
  }

  useEffect(() => {
    if (!sosFocusRequest) return

    sosRef.current?.focus({ preventScroll: true })
    sosRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [sosFocusRequest])

  return (
    <section className={styles.page} aria-labelledby="resources-title">
      <header className={styles.header}>
        <h2 id="resources-title">Resources</h2>
        <p>Help is a call away. Find a number or read what to do.</p>
      </header>

      <ResourceTabs tabs={TABS} activeTab={activeTab} onChange={setActiveTab} />

      {TABS.map(({ id, Content }) => (
        <div
          key={id}
          ref={id === 'sos' ? sosRef : undefined}
          id={`resources-panel-${id}`}
          className={styles.panel}
          role="tabpanel"
          aria-labelledby={`resources-tab-${id}`}
          tabIndex={-1}
          hidden={activeTab !== id}
        >
          {id === 'finder' ? visible && activeTab === id && <Content /> : <Content />}
        </div>
      ))}
    </section>
  )
}
