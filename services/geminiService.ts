import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

let ai: GoogleGenAI | null = null;

if (API_KEY) {
  ai = new GoogleGenAI({ apiKey: API_KEY });
} else {
  console.warn("Gemini API key not found. AI features will be disabled. Please set the API_KEY environment variable.");
}

export const generateDescription = async (itemName: string): Promise<string> => {
  if (!ai) {
    return "AI service is unavailable. API key is missing.";
  }

  try {
    const prompt = `Generate a brief, appealing product description for an item named '${itemName}'. Keep it under 150 characters. Focus on quality and benefits.`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    return response.text;
  } catch (error) {
    console.error("Error generating description with Gemini API:", error);
    return "Failed to generate description.";
  }
};