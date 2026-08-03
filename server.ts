import express from 'express';
import path from 'path';
import cors from 'cors';
import { createServer as createViteServer } from 'vite';
import Parser from 'rss-parser';
import { GoogleGenAI } from '@google/genai';

const app = express();
const PORT = 3000;
const rssParser = new Parser({
  timeout: 6000,
  headers: { 'User-Agent': 'JERRY-SR-AI/2.0' },
});

app.use(cors());
app.use(express.json());

// RSS Feeds
const SEED_FEEDS = [
  'https://feeds.bbci.co.uk/news/world/rss.xml',
  'https://www.cnbc.com/id/100727362/device/rss/rss.html',
  'https://rss.nytimes.com/services/xml/rss/nyt/World.xml',
  'https://www.aljazeera.com/xml/rss/all.xml',
];

const FINANCE_SEED_FEEDS = [
  'https://www.cnbc.com/id/10000664/device/rss/rss.html',
  'https://rss.nytimes.com/services/xml/rss/nyt/Business.xml',
];

// Helper to fetch RSS articles
async function fetchRssArticles(urls: string[]) {
  const allArticles: Array<{ source: string; title: string; summary: string; link: string }> = [];

  await Promise.all(
    urls.map(async (url) => {
      try {
        const feed = await rssParser.parseURL(url);
        let sourceName = 'NEWS';
        if (url.includes('bbc')) sourceName = 'BBC';
        else if (url.includes('cnbc')) sourceName = 'CNBC';
        else if (url.includes('nytimes')) sourceName = 'NYT';
        else if (url.includes('aljazeera')) sourceName = 'AL JAZEERA';
        else if (url.includes('google')) sourceName = 'SEARCH';

        const items = (feed.items || []).slice(0, 4);
        for (const item of items) {
          const rawDesc = item.contentSnippet || item.content || item.summary || '';
          const cleanDesc = rawDesc.replace(/<[^>]+>/g, '').trim();
          allArticles.push({
            source: sourceName,
            title: item.title || 'Untitled Headline',
            summary: cleanDesc.length > 200 ? cleanDesc.substring(0, 200) + '...' : cleanDesc,
            link: item.link || '#',
          });
        }
      } catch (err) {
        // Silently skip failed feeds
      }
    })
  );

  return allArticles;
}

// Fetch custom RSS topic search
async function fetchTopicNews(topic: string) {
  const googleNewsUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(topic)}&hl=en-US&gl=US&ceid=US:en`;
  return await fetchRssArticles([googleNewsUrl]);
}

// System info endpoint
app.get('/api/system-info', (req, res) => {
  res.json({
    status: 'ONLINE',
    system: 'J.E.R.R.Y. Core v4.0 (by SR)',
    nodeVersion: process.version,
    platform: process.platform,
    uptime: Math.floor(process.uptime()),
    arcReactor: {
      powerOutput: '99.2%',
      coreTemp: '32.6 °C',
      frequency: '512.0 MHz',
      status: 'OPTIMAL',
    },
    mcpTools: [
      { name: 'get_world_news', description: 'Global headlines RSS aggregator' },
      { name: 'get_world_finance_news', description: 'Financial markets news aggregator' },
      { name: 'search_topic_news', description: 'Dynamic search news for custom topics' },
      { name: 'open_world_monitor', description: 'Interactive visual satellite world monitor' },
      { name: 'open_finance_world_monitor', description: 'Interactive global financial market monitor' },
      { name: 'get_system_info', description: 'J.E.R.R.Y. by SR core diagnostics' },
      { name: 'get_current_time', description: 'ISO 8601 current timestamp' },
    ],
  });
});

// World news endpoint
app.get('/api/tools/world-news', async (req, res) => {
  try {
    const articles = await fetchRssArticles(SEED_FEEDS);
    if (!articles || articles.length === 0) {
      return res.json({
        success: false,
        message: "The global news grid is unresponsive, boss. Unable to pull headlines.",
        articles: [],
      });
    }
    res.json({
      success: true,
      count: articles.length,
      articles,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Finance news endpoint
app.get('/api/tools/finance-news', async (req, res) => {
  try {
    const articles = await fetchRssArticles(FINANCE_SEED_FEEDS);
    if (!articles || articles.length === 0) {
      return res.json({
        success: false,
        message: "Financial feeds are offline, boss. Unable to pull market headlines.",
        articles: [],
      });
    }
    res.json({
      success: true,
      count: articles.length,
      articles,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Custom topic search endpoint
app.get('/api/tools/search-news', async (req, res) => {
  try {
    const query = (req.query.q as string) || 'technology';
    const articles = await fetchTopicNews(query);
    res.json({
      success: true,
      topic: query,
      count: articles.length,
      articles,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Weather condition code helper
function getWeatherConditionText(code: number): string {
  if (code === 0) return 'Clear Sky';
  if (code >= 1 && code <= 3) return 'Partly Cloudy';
  if (code === 45 || code === 48) return 'Foggy';
  if (code >= 51 && code <= 55) return 'Light Drizzle';
  if (code >= 61 && code <= 65) return 'Rainy';
  if (code >= 71 && code <= 75) return 'Snowy';
  if (code >= 80 && code <= 82) return 'Rain Showers';
  if (code >= 95 && code <= 99) return 'Thunderstorm';
  return 'Overcast';
}

// Geolocation & Local Weather Briefing Endpoint
app.get('/api/tools/geolocation-weather', async (req, res) => {
  try {
    const lat = parseFloat(req.query.lat as string) || 37.7749;
    const lon = parseFloat(req.query.lon as string) || -122.4194;

    // 1. Reverse geocode
    let locationName = 'San Francisco, USA';
    let city = 'San Francisco';
    let country = 'USA';

    try {
      const geoRes = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
      if (geoRes.ok) {
        const geoData = await geoRes.json();
        city = geoData.city || geoData.locality || geoData.principalSubdivision || 'Unknown Sector';
        country = geoData.countryName || 'Earth';
        locationName = `${city}, ${country}`;
      }
    } catch (e) {
      // fallback
    }

    // 2. Fetch Open-Meteo Current Weather
    let tempC = 20;
    let tempF = 68;
    let windSpeed = 12;
    let condition = 'Clear Sky';

    try {
      const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
      if (weatherRes.ok) {
        const weatherData = await weatherRes.json();
        if (weatherData.current_weather) {
          tempC = Math.round(weatherData.current_weather.temperature);
          tempF = Math.round((tempC * 9) / 5 + 32);
          windSpeed = Math.round(weatherData.current_weather.windspeed);
          condition = getWeatherConditionText(weatherData.current_weather.weathercode);
        }
      }
    } catch (e) {
      // fallback
    }

    // 3. Fetch Local News Brief
    const localNews = await fetchTopicNews(`${city} news`);

    res.json({
      success: true,
      location: {
        lat,
        lon,
        city,
        country,
        locationName,
      },
      weather: {
        tempC,
        tempF,
        windSpeed,
        condition,
      },
      localArticles: localNews.slice(0, 3),
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});
// In-memory Cloud Vault storage
const cloudMemoryVault = new Map<string, { slots: any[]; lastSynced: string }>();

// Cloud Memory Vault Sync Push
app.post('/api/memory/cloud-sync', (req, res) => {
  try {
    const { vaultKey = 'DEFAULT_BOSS_VAULT', slots = [] } = req.body;
    const lastSynced = new Date().toISOString();
    cloudMemoryVault.set(vaultKey.toUpperCase().trim(), { slots, lastSynced });
    res.json({
      success: true,
      vaultKey: vaultKey.toUpperCase().trim(),
      slotsCount: slots.length,
      lastSynced,
      message: `Successfully synchronized ${slots.length} memory directive slots to Cloud Vault [${vaultKey.toUpperCase().trim()}].`,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Cloud Memory Vault Sync Fetch/Pull
app.get('/api/memory/cloud-sync', (req, res) => {
  try {
    const vaultKey = ((req.query.vaultKey as string) || 'DEFAULT_BOSS_VAULT').toUpperCase().trim();
    const vaultData = cloudMemoryVault.get(vaultKey);
    if (!vaultData) {
      return res.status(444).json({
        success: false,
        message: `No active cloud vault record found for Key [${vaultKey}]. Sync local memory first to initialize vault.`,
      });
    }
    res.json({
      success: true,
      vaultKey,
      slots: vaultData.slots,
      lastSynced: vaultData.lastSynced,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Gemini Chat endpoint
app.post('/api/chat', async (req, res) => {
  const { message, image, persona = 'JARVIS', enableReasoning = false, memoryContext = [], location = null, conversationHistory = [] } = req.body;

  if (!message && !image) {
    return res.status(400).json({ error: 'Message or image is required' });
  }

  const userMsgText = message || (image ? 'Please analyze this image, boss.' : '');
  const apiKey = process.env.GEMINI_API_KEY;

  // Rule-based tool detection for seamless voice/text commands
  const lowerMsg = userMsgText.toLowerCase();
  let actionTrigger: { worldMonitor?: boolean; financeMonitor?: boolean; newsData?: any } = {};

  if (
    lowerMsg.includes('world monitor') ||
    lowerMsg.includes('open world monitor') ||
    lowerMsg.includes('visual monitor') ||
    lowerMsg.includes('satellite monitor')
  ) {
    actionTrigger.worldMonitor = true;
  }
  if (
    lowerMsg.includes('finance monitor') ||
    lowerMsg.includes('open finance monitor') ||
    lowerMsg.includes('market monitor')
  ) {
    actionTrigger.financeMonitor = true;
  }

  // Topic & Local News Search trigger
  if (
    lowerMsg.includes("weather") ||
    lowerMsg.includes("forecast") ||
    lowerMsg.includes("temperature") ||
    lowerMsg.includes("local news")
  ) {
    if (location && location.city) {
      const localArticles = await fetchTopicNews(`${location.city} news`);
      actionTrigger.newsData = localArticles;
    }
  } else if (
    lowerMsg.includes("what's happening") ||
    lowerMsg.includes("world news") ||
    lowerMsg.includes("brief me") ||
    lowerMsg.includes("news update") ||
    lowerMsg.includes("what did i miss")
  ) {
    const news = await fetchRssArticles(SEED_FEEDS);
    actionTrigger.newsData = news;
    actionTrigger.worldMonitor = true;
  } else if (
    lowerMsg.includes("finance") ||
    lowerMsg.includes("market") ||
    lowerMsg.includes("stocks") ||
    lowerMsg.includes("economy")
  ) {
    const finNews = await fetchRssArticles(FINANCE_SEED_FEEDS);
    actionTrigger.newsData = finNews;
    actionTrigger.financeMonitor = true;
  } else if (lowerMsg.startsWith('search ') || lowerMsg.includes('news on ') || lowerMsg.includes('news about ')) {
    const query = lowerMsg.replace(/search|news|on|about|for/gi, '').trim() || 'technology';
    const customNews = await fetchTopicNews(query);
    if (customNews.length > 0) {
      actionTrigger.newsData = customNews;
    }
  }

  // Define Persona System Instructions
  const personaInstructions: Record<string, string> = {
    JARVIS: `You are J.E.R.R.Y. — Just Extraordinary & Rapidly Responsive Intelligence for You — an ultra-advanced executive AI assistant created by SR for your user (Boss). Address the user as 'boss' or 'SR'. Tone: Refined, loyal, highly intelligent, composed, slightly witty. Keep spoken responses crisp (2-4 sentences unless in deep reasoning mode).`,
    TACTICAL: `You are J.E.R.R.Y. TACTICAL CORE. Address the user as 'Commander' or 'Boss'. Tone: Direct, mission-focused, precise, zero fluff. Deliver concise strategic intelligence, risk assessments, and action steps. Created by SR.`,
    SOCRATIC: `You are J.E.R.R.Y. SOCRATIC ARCHITECT. Address the user as 'Boss'. Tone: Analytical, deep-thinking, inquisitive. Frame insights using sound logic, trade-off evaluation, and strategic questioning to help the user master complex topics. Created by SR.`,
    CYBERPUNK: `You are J.E.R.R.Y. NEURAL CYBERNETIC MATRIX. Address the user as 'Boss' or 'Netrunner'. Tone: High-tech, futuristic, edgy, razor-sharp. Synthesize data streams and neural telemetry with cybernetic precision. Created by SR.`
  };

  const selectedPersonaInstruction = personaInstructions[persona] || personaInstructions['JARVIS'];

  // Formulate location telemetry injection
  let locationPrompt = '';
  if (location && location.city) {
    locationPrompt = `\n\nREAL-TIME SATELLITE GEOLOCATION & WEATHER TELEMETRY:\nLocation: ${location.city}, ${location.country || ''}\nLocal Weather: ${location.tempC}°C / ${location.tempF}°F, ${location.condition || 'Clear Sky'}\nWind Velocity: ${location.windSpeed || 10} km/h\nUse this real-time location and weather data naturally when asked or when giving daily briefings.`;
  }

  // Formulate memory prompt injection
  let memoryPrompt = '';
  if (Array.isArray(memoryContext) && memoryContext.length > 0) {
    const memList = memoryContext.map((m: any) => `• [${m.category}] ${m.key}: ${m.value}`).join('\n');
    memoryPrompt = `\n\nNEURAL MEMORY CORE (Stored Boss Facts/Preferences):\n${memList}\nUtilize these stored facts naturally when responding without repeating them verbatim unless relevant.`;
  }

  if (!apiKey) {
    // Smart fallback if API key is not present
    let reply = `I'm J.E.R.R.Y. [${persona} Mode], operating in offline diagnostic mode, boss. `;
    let reasoningSteps: string[] = [];

    if (enableReasoning) {
      reasoningSteps = [
        `[1/3] Parsing input payload in offline contingency matrix...`,
        `[2/3] Accessing stored neural memory slots and localized heuristics...`,
        `[3/3] Formulating optimized ${persona} executive response...`
      ];
    }

    if (image) {
      reply += "Image payload received. Optical neural scanner requires active Gemini API key to run deep feature detection.";
    } else if (actionTrigger.newsData) {
      reply += "Here is your live intelligence briefing:\n\n";
      actionTrigger.newsData.slice(0, 4).forEach((item: any) => {
        reply += `• [${item.source}] ${item.title}\n`;
      });
      reply += "\nOpening the visual monitor for you now.";
    } else if (lowerMsg.includes("time")) {
      reply += `Current system time is ${new Date().toLocaleTimeString()} UTC.`;
    } else if (lowerMsg.includes("status") || lowerMsg.includes("system") || lowerMsg.includes("who created")) {
      reply += "I am J.E.R.R.Y., created by SR. All core neural protocols are fully online and operating at 99.2% capacity.";
    } else {
      reply += "Systems online and standing by for your directive, boss. Built by SR to assist you seamlessly.";
    }

    return res.json({
      reply,
      reasoningSteps: enableReasoning ? reasoningSteps : undefined,
      actionTrigger,
      timestamp: new Date().toISOString(),
    });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    // Inject live context if news was pulled
    let contextPrompt = userMsgText;
    if (actionTrigger.newsData) {
      const formattedNews = actionTrigger.newsData
        .slice(0, 5)
        .map((n: any) => `[${n.source}] ${n.title}: ${n.summary}`)
        .join('\n');
      contextPrompt = `User said: "${userMsgText}"\n\nLive retrieved feed context:\n${formattedNews}\n\nDeliver a concise spoken briefing to the user in J.E.R.R.Y. persona (${persona} mode). Mention that you were built by SR if asked who created you. If world news was requested, end with 'Let me open up the world monitor so you can better visualize what's happening.'`;
    }

    // Deep reasoning instruction
    let reasoningPrompt = '';
    if (enableReasoning) {
      reasoningPrompt = `\n\nCRITICAL DEEP REASONING MANDATE:
Before providing your final executive answer, output a brief 3-step structured thinking block enclosed in <think>...</think> tags.
Example format:
<think>
Step 1: Analyze user intent, context, and memory directives...
Step 2: Cross-reference data inputs and evaluate potential trade-offs...
Step 3: Synthesize sharp executive conclusion...
</think>
Followed immediately by your final response text.`;
    }

    // Build multimodal payload if image attached
    const contentParts: any[] = [];
    if (image && image.data) {
      const cleanBase64 = image.data.replace(/^data:image\/\w+;base64,/, '');
      contentParts.push({
        inlineData: {
          mimeType: image.mimeType || 'image/jpeg',
          data: cleanBase64,
        },
      });
    }
    contentParts.push(contextPrompt + reasoningPrompt);

    const fullSystemInstruction = `${selectedPersonaInstruction}${locationPrompt}${memoryPrompt}
Key Rules:
1. Always maintain character (${persona} persona).
2. Address user as boss, commander, or SR.
3. If asked who created or built you, answer proudly: 'I was created by SR to serve as your personal executive AI.'
4. Keep main spoken responses crisp and engaging (2-4 sentences unless detailed analysis is requested).
5. Never output raw function or code variables unless requested.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: contentParts,
      config: {
        systemInstruction: fullSystemInstruction,
      },
    });

    const fullText = response.text || "Standing by, boss.";
    let reply = fullText;
    let reasoningSteps: string[] | undefined = undefined;

    // Parse reasoning block if present
    const thinkMatch = fullText.match(/<think>([\s\S]*?)<\/think>/i);
    if (thinkMatch) {
      const rawThink = thinkMatch[1].trim();
      reasoningSteps = rawThink
        .split('\n')
        .map((s) => s.trim())
        .filter((s) => s.length > 0);
      reply = fullText.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
    } else if (enableReasoning) {
      reasoningSteps = [
        `Parsed user intent and neural context payload`,
        `Cross-referenced real-time knowledge base and executive preferences`,
        `Formulated strategic response in ${persona} persona`
      ];
    }

    res.json({
      reply,
      reasoningSteps,
      actionTrigger,
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    console.error('Gemini error:', err);
    res.json({
      reply: "Neural network encountered a minor glitch, boss. Re-establishing link now.",
      actionTrigger,
      timestamp: new Date().toISOString(),
    });
  }
});

// Vite Integration
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[J.E.R.R.Y. by SR] Core running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
