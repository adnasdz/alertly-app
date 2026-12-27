import styles from '../../styles/InformationPage.module.css'

// Guests do not see this, so the feature stays unknown to people without an account
const DISCREET_NOTE = 'Discreet Mode only hides the screen. It does not remove browser history, saved chats or anything listed here.'

const SECTIONS = [
  {
    title: 'What stays on this device',
    accent: 'identify',
    items: [
      'Your emergency contact and safety checklist. They are saved separately for each account and stay after you sign out.',
      'Theme, text size, alert radius, and alert and sound settings.',
      'Safety Chatbot messages. The answers are made on your device, and the chat disappears when you refresh.',
      'Alert history and check-in timers. These are only kept until you refresh or sign out.',
    ],
  },
  {
    title: 'What the server records',
    accent: 'respond',
    items: [
      'Account: your name, email, a protected (hashed) password, and your identity card number, which is stored encrypted.',
      'Password reset codes: only a hashed copy. A code works for 15 minutes.',
      'Human Support chats: messages, times, whether the chat was on screen, and the team member who answered.',
      'Locations: only if you press send in a chat. The location is then one of the chat messages. The demo sends a fictional point.',
      'Activity: signing in and out, opening the map or Silent Support, and alerts and profiles you open. Administrators see this with your name.',
      'A sign-in cookie that lasts up to 24 hours. It cannot be read by scripts on the page.',
    ],
  },
  {
    title: 'What other services receive',
    accent: 'faq',
    items: [
      'Map images come from CARTO, and fonts from Google. They see your IP address.',
      'Emails, when they are switched on, are sent through Resend. It receives your name and email address.',
      'Walking routes: the start and destination you choose are sent to a public Valhalla routing service.',
    ],
  },
  {
    title: 'Who can see it, and for how long',
    accent: 'prevent',
    items: [
      'Your identity card number can be seen only by administrators. It is erased when you delete your account.',
      'A chat can be read by the team member assigned to it. Waiting chats are visible to all team members on duty.',
      'Finished chats are deleted automatically, by default after 30 days.',
      'In Settings you can delete your finished chats at any time, or your whole account with its chats and activity.',
      DISCREET_NOTE,
    ],
  },
]

export default function PrivacyPage({ guest = false }) {
  return (
    <main className={`${styles.page} ${styles.education}`}>
      <header className={styles.intro}>
        <h1>Privacy</h1>
        <p>Alertly is a student prototype. Use made-up information only. This page explains what happens to what you enter.</p>
      </header>

      <div className={styles.stack}>
        {SECTIONS.map(({ title, accent, items }) => (
          <section key={title} className={styles.lesson} data-section={accent}>
            <h2>{title}</h2>
            <ul className={styles.facts}>
              {items.filter((item) => !guest || item !== DISCREET_NOTE).map((item) => <li key={item}>{item}</li>)}
            </ul>
          </section>
        ))}
      </div>
    </main>
  )
}
