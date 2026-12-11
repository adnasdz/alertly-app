import { useState } from 'react'
import { Button } from '../../components/ui/Button.jsx'
import { Icon } from '../../components/ui/Icon.jsx'
import styles from '../../styles/InformationPage.module.css'

function Identify() {
  return (
    <>
      <div className={styles.readingGroups}>
        <section>
          <h3>A child or teen starts avoiding someone</h3>
          <p>
            A child who used to enjoy a club might ask to stay home whenever a particular adult
            is there. A teen might stop going to a friend’s house and seem tense when it comes up.
            Pick a quiet moment and ask what has changed. Give them time to answer in their own words.
          </p>
        </section>
        <section>
          <h3>An adult you know changes their routine</h3>
          <p>
            A friend might stop joining a weekly activity or leave whenever a particular person
            arrives. Mention what you’ve noticed in private and ask how they’re doing.
            Let them decide what they want to share.
          </p>
        </section>
        <section>
          <h3>You see someone ignore a boundary</h3>
          <p>
            You might see an adult keep trying to hug a child who pulls away, or see someone
            repeatedly touch a colleague who has asked them to stop. If it is safe to step in,
            support the boundary in the moment and check in privately afterwards.
          </p>
        </section>
      </div>

      <p className={styles.callout}>
        Changes in behaviour can have several causes. A single sign cannot establish that abuse
        occurred. Someone’s appearance or where they live tells you nothing about whether they harmed anyone.
      </p>
    </>
  )
}

function Respond({ onOpenResources }) {
  return (
    <>
      <div className={styles.responseGroups}>
        <section>
          <h3>When you’re worried about someone</h3>
          <p>Choose a quiet moment. Say what you’ve noticed and leave them room to respond.</p>
          <blockquote>“I noticed you left early yesterday. How are you doing?”</blockquote>
          <p>If they don’t want to talk, let them know they can come to you later.</p>
        </section>

        <section>
          <h3>When someone tells you they were harmed</h3>
          <p>Take them seriously and listen calmly. Let them use their own words and share at their own pace.</p>
          <blockquote>“Thank you for telling me. It wasn’t your fault. What would help right now?”</blockquote>
          <p>
            Avoid questions that imply blame or press for details. Ask what support they want
            and offer to help them contact someone they trust.
          </p>
        </section>
      </div>

      <div className={styles.support}>
        <p>
          If a child or teen tells you they were harmed, seek help promptly from a qualified
          professional. Resources has SOS lines and safety guides to help you find support.
        </p>
        <Button onClick={onOpenResources}>Open Resources</Button>
      </div>
    </>
  )
}

function Prevent() {
  return (
    <>
      <p className={styles.callout}>
        The person who causes harm is responsible for it. Adults and organisations responsible
        for safeguarding must act on concerns and make it easy to get help.
      </p>

      <div className={styles.readingGroups}>
        <section>
          <h3>Respect consent in everyday situations</h3>
          <p>
            Ask before hugging or touching someone. If they hesitate, pull away or change their
            mind, stop and give them space. In a family setting, let a child choose how to greet relatives.
          </p>
        </section>
        <section>
          <h3>Check in when someone seems uncomfortable</h3>
          <p>
            If a friend goes quiet or moves away when someone keeps getting close at a gathering,
            ask privately, “Would you like me to stay with you or help you step outside?”
            Give them room to choose.
          </p>
        </section>
        <section>
          <h3>Make help easy to ask for</h3>
          <p>
            At a school or club, leaders can name the people who handle concerns, provide a private
            way to reach them and agree on how staff will follow up. Tell young people who else they
            can approach if their usual contact is unavailable or involved in the concern.
          </p>
        </section>
      </div>
    </>
  )
}

function Questions({ onOpenResources }) {
  return (
    <div className={styles.faqList}>
      <details>
        <summary>Can one warning sign prove that abuse happened?<Icon name="chevron" /></summary>
        <p>
          No. Avoiding an activity or seeming withdrawn can have several causes. If you’re worried,
          check in privately and listen. You can ask a qualified professional for guidance without drawing a conclusion.
        </p>
      </details>
      <details>
        <summary>What can I say if someone tells me they were harmed?<Icon name="chevron" /></summary>
        <p>
          Try “I’m glad you told me. I take this seriously, and it wasn’t your fault.”
          Give them time to speak. Offer to help them find support when they are ready.
        </p>
      </details>
      <details>
        <summary>Are the profiles on the Alertly map real?<Icon name="chevron" /></summary>
        <p>
          The profiles are fictional. A demo alert means a profile entered the selected radius
          along the simulated route. It tells you nothing about the safety of a real location.
        </p>
      </details>
      <details>
        <summary>Where can I find support?<Icon name="chevron" /></summary>
        <p>Resources lists SOS lines and safety guides for you or someone you’re supporting.</p>
        <Button onClick={onOpenResources}>Open Resources</Button>
      </details>
    </div>
  )
}

const SECTIONS = [
  { id: 'identify', title: 'How to Identify', Content: Identify },
  { id: 'respond', title: 'How to Respond', Content: Respond },
  { id: 'prevent', title: 'How to Prevent', Content: Prevent },
  { id: 'faq', title: 'Frequently Asked Questions', Content: Questions },
]

export default function EducationPage({ onOpenResources }) {
  const [section, setSection] = useState(SECTIONS[0])
  const { id, title, Content } = section

  return (
    <main className={`${styles.page} ${styles.education}`}>
      <header className={styles.intro}>
        <h1>Education</h1>
        <p>Practical guidance on recognising possible signs of sexual abuse, supporting someone who speaks up and making it easier to ask for help.</p>
      </header>

      <div className={styles.choices} role="group" aria-label="Education sections">
        {SECTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            data-section={option.id}
            aria-pressed={section === option}
            aria-controls="education-section"
            onClick={() => setSection(option)}
          >
            {option.title}
          </button>
        ))}
      </div>

      <section
        id="education-section"
        className={styles.lesson}
        data-section={id}
        aria-labelledby="education-heading"
      >
        <h2 id="education-heading">{title}</h2>
        <Content onOpenResources={onOpenResources} />
      </section>
    </main>
  )
}
