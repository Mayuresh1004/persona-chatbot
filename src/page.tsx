"use client"

import { useState } from "react"
import DualMentorChat from "./components/chat/dual-mentor-chat"
import PersonaSelection from "./components/homepage/persona-selection"
import SingleMentorChat from "./components/chat/single-mentor-chat"


type Persona = "hitesh" | "piyush"
type AppState = "home" | "single-chat" | "dual-chat"

export default function PersonaChatbot() {
  const [appState, setAppState] = useState<AppState>("home")
  const [currentPersona, setCurrentPersona] = useState<Persona | null>(null)

  const handleSelectPersona = (persona: Persona) => {
    setCurrentPersona(persona)
    setAppState("single-chat")
  }

  const handleStartDualMode = () => {
    setAppState("dual-chat")
  }

  const handleGoBackToHome = () => {
    setAppState("home")
    setCurrentPersona(null)
  }

  if (appState === "home") {
    return <PersonaSelection onSelectPersona={handleSelectPersona} onStartDualMode={handleStartDualMode} />
  }

  if (appState === "single-chat" && currentPersona) {
    return (
      <SingleMentorChat
        currentPersona={currentPersona}
        onSelectPersona={handleSelectPersona}
        onGoBackToHome={handleGoBackToHome}
      />
    )
  }

  if (appState === "dual-chat") {
    return <DualMentorChat onGoBackToHome={handleGoBackToHome} />
  }

  return null
}
