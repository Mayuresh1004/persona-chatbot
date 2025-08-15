"use client"

import { useState } from "react"
import { Card } from "../ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "../ui/imput"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Send, User, Code, Laptop, Home, Users } from "lucide-react"
import { hiteshPersona } from "@/personas/hitesh"
import { piyushPersona } from "@/personas/piyush"
import Image from "next/image"

type DualMessage = {
  id: string
  content: string
  sender: "user" | "ai"
  responses?: {
    hitesh: string
    piyush: string
  }
  timestamp: Date
}

const personas = {
  hitesh: hiteshPersona,
  piyush: piyushPersona,
}

interface DualMentorChatProps {
  onGoBackToHome: () => void
}

export default function DualMentorChat({ onGoBackToHome }: DualMentorChatProps) {
  const [dualMessages, setDualMessages] = useState<DualMessage[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleDualSendMessage = async () => {
    if (!input.trim()) return

    const userMessage: DualMessage = {
      id: Date.now().toString(),
      content: input,
      sender: "user",
      timestamp: new Date(),
    }

    setDualMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    try {
      const [hiteshResponse, piyushResponse] = await Promise.all([
        fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: input,
            persona: "hitesh",
            systemPrompt: personas.hitesh.system_instruction,
          }),
        }),
        fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: input,
            persona: "piyush",
            systemPrompt: personas.piyush.system_instruction,
          }),
        }),
      ])

      const hiteshData = await hiteshResponse.json()
      const piyushData = await piyushResponse.json()

      const aiMessage: DualMessage = {
        id: (Date.now() + 1).toString(),
        content: "",
        sender: "ai",
        responses: {
          hitesh: hiteshData.response,
          piyush: piyushData.response,
        },
        timestamp: new Date(),
      }

      setDualMessages((prev) => [...prev, aiMessage])
    } catch {
      const errorMessage: DualMessage = {
        id: (Date.now() + 1).toString(),
        content: "",
        sender: "ai",
        responses: {
          hitesh:
            "Sorry, I need an AI integration to be set up first. Please connect an AI service from Project Settings.",
          piyush:
            "Sorry, I need an AI integration to be set up first. Please connect an AI service from Project Settings.",
        },
        timestamp: new Date(),
      }
      setDualMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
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
                <Users className="w-5 h-5" />
                Dual Mentor Session
              </h1>
              <p className="text-slate-400 text-sm">Hitesh Sir & Piyush Sir</p>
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

        {/* Dual Chat Interface */}
        <Card className="h-[600px] flex flex-col bg-slate-800 border-slate-700">
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-6">
              {dualMessages.length === 0 && (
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
                  <p className="text-white">Ask both mentors anything!</p>
                  <p className="text-sm mt-2 text-slate-400">
                    Get perspectives from both Hitesh Sir and Piyush Sir simultaneously.
                  </p>
                </div>
              )}

              {dualMessages.map((message) => (
                <div key={message.id} className="space-y-4">
                  {/* User Message */}
                  {message.sender === "user" && (
                    <div className="flex items-start gap-3 flex-row-reverse">
                      <Avatar className="w-8 h-8 flex-shrink-0">
                        <AvatarFallback className="bg-slate-600 text-white">
                          <User className="w-4 h-4" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 max-w-[80%] text-right">
                        <div className="flex items-center gap-2 mb-1 justify-end">
                          <span className="text-xs text-slate-500">{message.timestamp.toLocaleTimeString()}</span>
                        </div>
                        <div className="bg-slate-600 text-white rounded-lg p-3 ml-auto">{message.content}</div>
                      </div>
                    </div>
                  )}

                  {/* AI Responses */}
                  {message.sender === "ai" && message.responses && (
                    <div className="grid md:grid-cols-2 gap-4">
                      {/* Hitesh Response */}
                      <div className="flex items-start gap-3">
                        <Avatar className="w-8 h-8 flex-shrink-0">
                          <AvatarImage src="/hitesh.jpg" alt="Hitesh" />
                          <AvatarFallback className="bg-orange-500 text-white">
                            <Code className="w-4 h-4" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant="secondary" className="text-xs bg-orange-500 text-white">
                              Hitesh Sir
                            </Badge>
                            <span className="text-xs text-slate-500">{message.timestamp.toLocaleTimeString()}</span>
                          </div>
                          <div className="bg-orange-500 text-white rounded-lg p-3">{message.responses.hitesh}</div>
                        </div>
                      </div>

                      {/* Piyush Response */}
                      <div className="flex items-start gap-3">
                        <Avatar className="w-8 h-8 flex-shrink-0">
                          <AvatarImage src="/piyush.png" alt="Piyush" />
                          <AvatarFallback className="bg-purple-500 text-white">
                            <Laptop className="w-4 h-4" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant="secondary" className="text-xs bg-purple-500 text-white">
                              Piyush Sir
                            </Badge>
                            <span className="text-xs text-slate-500">{message.timestamp.toLocaleTimeString()}</span>
                          </div>
                          <div className="bg-purple-500 text-white rounded-lg p-3">{message.responses.piyush}</div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {/* Loading State for Dual Mode */}
              {isLoading && (
                <div className="grid md:grid-cols-2 gap-4">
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

          {/* Dual Mode Input */}
          <div className="border-t border-slate-700 p-4">
            <div className="flex items-center gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask both mentors anything about web development, coding, or career advice..."
                onKeyPress={(e) => e.key === "Enter" && handleDualSendMessage()}
                className="flex-1 bg-slate-700 border-slate-600 text-white placeholder:text-slate-400"
                disabled={isLoading}
              />
              <Button
                onClick={handleDualSendMessage}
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
