
import { GoogleGenAI } from "@google/genai";

export const getCurrencyInsight = async (from: string, to: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Provide a brief (max 2 sentences) professional market context about the ${from} to ${to} currency pair. Mention typical factors that influence this pair. Use a neutral fintech expert tone.`,
      config: {
        temperature: 0.7,
        maxOutputTokens: 100
      }
    });
    return response.text || "Market insights currently unavailable.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Insights are temporarily unavailable. Markets are currently influenced by global economic shifts.";
  }
};
