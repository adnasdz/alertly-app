export default function ConversationStatus({ status, children }) {
  const label = status === 'connected' ? 'Connected' : status === 'waiting' ? 'Waiting' : 'Ended'
  return (
    <span className="conversation-status" data-status={status}>
      <span className="conversation-status__dot" />
      {label}{children}
    </span>
  )
}
