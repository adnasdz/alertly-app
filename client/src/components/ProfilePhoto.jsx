import { useRef } from 'react'
import './profile-photo.css'

export default function ProfilePhoto({ src, name, className }) {
  const dialog = useRef(null)

  return (
    <>
      <button
        type="button"
        className={`profile-photo-trigger ${className}`}
        aria-label={`Enlarge photo of ${name}`}
        aria-haspopup="dialog"
        onClick={() => dialog.current.showModal()}
      >
        <img src={src} alt="" />
      </button>
      <dialog
        className="profile-photo-viewer"
        ref={dialog}
        aria-label={`Photo of ${name}`}
        onKeyDown={event => {
          // Let Escape dismiss only the photo, keeping the profile open.
          if (event.key === 'Escape') event.stopPropagation()
        }}
        onClick={event => {
          if (event.target === event.currentTarget) dialog.current.close()
        }}
      >
        <img src={src} alt={name} />
        <button type="button" aria-label="Close photo" onClick={() => dialog.current.close()}>
          ×
        </button>
      </dialog>
    </>
  )
}
