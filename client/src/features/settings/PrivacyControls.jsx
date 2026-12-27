import { useState } from 'react'
import ConfirmDialog from '../../components/ConfirmDialog.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { ButtonRow } from '../../components/ui/ButtonRow.jsx'
import { StatusMessage } from '../../components/ui/StatusMessage.jsx'
import { TextField } from '../../components/ui/TextField.jsx'

async function sendDelete(url, body) {
  const response = await fetch(url, {
    method: 'DELETE',
    credentials: 'include',
    ...(body && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || 'The server is not responding. Try again in a moment.')
  return data
}

export function PrivacyControls({ onOpenPrivacy, onAccountDeleted }) {
  const [dialog, setDialog] = useState(null)
  const [password, setPassword] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState({ message: '' })

  async function run(action) {
    setBusy(true)
    setStatus({ message: '' })
    try {
      await action()
    } catch (failure) {
      setStatus({ message: failure.message, type: 'bad' })
    } finally {
      setBusy(false)
      setDialog(null)
    }
  }

  const deleteChats = () => run(async () => {
    const { deleted } = await sendDelete('/api/conversations')
    setStatus({
      message: deleted ? `Deleted ${deleted} finished ${deleted === 1 ? 'chat' : 'chats'}.` : 'There were no finished chats to delete.',
      type: 'good',
    })
  })

  const deleteAccount = () => run(async () => {
    await sendDelete('/api/auth/account', { password })
    onAccountDeleted()
  })

  function submitPassword(event) {
    event.preventDefault()
    if (!password) return setError('Enter your password.')
    setError('')
    setDialog('account')
  }

  return (
    <>
      {password === null ? (
        <ButtonRow>
          <Button onClick={onOpenPrivacy}>Read the privacy page</Button>
          <Button icon="trash" onClick={() => setDialog('chats')}>Delete my finished chats</Button>
          <Button variant="danger" icon="trash" onClick={() => {
            setStatus({ message: '' })
            setPassword('')
          }}>Delete my account</Button>
        </ButtonRow>
      ) : (
        <form onSubmit={submitPassword} noValidate>
          <TextField
            label="Enter your password to delete your account"
            type="password"
            autoComplete="current-password"
            autoFocus
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={error}
          />
          <ButtonRow>
            <Button variant="danger" type="submit">Continue</Button>
            <Button onClick={() => {
              setError('')
              setPassword(null)
            }}>Keep my account</Button>
          </ButtonRow>
        </form>
      )}

      <StatusMessage message={status.message} type={status.type} />

      {dialog === 'chats' && (
        <ConfirmDialog
          title="Delete your finished chats?"
          text="All finished Human Support chats, including any location in them, are removed from the server. An open chat stays."
          confirmLabel="Yes, delete"
          busy={busy}
          onConfirm={deleteChats}
          onCancel={() => setDialog(null)}
        />
      )}
      {dialog === 'account' && (
        <ConfirmDialog
          title="Delete your account?"
          text="Your account, chats and activity are removed from the server, and your contact and checklist from this device. This cannot be undone."
          confirmLabel="Yes, delete my account"
          cancelLabel="Keep my account"
          busy={busy}
          onConfirm={deleteAccount}
          onCancel={() => setDialog(null)}
        />
      )}
    </>
  )
}
