import express, { type Request, type Response } from "express";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: "1mb" }));

let cachedAi: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI {
  if (!cachedAi) {
    cachedAi = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });
  }
  return cachedAi;
}

function hasApiKey(): boolean {
  return Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY");
}

app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ status: "ok" });
});

function getWeatherLabel(code: number): string {
  if (code === 0) return "clear";
  if (code <= 2) return "partly_cloudy";
  if (code === 3) return "cloudy";
  if (code <= 48) return "fog";
  if (code <= 67) return "rain";
  if (code <= 77) return "snow";
  if (code <= 82) return "showers";
  if (code >= 95) return "storm";
  return "partly_cloudy";
}

// Live Weather endpoint using Open-Meteo (free, no API key required)
app.get("/api/weather", async (req: Request, res: Response) => {
  try {
    const cityParam = typeof req.query.city === "string" && req.query.city.trim()
      ? req.query.city.trim()
      : "Jakarta";

    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityParam)}&count=1&language=en&format=json`,
      { signal: AbortSignal.timeout(6000) }
    );
    if (!geoRes.ok) {
      throw new Error(`Geocoding failed with ${geoRes.status}`);
    }
    const geoData = (await geoRes.json()) as {
      results?: Array<{ name: string; country?: string; latitude: number; longitude: number; timezone?: string }>;
    };
    const place = geoData.results?.[0];
    if (!place) {
      res.status(404).json({ error: "City not found" });
      return;
    }

    const forecastRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,is_day&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`,
      { signal: AbortSignal.timeout(6000) }
    );
    if (!forecastRes.ok) {
      throw new Error(`Forecast failed with ${forecastRes.status}`);
    }
    const weatherData = (await forecastRes.json()) as {
      current: {
        temperature_2m: number;
        relative_humidity_2m: number;
        weather_code: number;
        wind_speed_10m: number;
        is_day: number;
      };
      daily: {
        temperature_2m_max: number[];
        temperature_2m_min: number[];
      };
    };

    res.json({
      city: place.name,
      country: place.country ?? "",
      temp: Math.round(weatherData.current.temperature_2m),
      high: Math.round(weatherData.daily.temperature_2m_max[0] ?? weatherData.current.temperature_2m),
      low: Math.round(weatherData.daily.temperature_2m_min[0] ?? weatherData.current.temperature_2m),
      humidity: Math.round(weatherData.current.relative_humidity_2m),
      windKmh: Math.round(weatherData.current.wind_speed_10m),
      condition: getWeatherLabel(weatherData.current.weather_code),
      weatherCode: weatherData.current.weather_code,
      isDay: weatherData.current.is_day === 1,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Weather service unavailable";
    res.status(502).json({ error: message });
  }
});

// Gemini Voice & Virtual Assistant Command Parser
app.post("/api/assistant", async (req: Request, res: Response) => {
  if (!hasApiKey()) {
    res.status(503).json({ error: "GEMINI_API_KEY is not configured in Settings > Secrets." });
    return;
  }

  try {
    const { query, language, isKidsMode, profileName, favoriteGenres, availableApps, availableMovies, availableProfiles, availableWallpapers } = req.body as {
      query?: string;
      language?: string;
      isKidsMode?: boolean;
      profileName?: string;
      favoriteGenres?: string[];
      availableApps?: Array<{ id: string; name: string }>;
      availableMovies?: Array<{ id: string; title: string; genre: string; rating: string }>;
      availableProfiles?: Array<{ id: string; name: string; isKids: boolean }>;
      availableWallpapers?: Array<{ id: string; name: string }>;
    };

    if (!query || typeof query !== "string" || !query.trim()) {
      res.status(400).json({ error: "Query is required" });
      return;
    }

    const langNames: Record<string, string> = {
      id: "Bahasa Indonesia",
      en: "English",
      ja: "Japanese",
      es: "Spanish",
    };
    const replyLang = langNames[language ?? "id"] ?? "Bahasa Indonesia";

    const systemInstruction = `You are the built-in voice assistant for Layar TV Launcher, a minimalist family Android TV operating system.
Always respond in ${replyLang}. Keep "reply" concise (1 short natural spoken sentence, max 20 words, friendly and calm).
Active user: ${profileName ?? "User"} (Kids Mode: ${isKidsMode ? "ON" : "OFF"}).
Favorite genres: ${(favoriteGenres ?? []).join(", ") || "General"}.

Choose the single best action matching the user's request from these allowed values:
- "open_app" (targetId = matching app id)
- "play_movie" (targetId = matching movie id)
- "search_movies" (searchTerm = genre or keyword)
- "toggle_light" (targetId = "living_lights" | "bias_light" | "hallway_light" | "curtains" | "soundbar" | "ac" | "all", value = "on" | "off")
- "set_lights_cinema" (turns on cinema dimming mood)
- "set_sleep_timer" (minutes = integer like 15, 30, 45, 60, 90, 0 to cancel)
- "open_screensaver"
- "switch_profile" (targetId = profile id)
- "enter_kids_mode"
- "change_language" (value = "id" | "en" | "ja" | "es")
- "change_wallpaper" (targetId = wallpaper id)
- "open_settings" (tab = "appearance" | "screensaver" | "profiles" | "parental" | "smarthome" | "reports" | "system")
- "open_report"
- "toggle_gaze" (value = "on" | "off")
- "show_weather"
- "answer" (general Q&A or chat with no launcher action)

Respect Kids Mode: if Kids Mode is ON, never recommend or play non-G rated movies, and avoid opening adult-only apps.`;

    const contextSummary = JSON.stringify({
      userQuery: query.trim(),
      apps: availableApps ?? [],
      movies: availableMovies ?? [],
      profiles: availableProfiles ?? [],
      wallpapers: availableWallpapers ?? [],
    });

    const interaction = await getAiClient().interactions.create({
      model: "gemini-helium",
      input: contextSummary,
      system_instruction: systemInstruction,
      generation_config: { thinking_level: "minimal" },
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            action: {
              type: "string",
              enum: [
                "open_app",
                "play_movie",
                "search_movies",
                "toggle_light",
                "set_lights_cinema",
                "set_sleep_timer",
                "open_screensaver",
                "switch_profile",
                "enter_kids_mode",
                "change_language",
                "change_wallpaper",
                "open_settings",
                "open_report",
                "toggle_gaze",
                "show_weather",
                "answer",
              ],
            },
            reply: { type: "string" },
            targetId: { type: "string" },
            value: { type: "string" },
            searchTerm: { type: "string" },
            minutes: { type: "integer" },
            tab: { type: "string" },
          },
          required: ["action", "reply"],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      throw new Error("Empty response from assistant");
    }
    const parsed = JSON.parse(raw);
    res.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Assistant error";
    const status = message.includes("429") || message.includes("RESOURCE_EXHAUSTED") ? 429 : 500;
    res.status(status).json({ error: message });
  }
});

// Personalized Gemini Movie Recommendations based on active profile genres
app.post("/api/recommendations", async (req: Request, res: Response) => {
  if (!hasApiKey()) {
    res.status(503).json({ error: "GEMINI_API_KEY is not configured in Settings > Secrets." });
    return;
  }

  try {
    const { genres, isKidsMode, language, profileName } = req.body as {
      genres?: string[];
      isKidsMode?: boolean;
      language?: string;
      profileName?: string;
    };

    const langNames: Record<string, string> = {
      id: "Bahasa Indonesia",
      en: "English",
      ja: "Japanese",
      es: "Spanish",
    };
    const replyLang = langNames[language ?? "id"] ?? "Bahasa Indonesia";
    const safeClause = isKidsMode
      ? "CRITICAL: Kids Mode is ON. Recommend ONLY wholesome, family-safe G-rated animated or educational films suitable for children aged 5-10."
      : "Keep suggestions tasteful, cinematic, and well-matched to the user's favorite genres.";

    const interaction = await getAiClient().interactions.create({
      model: "gemini-helium",
      input: `Suggest 4 compelling film recommendations for ${profileName ?? "the viewer"} who loves: ${(genres ?? ["Sci-Fi", "Drama"]).join(", ")}. Write title (can keep original/localized title), genre, mood, and a crisp 1-sentence synopsis in ${replyLang}. ${safeClause}`,
      generation_config: { thinking_level: "low" },
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "array",
          items: {
            type: "object",
            properties: {
              title: { type: "string" },
              genre: { type: "string" },
              year: { type: "integer" },
              durationMin: { type: "integer" },
              rating: { type: "string", enum: ["G", "PG", "PG-13", "R"] },
              director: { type: "string" },
              synopsis: { type: "string" },
              palette: {
                type: "string",
                enum: ["slate", "amber", "emerald", "indigo", "rose", "ocean"],
              },
            },
            required: ["title", "genre", "year", "durationMin", "rating", "director", "synopsis", "palette"],
          },
        },
      },
    });

    const raw = interaction.output_text?.trim() || "[]";
    const movies = JSON.parse(raw);
    res.json({ movies });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Recommendation error";
    const status = message.includes("429") || message.includes("RESOURCE_EXHAUSTED") ? 429 : 500;
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  const isProduction =
    process.env.NODE_ENV === "production" || process.env.npm_lifecycle_event === "start";
  const distPath = path.resolve(process.cwd(), "dist");

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(path.join(distPath, "index.html"))) {
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  } else {
    app.get("*", (_req: Request, res: Response) => {
      res.status(200).send("Layar TV Launcher is running.");
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Layar TV Launcher server running on http://localhost:${PORT}`);
  });
}

startServer();
