
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

// Load environment variables
dotenv.config();

// Check API key
if (!process.env.GEMINI_API_KEY) {
    console.error("Gemini API key is missing!");
    process.exit(1);
}

// Connect to Gemini
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

// Test Gemini
async function testGemini() {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: "Explain artificial intelligence in 3 simple sentences."
        });

        console.log("\nGemini Response:\n");
        console.log(response.text);

    } catch (error) {
        console.error("Gemini Error:", error.message);
    }
}

testGemini();
