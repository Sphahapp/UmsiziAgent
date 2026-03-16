import { GoogleGenAI } from "@google/genai";

export async function callGemini(apiKey: string, prompt: string) {
  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || "⚠️ No response from Gemini.";
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map(chunk => ({
      title: chunk.web?.title || "Source",
      uri: chunk.web?.uri || "#"
    })) || [];

    return { text, sources };
  } catch (e: any) {
    return { text: `⚠️ Gemini Error: ${e.message}`, sources: [] };
  }
}
