import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: Request) {
  try {
    const { message, persona, systemPrompt } = await req.json();

    if (!message || !systemPrompt) {
      return NextResponse.json(
        { error: "Missing required fields: message or systemPrompt" },
        { status: 400 }
      );
    }

    // Combine the persona's system prompt with the user's question
    const prompt = `${systemPrompt}\n\nUser: ${message}\n${persona ?? "Mentor"}:`;

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });
    const result = await model.generateContent(prompt);
    const output = result.response.text();

    return NextResponse.json({ response: output });
  } catch (error) {
    console.error("Gemini API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch from Gemini API" },
      { status: 500 }
    );
  }
}
