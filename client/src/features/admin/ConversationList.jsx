import ConversationStatus from './ConversationStatus.jsx'

export default function ConversationList({ conversations, selected, user, openConversation }) {
  return (
    <div className="admin-support__list">
      <h3>Conversations</h3>

      {conversations.length === 0 && (
        <p>No support requests yet. New ones appear here automatically.</p>
      )}

      {conversations.map((conversation) => (
        <button
          key={conversation.id}
          type="button"
          disabled={!conversation.canOpen}
          aria-pressed={selected?.id === conversation.id}
          onClick={() => openConversation(conversation)}
          className="conversation-item"
        >
          <strong>{conversation.userName || 'User'}</strong>
          <br />
          <small>{conversation.userEmail}</small>
          <br />

          <ConversationStatus status={conversation.status} />
          {conversation.operator && (
            <>
              <br />
              <small>
                {conversation.operatorId === user?.id ? 'Assigned to you' : `Assigned to ${conversation.operator.name}`}
              </small>
            </>
          )}
        </button>
      ))}
    </div>
  )
}
