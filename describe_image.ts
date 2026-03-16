import { GoogleGenAI } from "@google/genai";
import fs from "fs";

async function run() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("No API key");
    return;
  }
  const ai = new GoogleGenAI({ apiKey });
  const imageUrl = "https://iili.io/qGQHEUg.png"; // Guessed direct link
  
  try {
    const response = await fetch(imageUrl);
    const buffer = await response.arrayBuffer();
    const base64 = Buffer.from(buffer).toString("base64");

    const result = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          inlineData: {
            mimeType: "image/png",
            data: base64
          }
        },
        {
          text: "Describe the UI/UX design in this image in detail. Focus on colors, layout, typography, and specific features. This is for a 'retrvr' app style."
        }
      ]
    });

    console.log(result.text);
  } catch (e) {
    console.error(e);
  }
}

run();
