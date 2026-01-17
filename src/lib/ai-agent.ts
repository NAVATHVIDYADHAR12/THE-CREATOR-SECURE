import { GoogleGenerativeAI } from "@google/generative-ai";
import { SYSTEM_PROMPT } from "./system-prompt";

const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;

// Use the same model configuration as the other working file
// Temporary fallback for testing if env is stubborn
const fallbackKey = "YOUR_API_KEY_HERE";
const finalApiKey = apiKey || fallbackKey;
const genAI = new GoogleGenerativeAI(finalApiKey);

export async function generateAIResponse(prompt: string, history: Array<{ role: string, parts: string[] }> = []) {
    try {
        console.log("AI Agent - Key used:", !!finalApiKey);
        if (!finalApiKey) {
            console.error("AI Agent: API Key is missing");
            return "I'm sorry, I'm not connected to the matrix (API Key missing).";
        }

        const model = genAI.getGenerativeModel({
            model: "gemini-pro",
            systemInstruction: SYSTEM_PROMPT,
        });

        const chat = model.startChat({
            history: history.map(h => ({
                role: h.role === 'ai' ? 'model' : 'user', // Map 'ai' to 'model' for Gemini
                parts: h.parts.map(p => ({ text: p })) // Correctly map string[] to Part[]
            })),
            generationConfig: {
                maxOutputTokens: 300,
            },
        });

        const result = await chat.sendMessage(prompt);
        const response = result.response;
        return response.text();
    } catch (error: any) {
        console.error("Error generating AI response:", error);
        return `Error generating response: ${error.message || String(error)}`;
    }
}
