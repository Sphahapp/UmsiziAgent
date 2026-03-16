import axios from "axios";

export async function callMaverick(prompt: string, apiKey?: string) {
  try {
    const res = await axios.post("/api/maverick", { prompt, apiKey });
    return res.data.content;
  } catch (e: any) {
    return `⚠️ Maverick Error: ${e.response?.data?.error || e.message}`;
  }
}
