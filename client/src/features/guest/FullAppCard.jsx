import { Button } from '../../components/ui/Button.jsx'
import { Icon } from '../../components/ui/Icon.jsx'

const FEATURES = [
  { icon: 'pin', title: 'Safety map', text: 'See demo zones, police stations, hospitals and pharmacies in Sarajevo.' },
  { icon: 'siren', title: 'Proximity alerts', text: 'Get a warning when a fictional profile is within your chosen distance.' },
  { icon: 'route', title: 'Walking routes', text: 'Compare routes by distance, time and the areas they pass.' },
  { icon: 'clock', title: 'Journey check-in', text: 'Set when you expect to arrive and confirm that you are safe.' },
  { icon: 'headset', title: 'Human Support', text: 'Text with a team member when you cannot speak.' },
  { icon: 'user', title: 'Emergency contact', text: 'Save someone you trust and call them from any page.' },
]

/** Shows guests what they get with an account. */
export default function FullAppCard({ onSignIn, onRegister }) {
  return (
    <aside
      className="mx-auto mt-10 mb-8 w-[min(960px,calc(100%-2rem))] rounded-2xl border border-solid border-line bg-card p-5 md:p-8"
      aria-labelledby="full-app-title"
    >
      <h2 id="full-app-title" className="text-2xl">Sign in to see the full app</h2>
      <p className="mt-2 text-muted">
        You are browsing without an account. Help and advice stay open to everyone. An account adds:
      </p>

      <ul className="my-6 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(({ icon, title, text }) => (
          <li key={title} className="flex gap-3 rounded-xl border border-solid border-line bg-nav p-4">
            <span className="mt-0.5 shrink-0 text-mint"><Icon name={icon} size={22} /></span>
            <span>
              <strong className="block">{title}</strong>
              <span className="text-sm text-muted">{text}</span>
            </span>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap gap-3">
        <Button variant="primary" onClick={onSignIn}>Sign in</Button>
        <Button onClick={onRegister}>Create account</Button>
      </div>
    </aside>
  )
}
