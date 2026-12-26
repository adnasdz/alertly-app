import { useRef, useState } from 'react'
import { Button } from '../../components/ui/Button.jsx'
import { POLICE_NUMBER } from '../safety/constants.js'
import { GuideList } from './GuideList.jsx'
import { HelplineList } from './HelplineList.jsx'
import { PRIMARY_HELPLINE, YOUTH_LINE } from './resourcesData.js'
import styles from './ResourcesPage.module.css'

const domestic = [PRIMARY_HELPLINE.tel, '1265', '1264']
const situations = [
  {
    title: 'I feel unsafe right now.', icon: 'siren',
    numbers: [POLICE_NUMBER, ...domestic], guides: ['feeling-unsafe', 'ride', 'home'],
  },
  {
    title: 'I think someone is following me.', icon: 'navigation',
    numbers: [POLICE_NUMBER], guides: ['followed', 'feeling-unsafe', 'trusted-person'],
  },
  {
    title: 'I experienced harassment.', icon: 'shield',
    numbers: [POLICE_NUMBER, YOUTH_LINE.tel], guides: ['harassment', 'after-incident', 'trusted-person'],
  },
  {
    title: 'I feel unsafe at home.', icon: 'lifebuoy',
    numbers: [POLICE_NUMBER, ...domestic, YOUTH_LINE.tel], guides: ['home', 'safety-plan', 'trusted-person'],
  },
  {
    title: 'I want to help someone else.', icon: 'user',
    numbers: [YOUTH_LINE.tel, ...domestic], guides: ['trusted-person', 'safety-plan', 'after-incident'],
  },
  {
    title: 'I need someone to talk to.', icon: 'message',
    numbers: [YOUTH_LINE.tel, ...domestic], guides: ['trusted-person', 'after-incident'],
  },
]

export default function SupportFinder() {
  const [situation, setSituation] = useState(null)
  const heading = useRef(null)

  function choose(next) {
    setSituation(next)
    heading.current.focus({ preventScroll: true })
    heading.current.scrollIntoView({ block: 'start' })
  }

  return (
    <section className={styles.finder}>
      <h3 ref={heading} tabIndex={-1}>{situation?.title ?? 'Help Me Find Support'}</h3>
      <p>In immediate danger in Bosnia and Herzegovina? <a href={`tel:${POLICE_NUMBER}`}>Call police on {POLICE_NUMBER}</a>.</p>
      {situation ? (
        <>
          <Button onClick={() => choose(null)}>Choose another situation</Button>
          <HelplineList numbers={situation.numbers} />
          <h3>Related safety guides</h3>
          <GuideList ids={situation.guides} />
        </>
      ) : (
        <div className={styles.situations}>
          {situations.map(item => (
            <Button key={item.title} icon={item.icon} onClick={() => choose(item)}>{item.title}</Button>
          ))}
        </div>
      )}
    </section>
  )
}
