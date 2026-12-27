import { useEffect, useImperativeHandle, useRef, useState } from 'react'
import { Icon } from '../../components/ui/Icon.jsx'
import { formatTelHref } from '../settings/contact.js'
import { POLICE_NUMBER } from './constants.js'
import './safety-panel.css'

function SafetyOption({ icon, label, detail, urgent = false, ...props }) {
  const Tag = props.href ? 'a' : 'button'

  return (
    <Tag
      className={`safety-option${urgent ? ' safety-option--urgent' : ''}`}
      type={Tag === 'button' ? 'button' : undefined}
      {...props}
    >
      <span className="safety-option__icon">
        <Icon name={icon} />
      </span>
      <span className="safety-option__text">
        <strong>{label}</strong>
        <small>{detail}</small>
      </span>
    </Tag>
  )
}

export default function SafetyPanel({
  emergencyContact,
  onOpenSettings,
  onOpenSosLines,
  onOpenSupport,
  supportLabel = 'Open Silent Support',
  supportDetail = 'Can’t speak? Type instead. Demo only, not an emergency service.',
  triggerRef,
}) {
  const [open, setOpen] = useState(false)
  const panelRef = useRef(null)

  useImperativeHandle(triggerRef, () => ({
    open() {
      setOpen(true)
      panelRef.current?.querySelector('summary')?.focus()
    },
  }), [])

  useEffect(() => {
    if (!open) return undefined

    function handleKeyDown(event) {
      if (event.key !== 'Escape') return
      setOpen(false)
      panelRef.current?.querySelector('summary')?.focus()
    }

    function handlePointerDown(event) {
      if (!panelRef.current?.contains(event.target)) setOpen(false)
    }

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('pointerdown', handlePointerDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('pointerdown', handlePointerDown)
    }
  }, [open])

  function closeAnd(action) {
    setOpen(false)
    action()
  }

  return (
    <details
      ref={panelRef}
      className="safety-panel"
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary>Feeling Unsafe?</summary>

      <div className="safety-panel__content">
        <h2>Get help now</h2>

        <ul className="safety-options">
          {(emergencyContact || onOpenSettings) && <li>
            {emergencyContact ? (
              <SafetyOption
                icon="user"
                label="Call Emergency Contact"
                detail={`${emergencyContact.name} · ${emergencyContact.phone}`}
                href={formatTelHref(emergencyContact.phone)}
                onClick={() => setOpen(false)}
              />
            ) : (
              <SafetyOption
                icon="user"
                label="Call Emergency Contact"
                detail="No contact saved yet. Add one in Settings."
                onClick={() => closeAnd(onOpenSettings)}
              />
            )}
          </li>}

          <li>
            <SafetyOption
              icon="phone"
              label="Call Police"
              detail={`Emergency number ${POLICE_NUMBER}`}
              href={`tel:${POLICE_NUMBER}`}
              urgent
              onClick={() => setOpen(false)}
            />
          </li>

          <li>
            <SafetyOption
              icon="lifebuoy"
              label="Call SOS Line"
              detail="Open SOS helplines in Resources"
              onClick={() => closeAnd(onOpenSosLines)}
            />
          </li>

          <li>
            <SafetyOption
              icon="message"
              label={supportLabel}
              detail={supportDetail}
              onClick={() => closeAnd(onOpenSupport)}
            />
          </li>
        </ul>
      </div>
    </details>
  )
}
