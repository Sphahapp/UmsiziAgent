import { UMSIZI_PERSONALITY } from "./umsizi-personality";
import { callGemini } from "./providers/gemini";
import { callMaverick } from "./providers/llama-maverick";

export async function umsiziRoute(
  input: string, 
  provider: string, 
  keys: { gemini?: string; maverick?: string }
) {
  const prompt = `${UMSIZI_PERSONALITY}\n\nUSER:\n${input}\n\nANSWER AS UMSIZI:`;

  // Use user-provided Gemini key if available, otherwise fallback to injected env key
  const geminiKey = keys.gemini || (process.env.GEMINI_API_KEY as string) || "";

  if (provider === "gemini") {
    const result = await callGemini(geminiKey, prompt);
    if (typeof result === 'string') return { text: result, sources: [] };
    return result;
  }
  
  if (provider === "maverick") {
    const text = await callMaverick(prompt, keys.maverick);
    return { text, sources: [] };
  }

  return { text: "⚠️ No model selected.", sources: [] };
}
