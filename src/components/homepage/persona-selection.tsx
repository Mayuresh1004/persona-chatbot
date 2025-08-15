"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Bot } from "lucide-react"
import Image from "next/image"

type Persona = "hitesh" | "piyush"

const personas = {
  hitesh: {
    name: "Hitesh Choudhary",
    icon: "/hitesh.jpg", // Stored in public folder
    color: "bg-orange-500",
    cardColor: "bg-orange-600",
    description:
      "Practical and hands-on tech educator who focuses on real-world applications. Known for teaching JavaScript, React, Node.js with a direct, no-nonsense approach that gets you building projects quickly.",
  },
  piyush: {
    name: "Piyush Garg",
    icon: "/piyush.png", // Stored in public folder
    color: "bg-purple-500",
    cardColor: "bg-purple-600",
    description:
      "Comprehensive full-stack developer and educator who provides systematic, in-depth tutorials. Known for covering modern web technologies with detailed explanations and structured learning paths.",
  },
}

interface PersonaSelectionProps {
  onSelectPersona: (persona: Persona) => void
  onStartDualMode: () => void
}

export default function PersonaSelection({
  onSelectPersona,
  onStartDualMode,
}: PersonaSelectionProps) {
  return (
    <div className="min-h-screen bg-slate-900 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 pt-16">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Bot className="w-8 h-8 text-orange-400" />
            <h1 className="text-4xl font-bold text-white">Tech Mentor AI</h1>
          </div>
          <h2 className="text-2xl font-semibold text-white mb-2">
            Choose Your Tech Mentor
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Learn from two of India&apos;s most popular tech educators. Each brings
            their unique teaching style and expertise.
          </p>
        </div>

        {/* Persona Cards */}
        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto mb-6">
          {Object.entries(personas).map(([key, persona]) => (
            <Card
              key={key}
              className={`${persona.cardColor} border-0 text-white cursor-pointer hover:scale-105 transition-transform duration-200`}
              onClick={() => onSelectPersona(key as Persona)}
            >
              <div className="p-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center overflow-hidden">
                    <Image
                      src={persona.icon}
                      alt={persona.name}
                      width={62}
                      height={62}
                      className="rounded-full"
                    />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold">{persona.name}</h3>
                    <p className="text-white/70 text-sm">
                      Tech Educator & YouTuber
                    </p>
                  </div>
                </div>
                <p className="text-white/90 leading-relaxed mb-6">
                  {persona.description}
                </p>
                <Button
                  className="w-full bg-white/20 hover:bg-white/30 text-white border-0"
                  size="lg"
                >
                  Start Learning with {persona.name.split(" ")[0]}
                </Button>
              </div>
            </Card>
          ))}
        </div>

        {/* Dual Mentor Card */}
        <div className="max-w-4xl mx-auto">
          <Card
            className="bg-gradient-to-r from-orange-600 to-purple-600 border-0 text-white cursor-pointer hover:scale-[1.02] transition-transform duration-200"
            onClick={onStartDualMode}
          >
            <div className="p-8">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className="flex -space-x-2">
                    <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center border-2 border-white overflow-hidden">
                      <Image
                        src="/hitesh.jpg"
                        alt="Hitesh"
                        width={44}
                        height={44}
                        className="rounded-full"
                      />
                    </div>
                    <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center border-2 border-white overflow-hidden">
                      <Image
                        src="/piyush.png"
                        alt="Piyush"
                        width={44}
                        height={44}
                        className="rounded-full"
                      />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold">
                      Chat with Both Mentors
                    </h3>
                    <p className="text-white/70 text-sm">
                      Get perspectives from both Hitesh Sir & Piyush Sir
                    </p>
                  </div>
                </div>
                <Badge className="bg-green-500 text-white text-xs font-semibold px-3 py-1">
                  BETA
                </Badge>
              </div>
              <p className="text-white/90 leading-relaxed mb-6">
                Experience the best of both worlds! Get Hitesh&apos;s practical
                approach combined with Piyush&apos;s comprehensive explanations.
                Perfect for complex topics that benefit from multiple
                perspectives.
              </p>
              <Button
                className="w-full bg-white/20 hover:bg-white/30 text-white border-0"
                size="lg"
              >
                Start Dual Mentor Session
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
