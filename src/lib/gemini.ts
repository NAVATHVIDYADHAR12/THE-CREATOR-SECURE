import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "";

import { SYSTEM_PROMPT } from "./system-prompt";

let genAI: GoogleGenerativeAI | null = null;
let model: any = null;

if (API_KEY) {
    genAI = new GoogleGenerativeAI(API_KEY);
    model = genAI.getGenerativeModel({ model: "gemini-1.5-flash", systemInstruction: SYSTEM_PROMPT });
}

export const generateResponse = async (prompt: string, history: { role: string, parts: string[] }[] = []) => {
    if (!model) {
        console.error("Gemini API Key is missing");
        return "I'm sorry, my brain connection (API Key) is missing. Please check the configuration.";
    }

    try {
        // Convert 'user'/'other' to 'user'/'model' for Gemini
        const chatHistory = history.map(h => ({
            role: h.role === 'user' ? 'user' : 'model',
            parts: h.parts
        }));

        const chat = model.startChat({
            history: chatHistory,
            generationConfig: {
                maxOutputTokens: 200, // Keep responses concise for chat
            },
        });

        const result = await chat.sendMessage(prompt);
        const response = result.response;
        return response.text();
    } catch (error) {
        console.error("Error generating response:", error);
        return "I'm having trouble thinking right now. Please try again later.";
    }
};
