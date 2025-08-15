"use client"

import { useState, useEffect } from "react"
import { Card } from "../ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "../ui/imput"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Send, User, Code, Laptop, Home, Users, MessageCircle } from "lucide-react"
import { hiteshPersona } from "@/personas/hitesh"
import { piyushPersona } from "@/personas/piyush"
import Image from "next/image"

type GroupMessage = {
  id: string
  content: string
  sender: "user" | "hitesh" | "piyush"
  timestamp: Date
  isReply?: boolean
  replyTo?: string
}

const personas = {
  hitesh: hiteshPersona,
  piyush: piyushPersona,
}

interface DualMentorChatProps {
  onGoBackToHome: () => void
}

export default function DualMentorChat({ onGoBackToHome }: DualMentorChatProps) {
  const [groupMessages, setGroupMessages] = useState<GroupMessage[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  // Reset loading state when component mounts or when there are state changes
  useEffect(() => {
    setIsLoading(false)
  }, [])

  const handleSendMessage = async () => {
    if (!input.trim()) return

    const userMessage: GroupMessage = {
      id: Date.now().toString(),
      content: input,
      sender: "user",
      timestamp: new Date(),
    }

    setGroupMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    try {
      // First, get Hitesh's response
      const hiteshResponse = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: input,
          persona: "hitesh",
          systemPrompt: personas.hitesh.system_instruction,
        }),
      })

      const hiteshData = await hiteshResponse.json()

      const hiteshMessage: GroupMessage = {
        id: (Date.now() + 1).toString(),
        content: hiteshData.response,
        sender: "hitesh",
        timestamp: new Date(),
      }

      setGroupMessages((prev) => [...prev, hiteshMessage])

      // Then, get Piyush's response (including feedback on Hitesh's response)
      const piyushResponse = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `User asked: "${input}"\n\nHitesh Sir responded: "${hiteshData.response}"\n\nNow give your perspective and add any additional insights or feedback on Hitesh Sir's response. Keep your unique teaching style.`,
          persona: "piyush",
          systemPrompt: personas.piyush.system_instruction,
        }),
      })

      const piyushData = await piyushResponse.json()

      const piyushMessage: GroupMessage = {
        id: (Date.now() + 2).toString(),
        content: piyushData.response,
        sender: "piyush",
        timestamp: new Date(),
        isReply: true,
        replyTo: hiteshMessage.id,
      }

      setGroupMessages((prev) => [...prev, piyushMessage])

      // Finally, let Hitesh give feedback on Piyush's response
      const hiteshFeedback = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `User asked: "${input}"\n\nHitesh Sir responded: "${hiteshData.response}"\n\nPiyush Sir added: "${piyushData.response}"\n\nNow give your thoughts on Piyush Sir's perspective and add any final insights. Keep your unique teaching style.`,
          persona: "hitesh",
          systemPrompt: personas.hitesh.system_instruction,
        }),
      })

      const hiteshFeedbackData = await hiteshFeedback.json()

      const hiteshFeedbackMessage: GroupMessage = {
        id: (Date.now() + 3).toString(),
        content: hiteshFeedbackData.response,
        sender: "hitesh",
        timestamp: new Date(),
        isReply: true,
        replyTo: piyushMessage.id,
      }

      setGroupMessages((prev) => [...prev, hiteshFeedbackMessage])

    } catch {
      const errorMessage: GroupMessage = {
        id: (Date.now() + 1).toString(),
        content: "Sorry, I need an AI integration to be set up first. Please connect an AI service from Project Settings.",
        sender: "hitesh",
        timestamp: new Date(),
      }
      setGroupMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const getMessageStyle = (sender: string) => {
    switch (sender) {
      case "hitesh":
        return "bg-orange-500 text-white"
      case "piyush":
        return "bg-purple-500 text-white"
      case "user":
        return "bg-slate-600 text-white"
      default:
        return "bg-slate-700 text-white"
    }
  }

  const getAvatarProps = (sender: string) => {
    switch (sender) {
      case "hitesh":
        return { src: "/hitesh.jpg", alt: "Hitesh", fallback: <Code className="w-4 h-4" /> }
      case "piyush":
        return { src: "/piyush.png", alt: "Piyush", fallback: <Laptop className="w-4 h-4" /> }
      case "user":
        return { src: undefined, alt: "User", fallback: <User className="w-4 h-4" /> }
      default:
        return { src: undefined, alt: "Unknown", fallback: <User className="w-4 h-4" /> }
    }
  }

  const getSenderName = (sender: string) => {
    switch (sender) {
      case "hitesh":
        return "Hitesh Sir"
      case "piyush":
        return "Piyush Sir"
      case "user":
        return "You"
      default:
        return "Unknown"
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Dual Mode Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center border-2 border-slate-900 overflow-hidden">
                <Image
                  src="/hitesh.jpg"
                  alt="Hitesh"
                  width={36}
                  height={36}
                  className="rounded-full"
                />
              </div>
              <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center border-2 border-slate-900 overflow-hidden">
                <Image
                  src="/piyush.png"
                  alt="Piyush"
                  width={36}
                  height={36}
                  className="rounded-full"
                />
              </div>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white flex items-center gap-2">
                <MessageCircle className="w-5 h-5" />
                Group Chat with Mentors
              </h1>
              <p className="text-slate-400 text-sm">Hitesh Sir & Piyush Sir - Interactive Learning</p>
            </div>
            <Badge className="bg-green-500 text-white text-xs font-semibold px-2 py-1">BETA</Badge>
          </div>

          <Button
            onClick={onGoBackToHome}
            variant="outline"
            size="sm"
            className="border-slate-600 text-slate-300 hover:bg-slate-800 bg-transparent"
          >
            <Home className="w-4 h-4 mr-2" />
            Home
          </Button>
        </div>

        {/* Group Chat Interface */}
        <Card className="h-[600px] flex flex-col bg-slate-800 border-slate-700">
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-4">
              {groupMessages.length === 0 && (
                <div className="text-center text-slate-400 py-8">
                  <div className="flex justify-center -space-x-2 mb-4">
                    <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center opacity-50 overflow-hidden">
                      <Image
                        src="/hitesh.jpg"
                        alt="Hitesh"
                        width={48}
                        height={48}
                        className="rounded-full"
                      />
                    </div>
                    <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center opacity-50 overflow-hidden">
                      <Image
                        src="/piyush.png"
                        alt="Piyush"
                        width={48}
                        height={48}
                        className="rounded-full"
                      />
                    </div>
                  </div>
                  <p className="text-white">Start a group conversation!</p>
                  <p className="text-sm mt-2 text-slate-400">
                    Ask a question and watch both mentors discuss and build upon each other&apos;s insights.
                  </p>
                </div>
              )}

              {groupMessages.map((message) => {
                const avatarProps = getAvatarProps(message.sender)
                const isUser = message.sender === "user"
                
                return (
                  <div key={message.id} className={`flex items-start gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
                    <Avatar className="w-8 h-8 flex-shrink-0">
                      <AvatarImage src={avatarProps.src} alt={avatarProps.alt} />
                      <AvatarFallback className={message.sender === "hitesh" ? "bg-orange-500 text-white" : message.sender === "piyush" ? "bg-purple-500 text-white" : "bg-slate-600 text-white"}>
                        {avatarProps.fallback}
                      </AvatarFallback>
                    </Avatar>

                    <div className={`flex-1 max-w-[80%] ${isUser ? "text-right" : ""}`}>
                      <div className={`flex items-center gap-2 mb-1 ${isUser ? "justify-end" : ""}`}>
                        {!isUser && (
                          <Badge 
                            variant="secondary" 
                            className={`text-xs ${message.sender === "hitesh" ? "bg-orange-500 text-white" : "bg-purple-500 text-white"}`}
                          >
                            {getSenderName(message.sender)}
                          </Badge>
                        )}
                        {message.isReply && (
                          <Badge variant="outline" className="text-xs border-slate-500 text-slate-400">
                            Reply
                          </Badge>
                        )}
                        <span className="text-xs text-slate-500">{message.timestamp.toLocaleTimeString()}</span>
                      </div>

                      <div className={`rounded-lg p-3 ${getMessageStyle(message.sender)} ${isUser ? "ml-auto" : ""}`}>
                        {message.content}
                      </div>
                    </div>
                  </div>
                )
              })}

              {/* Loading State */}
              {isLoading && (
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Avatar className="w-8 h-8">
                      <AvatarImage src="/hitesh.jpg" alt="Hitesh" />
                      <AvatarFallback className="bg-orange-500 text-white">
                        <Code className="w-4 h-4" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="bg-orange-500 text-white rounded-lg p-3">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce"></div>
                        <div
                          className="w-2 h-2 bg-white/60 rounded-full animate-bounce"
                          style={{ animationDelay: "0.1s" }}
                        ></div>
                        <div
                          className="w-2 h-2 bg-white/60 rounded-full animate-bounce"
                          style={{ animationDelay: "0.2s" }}
                        ></div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Avatar className="w-8 h-8">
                      <AvatarImage src="/piyush.png" alt="Piyush" />
                      <AvatarFallback className="bg-purple-500 text-white">
                        <Laptop className="w-4 h-4" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="bg-purple-500 text-white rounded-lg p-3">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce"></div>
                        <div
                          className="w-2 h-2 bg-white/60 rounded-full animate-bounce"
                          style={{ animationDelay: "0.1s" }}
                        ></div>
                        <div
                          className="w-2 h-2 bg-white/60 rounded-full animate-bounce"
                          style={{ animationDelay: "0.2s" }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Input */}
          <div className="border-t border-slate-700 p-4">
            <div className="flex items-center gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask both mentors anything and watch them discuss..."
                onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                className="flex-1 bg-slate-700 border-slate-600 text-white placeholder:text-slate-400"
                disabled={isLoading}
              />
              <Button
                onClick={handleSendMessage}
                disabled={!input.trim() || isLoading}
                size="icon"
                className="bg-gradient-to-r from-orange-500 to-purple-500 hover:opacity-90"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
