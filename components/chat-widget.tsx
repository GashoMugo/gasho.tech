"use client"

/*
 * Website chat widget with scripted answers (lib/chat-replies.ts). It makes no network calls.
 * Messages are rendered as text, never as HTML.
 */

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { MessageCircle, X, Send, Bot, User, Sparkles } from "lucide-react"
import { CHAT_SUGGESTIONS, WELCOME_REPLY, getChatReply, type ChatReply } from "@/lib/chat-replies"

interface Message {
  id: number
  sender: "user" | "bot"
  reply: ChatReply
  time: string
}

const linkClass =
  "inline-block rounded-full border border-[#16a085]/40 px-3 py-1.5 text-xs font-semibold text-[#0b6b57] hover:bg-[#1abc9c]/10 dark:text-[#5fe3c8] transition-colors"

function getTime(): string {
  return new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
}

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [typing, setTyping] = useState(false)
  const [announcement, setAnnouncement] = useState<{ id: number; reply: ChatReply } | null>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const widgetRef = useRef<HTMLDivElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const nextId = useRef(0)
  const replyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const add = useCallback((sender: Message["sender"], reply: ChatReply) => {
    const id = nextId.current++
    setMessages((prev) => [...prev, { id, sender, reply, time: getTime() }])
    if (sender === "bot") setAnnouncement({ id, reply })
  }, [])

  // The chat button only exists while the window is closed, so focus it after the next render.
  const closeAndFocus = useCallback(() => {
    setIsOpen(false)
    setTimeout(() => toggleRef.current?.focus(), 0)
  }, [])

  useEffect(() => () => clearTimeout(replyTimer.current), [])

  // Closing forgets what was read out, so reopening reads only a reply that came in meanwhile.
  useEffect(() => {
    if (!isOpen) return
    return () => setAnnouncement(null)
  }, [isOpen])

  // Scrolls the message list only, so the page behind the widget never moves.
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" })
  }, [messages, typing, isOpen])

  useEffect(() => {
    if (!isOpen) return
    const timer = setTimeout(() => inputRef.current?.focus(), 300)
    return () => clearTimeout(timer)
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    function onClickOutside(e: MouseEvent) {
      // composedPath still holds a button that React removed while handling this click.
      if (widgetRef.current && !e.composedPath().includes(widgetRef.current)) setIsOpen(false)
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") closeAndFocus()
    }
    document.addEventListener("click", onClickOutside)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("click", onClickOutside)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [isOpen, closeAndFocus])

  const open = () => {
    setIsOpen(true)
    if (messages.length === 0) add("bot", WELCOME_REPLY)
  }

  const send = (value: string) => {
    const text = value.trim()
    if (!text || typing) return
    add("user", { text })
    setInput("")
    setTyping(true)
    replyTimer.current = setTimeout(() => {
      add("bot", getChatReply(text))
      setTyping(false)
    }, 800)
  }

  return (
    <div ref={widgetRef} className="fixed bottom-6 right-6 z-[10000]">
      {/* Screen readers only announce changes to a live region that already exists, so this stays mounted. */}
      <div aria-live="polite" className="sr-only">
        {isOpen && announcement && (
          <div key={announcement.id}>
            <p>Assistant: {announcement.reply.title}</p>
            <p>{announcement.reply.text}</p>
            {announcement.reply.bullets?.map((bullet) => <p key={bullet}>{bullet}</p>)}
            {announcement.reply.links && <p>Links: {announcement.reply.links.map(({ label }) => label).join(", ")}</p>}
          </div>
        )}
      </div>

      {/* Chat toggle button */}
      {!isOpen && (
        <button
          ref={toggleRef}
          type="button"
          onClick={open}
          className="relative w-14 h-14 rounded-full bg-gradient-to-br from-[#0e7c67] to-[#0b6b57] text-white flex items-center justify-center cursor-pointer
            shadow-lg shadow-[#1abc9c]/25 hover:shadow-xl hover:shadow-[#1abc9c]/40 hover:scale-110 active:scale-95
            transition-all duration-300 ease-out group"
          aria-label="Open chat"
        >
          <MessageCircle className="w-6 h-6 group-hover:scale-110 transition-transform duration-200" />
          {/* Notification dot, until the chat has been opened once */}
          {messages.length === 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-red-500 rounded-full border-2 border-white dark:border-[#1a1a1a] animate-pulse" />
          )}
        </button>
      )}

      {/* Chat window */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="GashoTech chat"
          className="absolute bottom-0 right-0 w-[340px] max-w-[calc(100vw-3rem)] sm:w-[380px] h-[520px] max-h-[calc(100dvh-6rem)] flex flex-col overflow-hidden rounded-2xl
            bg-white dark:bg-[#1e1e1e]
            border border-gray-200/80 dark:border-gray-700/60
            shadow-2xl shadow-black/10 dark:shadow-black/40"
          style={{ animation: "chatSlideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)" }}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-[#0e7c67] to-[#0b6b57] text-white px-5 py-4 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
                <Sparkles className="w-4.5 h-4.5" />
              </div>
              <div>
                <p className="font-semibold text-sm tracking-normal leading-tight">GashoTech Assistant</p>
                <p className="text-[11px] text-white mt-0.5">
                  Automated answers
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={closeAndFocus}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
              aria-label="Close chat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div ref={listRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50/80 dark:bg-[#141414]">
            {messages.map(({ id, sender, reply, time }) => (
              <div key={id} className={`flex gap-2 ${sender === "bot" ? "" : "flex-row-reverse"}`}>
                {/* Avatar */}
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                    sender === "bot" ? "bg-[#1abc9c]/15 dark:bg-[#1abc9c]/20" : "bg-gray-200 dark:bg-gray-700"
                  }`}
                >
                  {sender === "bot" ? (
                    <Bot className="w-3.5 h-3.5 text-[#1abc9c]" />
                  ) : (
                    <User className="w-3.5 h-3.5 text-gray-500 dark:text-gray-400" />
                  )}
                </div>
                {/* Bubble */}
                <div className="flex flex-col max-w-[78%]">
                  <div
                    className={`px-3.5 py-2.5 text-sm leading-relaxed break-words ${
                      sender === "bot"
                        ? "bg-white dark:bg-[#2a2a2a] text-gray-800 dark:text-gray-100 rounded-2xl rounded-tl-md shadow-sm border border-gray-100 dark:border-gray-700/60"
                        : "bg-[#0e7c67] text-white rounded-2xl rounded-tr-md shadow-sm"
                    }`}
                  >
                    <span className="sr-only">{sender === "bot" ? "Assistant: " : "You: "}</span>
                    {reply.title && <p className="font-bold mb-1.5">{reply.title}</p>}
                    <p>{reply.text}</p>
                    {reply.bullets && (
                      <ul className="mt-1.5 list-disc space-y-0.5 pl-4">
                        {reply.bullets.map((bullet) => (
                          <li key={bullet}>{bullet}</li>
                        ))}
                      </ul>
                    )}
                    {reply.links && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {reply.links.map(({ label, href }) =>
                          href.startsWith("/") ? (
                            <Link key={href} href={href} onClick={() => setIsOpen(false)} className={linkClass}>
                              {label}
                            </Link>
                          ) : (
                            <a key={href} href={href} className={linkClass}>
                              {label}
                            </a>
                          ),
                        )}
                      </div>
                    )}
                  </div>
                  <span
                    className={`text-[10px] text-gray-500 dark:text-gray-400 mt-1 px-1 ${
                      sender === "user" ? "text-right" : ""
                    }`}
                  >
                    {time}
                  </span>
                </div>
              </div>
            ))}

            {typing && (
              <div className="flex gap-2">
                <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 bg-[#1abc9c]/15 dark:bg-[#1abc9c]/20">
                  <Bot className="w-3.5 h-3.5 text-[#1abc9c]" />
                </div>
                <div className="flex items-center gap-1.5 px-4 py-3 rounded-2xl rounded-tl-md bg-white dark:bg-[#2a2a2a] shadow-sm border border-gray-100 dark:border-gray-700/60">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="w-2 h-2 rounded-full bg-[#1abc9c]/60 animate-bounce"
                      style={{ animationDelay: `${i * 0.15}s` }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Suggestions, only next to the welcome message */}
          {messages.length <= 1 && !typing && (
            <div className="px-4 pb-2 pt-1 flex flex-wrap gap-1.5 shrink-0 [@media(max-height:500px)]:flex-nowrap [@media(max-height:500px)]:overflow-x-auto border-t border-gray-100 dark:border-gray-800">
              {CHAT_SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => send(suggestion)}
                  className="shrink-0 text-xs px-3 py-1.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-[#0e7c67] hover:text-white dark:hover:bg-[#0e7c67] dark:hover:text-white transition-colors border border-gray-200 dark:border-gray-700"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              send(input)
            }}
            className="p-3 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1e1e1e] shrink-0"
          >
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={300}
                aria-label="Your question"
                placeholder="Ask me anything..."
                className="min-w-0 flex-1 px-4 py-2.5 rounded-full bg-gray-100 dark:bg-gray-800 border border-transparent text-base sm:text-sm text-gray-800 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 outline-none focus:border-[#1abc9c]/40 focus:ring-2 focus:ring-[#1abc9c]/20 transition-all duration-200"
              />
              <button
                type="submit"
                disabled={!input.trim() || typing}
                className="w-10 h-10 rounded-full bg-[#0e7c67] hover:bg-[#0b6b57] hover:scale-110 active:scale-95 disabled:bg-gray-300 dark:disabled:bg-gray-700 text-white flex items-center justify-center transition-all duration-200 shrink-0 disabled:cursor-not-allowed disabled:hover:scale-100"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
