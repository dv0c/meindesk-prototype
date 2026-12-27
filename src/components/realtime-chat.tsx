'use client'

import { cn } from '@/lib/utils'
import { getMessages, resolveChatRoom, sendMessage } from '@/lib/actions/chat-actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Send } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

export type ChatMessage = {
  id: string
  content: string
  createdAt: string
  user: { name: string; id?: string }
}

const empty: ChatMessage[] = []

interface RealtimeChatProps {
  roomName: string
  username: string
  onMessage?: (messages: ChatMessage[]) => void
  messages?: ChatMessage[]
}

/**
 * Realtime chat component
 * @param roomName - The name of the room to join. Each room is a unique chat.
 * @param username - The username of the user
 * @param onMessage - The callback function to handle the messages. Useful if you want to store the messages in a database.
 * @param messages - The messages to display in the chat. Useful if you want to display messages from a database.
 * @returns The chat component
 */
export function RealtimeChat(props: RealtimeChatProps) {
  return <ChatRoom key={props.roomName} {...props} />
}

const ChatRoom = ({
  roomName,
  username,
  onMessage,
  messages: initialMessages = empty,
}: RealtimeChatProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const [room, setRoom] = useState<Awaited<ReturnType<typeof resolveChatRoom>>>(null)
  const [realtimeMessages, setMessages] = useState<ChatMessage[]>(empty)
  const [newMessage, setNewMessage] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const isConnected = !!room && !sending

  useEffect(() => {
    let closed = false
    let timer: ReturnType<typeof setTimeout>
    async function refresh() {
      try {
        const channel = await resolveChatRoom(roomName)
        if (closed) return
        setRoom(channel)
        if (!channel) {
          setMessages(empty)
          setError('Channel unavailable. Check your access or use a channel ID.')
          return
        }
        const rows = await getMessages(channel.siteId, channel.id)
        if (closed) return
        const next = rows.map(({ id, content, createdAt, user }) => ({
          id,
          content,
          createdAt: createdAt.toISOString(),
          user: { id: user.id, name: user.name },
        }))
        setMessages((previous) =>
          JSON.stringify(previous) === JSON.stringify(next) ? previous : next,
        )
      } catch {
        if (!closed) setRoom(null)
      } finally {
        if (!closed) timer = setTimeout(refresh, 3000)
      }
    }
    refresh()
    return () => {
      closed = true
      clearTimeout(timer)
    }
  }, [roomName])

  // Merge realtime messages with initial messages
  const allMessages = useMemo(() => {
    const mergedMessages = [...initialMessages, ...realtimeMessages]
    // Remove duplicates based on message id
    const uniqueMessages = mergedMessages.filter(
      (message, index, self) => index === self.findIndex((m) => m.id === message.id),
    )
    // Sort by creation date
    const sortedMessages = uniqueMessages.sort((a, b) => a.createdAt.localeCompare(b.createdAt))

    return sortedMessages
  }, [initialMessages, realtimeMessages])

  useEffect(() => {
    if (onMessage) {
      onMessage(allMessages)
    }
  }, [allMessages, onMessage])

  useEffect(() => {
    const view = containerRef.current
    if (view) view.scrollTop = view.scrollHeight
  }, [allMessages.at(-1)?.id])

  const handleSendMessage = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      if (!room || sending || !newMessage.trim()) return
      setSending(true)
      setError('')
      try {
        const result = await sendMessage(room.siteId, newMessage.trim(), room.id)
        if (!result.message) {
          setError(result.error || 'Could not send message.')
          return
        }
        const { id, content, createdAt, user } = result.message
        setMessages((previous) =>
          previous.some((m) => m.id === id)
            ? previous
            : [
                ...previous,
                {
                  id,
                  content,
                  createdAt: createdAt.toISOString(),
                  user: { id: user.id, name: user.name },
                },
              ],
        )
        setNewMessage('')
      } catch {
        setError('Could not send message. Try again.')
      } finally {
        setSending(false)
      }
    },
    [room, sending, newMessage],
  )

  return (
    <div className="flex flex-col h-full w-full bg-background text-foreground antialiased">
      {/* Messages */}
      <div ref={containerRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {allMessages.length === 0 ? (
          <div className="text-center text-sm text-muted-foreground">
            No messages yet. Start the conversation!
          </div>
        ) : null}
        <div className="space-y-1">
          {allMessages.map((message, index) => {
            const prevMessage = index > 0 ? allMessages[index - 1] : null
            const showHeader = !prevMessage || prevMessage.user.name !== message.user.name

            return (
              <div
                key={message.id}
                className="animate-in fade-in slide-in-from-bottom-4 duration-300"
              >
                <div
                  className={cn(
                    'flex flex-col gap-1',
                    message.user.name === username ? 'items-end' : 'items-start',
                  )}
                >
                  {showHeader && <strong className="text-xs">{message.user.name}</strong>}
                  <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-xl bg-muted px-3 py-2 text-sm">
                    {message.content}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {error && (
        <p role="alert" className="px-4 text-sm text-destructive">
          {error}
        </p>
      )}
      <form onSubmit={handleSendMessage} className="flex w-full gap-2 border-t border-border p-4">
        <Input
          className={cn(
            'rounded-full bg-background text-sm transition-all duration-300',
            isConnected && newMessage.trim() ? 'w-[calc(100%-36px)]' : 'w-full',
          )}
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type a message..."
          disabled={!isConnected}
        />
        {isConnected && newMessage.trim() && (
          <Button
            className="aspect-square rounded-full animate-in fade-in slide-in-from-right-4 duration-300"
            aria-label="Send message"
            type="submit"
            disabled={!isConnected}
          >
            <Send className="size-4" />
          </Button>
        )}
      </form>
    </div>
  )
}
