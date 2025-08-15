"use client"

import React, { useEffect, useState, useRef } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "../ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Send, Bot, User, Code, Laptop, Home } from "lucide-react"
import { Input } from "../ui/imput"
import { hiteshPersona } from "@/personas/hitesh"
import { piyushPersona } from "@/personas/piyush"
import Image from "next/image"

type Persona = "hitesh" | "piyush"

type Message = {
  id: string
  content: string
  sender: "user" | "ai"
  persona?: Persona
  timestamp: Date
}

const personas = {
  hitesh: hiteshPersona,
  piyush: piyushPersona,
}

interface SingleMentorChatProps {
  currentPersona: Persona
  onSelectPersona: (persona: Persona) => void
  onGoBackToHome: () => void
}

export default function SingleMentorChat({ currentPersona, onSelectPersona, onGoBackToHome }: SingleMentorChatProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const abortControllerRef = useRef<AbortController | null>(null)
  
  useEffect(() => {
    // Cancel any ongoing request when switching personas
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    setMessages([])
    setIsLoading(false) // Reset loading state when switching personas
  }, [currentPersona])

  // Cleanup effect for component unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [])

  const handleSendMessage = async () => {
    if (!input.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      content: input,
      sender: "user",
      timestamp: new Date(),
    }
    
    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    // Create new AbortController for this request
    abortControllerRef.current = new AbortController()

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: input,
          persona: currentPersona,
          systemPrompt: personas[currentPersona].system_instruction,
        }),
        signal: abortControllerRef.current.signal,
      })

      if (!response.ok) {
        throw new Error("Failed to get response")
      }

      const data = await response.json()

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: data.response,
        sender: "ai",
        persona: currentPersona,
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, aiMessage])
    } catch (error) {
      // Only show error if it's not an abort error
      if (error instanceof Error && error.name !== 'AbortError') {
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          content:
            "Sorry, I need an AI integration to be set up first. Please connect an AI service like OpenAI, Groq, or Grok from Project Settings.",
          sender: "ai",
          persona: currentPersona,
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, errorMessage])
      }
    } finally {
      setIsLoading(false)
      abortControllerRef.current = null
    }
  }

  const currentPersonaData = personas[currentPersona]

  return (
    <div className="min-h-screen bg-slate-900 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header with persona toggle */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 ${currentPersonaData.color} rounded-full flex items-center justify-center overflow-hidden`}>
              <Image
                src={currentPersonaData.image}
                alt={currentPersonaData.name}
                width={40}
                height={40}
                className="rounded-full"
              />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">{currentPersonaData.name}</h1>
              <p className="text-slate-400 text-sm">Tech Educator</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative bg-slate-700 rounded-full p-1 flex items-center">
              <div
                className={`absolute top-1 bottom-1 w-24 rounded-full transition-all duration-300 ${
                  currentPersona === "hitesh" ? "left-1 bg-orange-500" : "left-25 bg-purple-500"
                }`}
                style={{ left: currentPersona === "hitesh" ? "4px" : "100px" }}
              />
              <button
                onClick={() => onSelectPersona("hitesh")}
                className={`relative z-10 px-4 py-2 rounded-full text-sm font-medium transition-colors duration-300 w-24 ${
                  currentPersona === "hitesh" ? "text-white" : "text-slate-400 hover:text-slate-300"
                }`}
              >
                Hitesh Sir
              </button>
              <button
                onClick={() => onSelectPersona("piyush")}
                className={`relative z-10 px-4 py-2 rounded-full text-sm font-medium transition-colors duration-300 w-24 ${
                  currentPersona === "piyush" ? "text-white" : "text-slate-400 hover:text-slate-300"
                }`}
              >
                Piyush Sir
              </button>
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
        </div>

        {/* Single Mentor Chat Interface */}
        <Card className="h-[600px] flex flex-col bg-slate-800 border-slate-700">
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-4">
              {messages.length === 0 && (
                <div className="text-center text-slate-400 py-8">
                  <div className="w-12 h-12 mx-auto mb-4 overflow-hidden rounded-full">
                    <Image
                      src={currentPersonaData.image}
                      alt={currentPersonaData.name}
                      width={48}
                      height={48}
                      className="rounded-full opacity-50"
                    />
                  </div>
                  <p className="text-white">Start learning with {currentPersonaData.name}!</p>
                  <p className="text-sm mt-2 text-slate-400">Ask about web development, coding, or career advice.</p>
                </div>
              )}

              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex items-start gap-3 ${message.sender === "user" ? "flex-row-reverse" : ""}`}
                >
                  <Avatar className="w-8 h-8 flex-shrink-0">
                    <AvatarImage 
                      src={message.persona ? personas[message.persona].image : undefined} 
                      alt={message.persona ? personas[message.persona].name : "AI"} 
                    />
                    <AvatarFallback
                      className={
                        message.sender === "user"
                          ? "bg-slate-600 text-white"
                          : message.persona
                            ? personas[message.persona].color + " text-white"
                            : "bg-slate-600 text-white"
                      }
                    >
                      {message.sender === "user" ? (
                        <User className="w-4 h-4" />
                      ) : message.persona ? (
                        currentPersona === "hitesh" ? (
                          <Code className="w-4 h-4" />
                        ) : (
                          <Laptop className="w-4 h-4" />
                        )
                      ) : (
                        <Bot className="w-4 h-4" />
                      )}
                    </AvatarFallback>
                  </Avatar>

                  <div className={`flex-1 max-w-[80%] ${message.sender === "user" ? "text-right" : ""}`}>
                    <div className={`flex items-center gap-2 mb-1 ${message.sender === "user" ? "justify-end" : ""}`}>
                      {message.sender === "ai" && message.persona && (
                        <Badge variant="secondary" className="text-xs bg-slate-700 text-slate-300">
                          {personas[message.persona].name}
                        </Badge>
                      )}
                      <span className="text-xs text-slate-500">{message.timestamp.toLocaleTimeString()}</span>
                    </div>

                    <div
                      className={`rounded-lg p-3 ${
                        message.sender === "user"
                          ? "bg-slate-600 text-white ml-auto"
                          : message.persona
                            ? `${personas[message.persona].messageColor} text-white`
                            : "bg-slate-700 text-white"
                      }`}
                    >
                      {message.content}
                    </div>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex items-start gap-3">
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={currentPersonaData.image} alt={currentPersonaData.name} />
                    <AvatarFallback className={`${currentPersonaData.color} text-white`}>
                      {currentPersona === "hitesh" ? (
                        <Code className="w-4 h-4" />
                      ) : (
                        <Laptop className="w-4 h-4" />
                      )}
                    </AvatarFallback>
                  </Avatar>
                  <div className={`${currentPersonaData.messageColor} text-white rounded-lg p-3`}>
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
              )}
            </div>
          </ScrollArea>

          <div className="border-t border-slate-700 p-4">
            <div className="flex items-center gap-2">
              <Input
                value={input}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setInput(e.target.value)}
                placeholder="Ask about web development, coding, or career advice..."
                onKeyPress={(e: React.KeyboardEvent<HTMLInputElement>) => e.key === "Enter" && handleSendMessage()}
                className="flex-1 bg-slate-700 border-slate-600 text-white placeholder:text-slate-400"
                disabled={isLoading}
              />

              <Button
                onClick={handleSendMessage}
                disabled={!input.trim() || isLoading}
                size="icon"
                className={`${currentPersonaData.color} hover:opacity-90`}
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