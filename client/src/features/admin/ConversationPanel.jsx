import { Button } from '../../components/ui/Button'
import { MessageList } from '../silent-support/MessageList'
import ConversationStatus from './ConversationStatus.jsx'

export default function ConversationPanel({
  selected, messages, message, setMessage, loading, isMine, canTakeOver,
  acceptConversation, sendMessage, requestLocation, endConversation,
}) {
  return (
    <div className="conversation-panel">
      {!selected ? (
        <p>Select a conversation to open it.</p>
      ) : (
        <>
          <h3>{selected.userName || 'User conversation'}</h3>

          <ConversationStatus status={selected.status}>
            {selected.status === 'connected' && (
              isMine ? ' · assigned to you' : ` · assigned to ${selected.operator?.name || 'another operator'}`
            )}
          </ConversationStatus>

          <div className="conversation-messages">
            <MessageList
              messages={messages}
              typing={false}
              operatorName={selected.userName || 'User'}
              visible={true}
            />
          </div>

          {canTakeOver && (
            <p>{selected.operator?.name || 'The assigned operator'} is offline. You can take over this chat.</p>
          )}

          {(selected.status === 'waiting' || canTakeOver) && (
            <Button
              variant="primary"
              disabled={loading}
              onClick={acceptConversation}
            >
              {canTakeOver ? 'Take over conversation' : 'Accept conversation'}
            </Button>
          )}

          {selected.status === 'connected' && isMine && (
            <>
              <form className="conversation-reply" onSubmit={sendMessage}>
                <input
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Write a reply..."
                  aria-label="Your reply"
                  maxLength={2000}
                />

                <Button
                  type="submit"
                  variant="primary"
                  disabled={loading || !message.trim()}
                >
                  Send
                </Button>
              </form>

              <div className="conversation-actions">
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
  )
}
