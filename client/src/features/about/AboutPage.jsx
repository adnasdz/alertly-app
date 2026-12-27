import { Button } from '../../components/ui/Button.jsx'
import { AboutIcon, RouteArt, StageArt } from './AboutArt.jsx'
import './about-page.css'

const stages = [
  {
    title: 'Plan your journey',
    description: 'Compare walking routes and set an optional check-in before you leave.',
    features: [
      {
        title: 'Interactive map',
        description: 'Explore Sarajevo with demo locations, fictional profile markers and a configurable proximity radius.',
        icon: 'map',
        page: 'Map',
      },
      {
        title: 'Route comparison',
        description: 'Compare walking routes by distance, time and fictional profile areas along the way.',
        icon: 'route',
        page: 'Map',
        tool: 'route',
      },
      {
        title: 'Journey check-in',
        description: 'Set an expected arrival time and see how a missed check-in could be handled.',
        icon: 'check',
        page: 'Map',
        tool: 'checkin',
      },
    ],
  },
  {
    title: 'Stay informed through proximity alerts',
    description: 'Explore simulated proximity alerts and nearby places to seek assistance.',
    features: [
      {
        title: 'Proximity alerts',
        description: 'See when a fictional demo profile comes within your chosen alert radius.',
        icon: 'bell',
        page: 'Alerts',
      },
      {
        title: 'Points of assistance',
        description: 'Explore mapped police stations, hospitals and pharmacies as places to seek help.',
        icon: 'pin',
        page: 'Map',
        tool: 'assistance',
      },
    ],
  },
  {
    title: 'Access support when needed',
    description: 'Find resources, learn what to do or try the text-based support demo.',
    features: [
      {
        title: 'Resources',
        description: 'Find emergency contacts, support services and information on where to turn.',
        icon: 'resource',
        page: 'Resources',
      },
      {
        title: 'Education',
        description: 'Learn about recognising unsafe behaviour, supporting others and planning ahead.',
        icon: 'book',
        page: 'Education',
      },
      {
        title: 'Silent Support',
        description: 'Explore text-based support when speaking is difficult or not possible.',
        icon: 'message',
        page: 'Silent Support',
      },
    ],
  },
]

const questions = [
  ['How does Alertly work?', 'Alertly combines an interactive map, simulated proximity alerts, route comparison and support information. You can explore a fictional journey and learn how the prototype would work without tracking real threats.'],
  ['Are the profiles real?', 'No. Profile names, descriptions, markers and alerts are fictional demonstration data. They are not accusations or records about real people, locations or incidents.'],
  ['What about privacy?', 'Use demo information only. Avoid sharing sensitive personal details or real locations in the prototype. Settings has a full privacy page and lets you delete your chats or account. A real deployment would require verified data, clear consent, strict access controls and a defined retention policy.'],
  ['Can I rely on Alertly in an emergency?', 'No. Alertly is a student prototype, not a live monitoring or emergency-response service. It does not contact police or emergency services. If you are in immediate danger, contact local emergency services directly.'],
  ['Who is Alertly for?', 'Alertly is designed for anyone exploring personal safety information and accessible support, regardless of gender.']
]

function Actions({ navigate }) {
  return (
    <div className="actions">
      <Button className="primary" onClick={() => navigate('Map')}>
        <AboutIcon name="map" />Explore the Map
      </Button>
      <Button className="secondary" onClick={() => navigate('Education')}>
        <AboutIcon name="book" />Browse Education
      </Button>
    </div>
  )
}

export default function AboutPage({ onNavigate }) {
  return (
    <main className="alertly-about">
      <section className="hero">
        <div className="hero-copy">
          <h1>Stay informed. Know where to find support.</h1>
          <p>Alertly is a student-developed personal safety prototype for Sarajevo. Plan a journey, explore simulated proximity alerts and find information and support for yourself or someone else.</p>
          <Actions navigate={onNavigate} />
        </div>
        <RouteArt />
      </section>

      <section className="section">
        <div className="section-head">
          <h2>How Alertly Works</h2>
          <p>Explore the features at each step of a journey.</p>
        </div>
        <div className="journey">
          {stages.map(({ title, description, features }, index) => (
            <article className="journey-stage" data-step={index + 1} key={title}>
              <div className="stage-top">
                <StageArt index={index} />
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </div>
              <div className="feature-grid">
                {features.map(feature => (
                  <Button
                    key={feature.title}
                    className="feature"
                    aria-label={`Explore ${feature.title}`}
                    onClick={() => onNavigate(feature.page, feature.tool)}
                  >
                    <span className="feature-icon"><AboutIcon name={feature.icon} /></span>
                    <span className="feature-title">{feature.title}</span>
                    <span className="feature-description">{feature.description}</span>
                    <span className="feature-link">Explore feature <AboutIcon name="arrow" /></span>
                  </Button>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section faq faq-wrap">
        <div className="section-head">
          <h2>Frequently asked questions</h2>
          <p>Understand what the prototype can and cannot do.</p>
        </div>
        <div className="faq-stack">
          {questions.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}<AboutIcon name="down" /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <aside className="notice">
        <AboutIcon name="info" />
        <div><strong>Prototype notice.</strong> Alertly is a student project. Profiles and alerts use fictional sample data. Alertly is not connected to police or emergency services and should not be relied on in an emergency.</div>
      </aside>

      <div className="closing">
        <div>
          <h2>Explore Alertly</h2>
          <p>Discover the map and the support features for yourself.</p>
        </div>
        <Actions navigate={onNavigate} />
      </div>
    </main>
  )
}
