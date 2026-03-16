import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Maverick Proxy
  app.post("/api/maverick", async (req, res) => {
    const { prompt, apiKey: userApiKey } = req.body;
    const apiKey = userApiKey || process.env.SAMBANOVA_KEY;

    if (!apiKey) {
      return res.status(500).json({ error: "SambaNova API Key not provided. Please set it in Settings or Server Secrets." });
    }

    try {
      const response = await axios.post(
        "https://api.sambanova.ai/v1/chat/completions",
        {
          stream: false,
          model: "Llama-4-Maverick-17B-128E-Instruct",
          messages: [{ role: "user", content: prompt }]
        },
        {
          headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json"
          }
        }
      );
      res.json({ content: response.data.choices?.[0]?.message?.content });
    } catch (error: any) {
      console.error("Maverick API Error:", error.response?.data || error.message);
      res.status(500).json({ error: error.response?.data?.error?.message || error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`UMSIZI Server running on http://localhost:${PORT}`);
  });
}

startServer();
