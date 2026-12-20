
import { useEffect, useRef, useState } from 'react'
import { Button } from '../../components/ui/Button'
import { MessageList } from '../silent-support/MessageList'

const API = '/api/admin/conversations'

export default function HumanSupportAdmin({ user }) {
  const [conversations, setConversations] = useState([])
  const [selected, setSelected] = useState(null)
  const [messages, setMessages] = useState([])
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const lastMessageId = useRef(0)
  const selectedId = useRef(null)

  async function request(url, options = {}) {
    const response = await fetch(url, {
      credentials: 'include',
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    })

    const data = await response.json().catch(() => ({}))

    if (!response.ok) {
      throw new Error(data.error || 'Request failed.')
    }

    return data
  }

  async function loadConversations() {
    try {
      const data = await request(API)
      setConversations(data.conversations || [])
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }

  function formatMessages(items) {
    return items.map((item) => ({
      id: item.id,
      from: item.sender === 'user'
        ? 'operator'
        : item.sender === 'operator'
          ? 'user'
          : 'system',
      text: item.message,
      author: item.sender === 'user'
        ? selected?.userName || 'User'
        : user?.name || 'You',
      sentAt: new Date(
        item.sentAt?.endsWith('Z') ? item.sentAt : `${item.sentAt}Z`
      ),
    }))
  }

  async function loadMessages(id) {
    try {
      const data = await request(
        `${API}/${id}?after=${lastMessageId.current}`
      )

      if (selectedId.current !== id) return

      if (data.status) {
        setSelected((previous) =>
          previous?.id === id
            ? {
                ...previous,
                status: data.status,
                operator: data.operator,
              }
            : previous
        )
      }

      if (data.messages?.length) {
        setMessages((previous) => [
          ...previous,
          ...formatMessages(data.messages),
        ])

        lastMessageId.current = Math.max(
          lastMessageId.current,
          ...data.messages.map((item) => item.id)
        )
      }
    } catch (err) {
      setError(err.message)
    }
  }

  async function openConversation(conversation) {
    selectedId.current = conversation.id
    lastMessageId.current = 0

    setSelected(conversation)
    setMessages([])
    setMessage('')
    setError('')

    try {
      const data = await request(`${API}/${conversation.id}`)

      if (selectedId.current !== conversation.id) return

      setSelected(data)
      setMessages(formatMessages(data.messages || []))

      lastMessageId.current = Math.max(
        0,
        ...(data.messages || []).map((item) => item.id)
      )
    } catch (err) {
      setError(err.message)
    }
  }

  async function acceptConversation() {
    if (!selected) return

    setLoading(true)
    setError('')

    try {
      const data = await request(`${API}/${selected.id}/accept`, {
        method: 'POST',
      })

      setSelected(data)
      setMessages(formatMessages(data.messages || []))

      lastMessageId.current = Math.max(
        0,
        ...(data.messages || []).map((item) => item.id)
      )

      await loadConversations()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function sendMessage(event) {
    event.preventDefault()

    const cleanMessage = message.trim()
    if (!cleanMessage || !selected) return

    setLoading(true)
    setError('')

    try {
      await request(`${API}/${selected.id}/messages`, {
        method: 'POST',
        body: JSON.stringify({ text: cleanMessage }),
      })

      setMessage('')
      await loadMessages(selected.id)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function requestLocation() {
    if (!selected) return

    setLoading(true)
    setError('')

    try {
      await request(`${API}/${selected.id}/location-request`, { method: 'POST' })
      await loadMessages(selected.id)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function endConversation() {
    if (!selected) return

    setLoading(true)
    setError('')

    try {
      await request(`${API}/${selected.id}/end`, {
        method: 'POST',
      })

      setSelected((previous) =>
        previous ? { ...previous, status: 'ended' } : previous
      )

      await loadMessages(selected.id)
      await loadConversations()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadConversations()

    const interval = setInterval(loadConversations, 2000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (!selected?.id) return

    const id = selected.id
    const interval = setInterval(() => loadMessages(id), 2000)

    return () => clearInterval(interval)
  }, [selected?.id])

  const statusLabel = (status) => {
    if (status === 'waiting') return 'Waiting'
    if (status === 'connected') return 'Connected'
    return 'Ended'
  }

  return (
    <section className="human-support-admin">
      <h2>Human Support</h2>
      <p>Manage conversations with users requesting silent support.</p>

      {error && (
        <p role="alert" style={{ color: '#dc2626' }}>
          {error}
        </p>
      )}

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(220px, 1fr) 2fr',
        gap: '20px',
        marginTop: '20px',
      }}>
        <div>
          <h3>Conversations</h3>

          {conversations.length === 0 && (
            <p>No support requests yet.</p>
          )}

          {conversations.map((conversation) => (
            <button
              key={conversation.id}
              type="button"
              onClick={() => openConversation(conversation)}
              style={{
                display: 'block',
                width: '100%',
                textAlign: 'left',
                padding: '14px',
                marginBottom: '10px',
                borderRadius: '8px',
                border: selected?.id === conversation.id
                  ? '2px solid var(--accent)'
                  : '1px solid var(--border)',
                background: 'var(--bg)',
                color: 'var(--text)',
                cursor: 'pointer',
              }}
            >
              <strong>{conversation.userName || 'User'}</strong>
              <br />
              <small>{conversation.userEmail}</small>
              <br />

              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                  marginTop: '6px',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: 'var(--text)',
                }}
              >
                <span
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background:
                      conversation.status === 'connected'
                        ? '#6ee7b7'
                        : conversation.status === 'waiting'
                          ? '#9ca3af'
                          : '#6b7280',
                    animation:
                      conversation.status === 'waiting'
                        ? 'waitingPulse 1.5s infinite'
                        : 'none',
                  }}
                />
                {statusLabel(conversation.status)}
              </span>
            </button>
          ))}
        </div>

        <div style={{
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-md)',
          padding: '18px',
          minHeight: '350px',
          display: 'flex',
          flexDirection: 'column',
          background: 'var(--bg)',
          color: 'var(--text)',
        }}>
          {!selected ? (
            <p>Select a conversation to open it.</p>
          ) : (
            <>
              <h3>{selected.userName || 'User conversation'}</h3>

              {/* Status indicator */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '14px',
                  fontSize: '14px',
                  fontWeight: 600,
                  color: 'var(--text)',
                }}
              >
                <span
                  style={{
                    width: '9px',
                    height: '9px',
                    minWidth: '9px',
                    borderRadius: '50%',
                    background:
                      selected.status === 'connected'
                        ? '#6ee7b7'
                        : selected.status === 'waiting'
                          ? '#9ca3af'
                          : '#6b7280',
                    boxShadow:
                      selected.status === 'connected'
                        ? '0 0 8px rgba(110, 231, 183, 0.5)'
                        : 'none',
                    animation:
                      selected.status === 'waiting'
                        ? 'waitingPulse 1.5s infinite'
                        : 'none',
                  }}
                />

                {selected.status === 'connected'
                  ? `Connected with ${selected.userName || 'User'}`
                  : selected.status === 'waiting'
                    ? 'Waiting'
                    : 'Ended'}
              </div>

              <div style={{
                height: '300px',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                marginBottom: '15px',
              }}>
                <MessageList
                  messages={messages}
                  typing={false}
                  operatorName={selected.userName || 'User'}
                  visible={true}
                />
              </div>

              {selected.status === 'waiting' && (
                <Button
                  variant="primary"
                  disabled={loading}
                  onClick={acceptConversation}
                >
                  Accept conversation
                </Button>
              )}

              {selected.status === 'connected' && (
                <>
                  <form
                    onSubmit={sendMessage}
                    style={{
                      display: 'flex',
                      gap: '8px',
                    }}
                  >
                    <input
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      placeholder="Write a reply..."
                      maxLength={2000}
                      style={{
                        flex: 1,
                        minWidth: 0,
                        padding: '12px',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border)',
                        background: 'var(--bg)',
                        color: 'var(--text)',
                      }}
                    />

                    <Button
                      type="submit"
                      variant="primary"
                      disabled={loading || !message.trim()}
                    >
                      Send
                    </Button>
                  </form>

                  <div style={{ marginTop: '12px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <Button disabled={loading} onClick={requestLocation}>
                      Request location
                    </Button>
                    <Button
                      variant="danger"
                      disabled={loading}
                      onClick={endConversation}
                    >
                      End conversation
                    </Button>
                  </div>
                </>
              )}

              {selected.status === 'ended' && (
                <p>This conversation has ended.</p>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  )
}
