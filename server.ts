import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import { nanoid } from "nanoid";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Simple JSON Database Path
const DB_PATH = path.join(__dirname, "db.json");

// Initialize DB
if (!fs.existsSync(DB_PATH)) {
  fs.writeFileSync(DB_PATH, JSON.stringify({ urls: [] }, null, 2));
}

function getUrls() {
  return JSON.parse(fs.readFileSync(DB_PATH, "utf-8")).urls;
}

function saveUrls(urls: any[]) {
  fs.writeFileSync(DB_PATH, JSON.stringify({ urls }, null, 2));
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post("/api/shorten", async (req, res) => {
    const { originalUrl } = req.body;
    if (!originalUrl) return res.status(400).json({ error: "URL required" });

    // Try to fetch title for SEO preview
    let title = "External Link";
    try {
      const response = await fetch(originalUrl, { 
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; SwiftLinkBot/1.0; +http://swiftlink.app)' },
        signal: AbortSignal.timeout(3000) 
      });
      const html = await response.text();
      const match = html.match(/<title>(.*?)<\/title>/i);
      if (match && match[1]) {
        title = match[1].trim();
      }
    } catch (e) {
      console.log("Could not fetch title:", e);
    }

    const urls = getUrls();
    const id = nanoid(6);
    const newUrl = {
      id,
      originalUrl,
      title,
      createdAt: new Date().toISOString(),
      clicks: 0
    };

    urls.push(newUrl);
    saveUrls(urls);

    res.json({ shortUrl: `${id}`, id });
  });

  app.get("/api/url/:id", (req, res) => {
    const urls = getUrls();
    const url = urls.find((u: any) => u.id === req.params.id);
    if (!url) return res.status(404).json({ error: "Not found" });
    res.json(url);
  });

  // Analytics increment
  app.post("/api/url/:id/click", (req, res) => {
    const urls = getUrls();
    const url = urls.find((u: any) => u.id === req.params.id);
    if (url) {
      url.clicks += 1;
      saveUrls(urls);
    }
    res.sendStatus(200);
  });

  // Handle Redirects with SEO optimization
  // We don't do a direct 301/302 redirect here, instead we serve the React app
  // The React app will handle the Interstitial logic (countdown + ads)
  // But we serve it with dynamic Meta Tags if possible
  app.get("/:id", (req, res, next) => {
    const id = req.params.id;
    const urls = getUrls();
    const url = urls.find((u: any) => u.id === id);

    if (url && id.length === 6) {
      // It's a short URL. We serve the app. 
      // The frontend will see the path and render the Interstitial.
      return next(); 
    }
    next();
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
