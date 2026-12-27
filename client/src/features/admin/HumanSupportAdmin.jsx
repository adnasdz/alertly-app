import { useRef, useState } from 'react'
import { adminRequest } from './adminApi.js'
import ConversationList from './ConversationList.jsx'
import ConversationPanel from './ConversationPanel.jsx'
import { useConversationPolling } from './useConversationPolling.js'
import './human-support-admin.css'

const API = '/admin/conversations'

export default function HumanSupportAdmin({ user }) {
  const [conversations, setConversations] = useState([])
  const [selected, setSelected] = useState(null)
  const [messages, setMessages] = useState([])
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const lastMessageId = useRef(0)
  const selectedId = useRef(null)

  async function loadConversations() {
    try {
      const data = await adminRequest(API)
      setConversations(data.conversations || [])
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }

  function formatMessages(items, conversation = selected) {
    return items.map((item) => ({
      id: item.id,
      from: item.sender === 'user'
        ? 'operator'
        : item.sender === 'operator'
          ? 'user'
          : 'system',
      text: item.message,
      author: item.sender === 'user'
        ? conversation?.userName || 'User'
        : conversation?.operator?.name || user?.name || 'You',
      sentAt: new Date(
        item.sentAt?.endsWith('Z') ? item.sentAt : `${item.sentAt}Z`
      ),
    }))
  }

  async function loadMessages(id) {
    try {
      const data = await adminRequest(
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
                operatorId: data.operatorId,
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
      const data = await adminRequest(`${API}/${conversation.id}`)

      if (selectedId.current !== conversation.id) return

      setSelected(data)
      setMessages(formatMessages(data.messages || [], data))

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
      const data = await adminRequest(`${API}/${selected.id}/accept`, {
        method: 'POST',
      })

      setSelected(data)
      setMessages(formatMessages(data.messages || [], data))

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
      await adminRequest(`${API}/${selected.id}/messages`, {
        method: 'POST',
        body: { text: cleanMessage },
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
      await adminRequest(`${API}/${selected.id}/location-request`, { method: 'POST' })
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
      await adminRequest(`${API}/${selected.id}/end`, {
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

  useConversationPolling(selected?.id, loadConversations, loadMessages)

  const listItem = conversations.find((item) => item.id === selected?.id)
  const isMine = selected?.operatorId === user?.id
  const canTakeOver = selected?.status === 'connected' && !isMine && listItem?.canOpen

  return (
    <section className="human-support-admin">
      <h2>Human Support</h2>
      <p>
        Demo chats with the project team. Users see “available” while this tab is open,
        so close it when nobody can answer.
      </p>

      {error && (
        <p role="alert" className="admin-error">
          {error}
        </p>
      )}

      <div className="admin-support">
        <ConversationList
          conversations={conversations}
          selected={selected}
          user={user}
          openConversation={openConversation}
        />
        <ConversationPanel
          selected={selected}
          messages={messages}
          message={message}
          setMessage={setMessage}
          loading={loading}
          isMine={isMine}
          canTakeOver={canTakeOver}
          acceptConversation={acceptConversation}
          sendMessage={sendMessage}
          requestLocation={requestLocation}
          endConversation={endConversation}
        />
      </div>
    </section>
  )
}
