import { useId, useLayoutEffect, useRef } from 'react'
import { Button } from './ui/Button.jsx'
import { ButtonRow } from './ui/ButtonRow.jsx'
import styles from './ConfirmDialog.module.css'

/** Yes / No question. Focus starts on the safe answer, and Escape counts as "no". */
export default function ConfirmDialog({ title, text, confirmLabel, cancelLabel = 'Cancel', busy, error, onConfirm, onCancel }) {
  const dialogRef = useRef(null)
  const cancelRef = useRef(null)
  const id = useId()

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    cancelRef.current.focus()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-text`}
      onCancel={(event) => {
        event.preventDefault()
        onCancel()
      }}
    >
      <h2 id={`${id}-title`}>{title}</h2>
      <p id={`${id}-text`}>{text}</p>
      {error && <p className={styles.error} role="alert">{error}</p>}
      <ButtonRow>
        <Button variant="primary" disabled={busy} onClick={onConfirm}>{confirmLabel}</Button>
        <Button ref={cancelRef} onClick={onCancel}>{cancelLabel}</Button>
      </ButtonRow>
    </dialog>
  )
}
