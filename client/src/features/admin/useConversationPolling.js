import { useEffect, useEffectEvent } from 'react'

export function useConversationPolling(selectedId, loadConversations, loadMessages) {
  const refreshConversations = useEffectEvent(loadConversations)
  const refreshMessages = useEffectEvent(loadMessages)

  useEffect(() => {
    const refresh = () => refreshConversations()
    const first = setTimeout(refresh)
    const interval = setInterval(refresh, 2000)

    return () => {
      clearTimeout(first)
      clearInterval(interval)
    }
  }, [])

  useEffect(() => {
    if (!selectedId) return

    const interval = setInterval(() => refreshMessages(selectedId), 2000)

    return () => clearInterval(interval)
  }, [selectedId])
}
