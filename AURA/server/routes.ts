import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import multer from "multer";
import { spawn } from "child_process";
import path from "path";
import fs from "fs";
import { promises as fsPromises } from "fs";

const OVERPASS_URL = "https://overpass-api.de/api/interpreter";
const OSRM_ROUTE_URL = "https://router.project-osrm.org/route/v1/driving";
const CO2_PER_KM_KG = 0.12;

// Ensure upload directory exists
const UPLOAD_DIR = '/tmp/uploads';
try {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
} catch (err) {
  console.error('Failed to create upload directory:', err);
}

// Configure multer for video uploads
const upload = multer({
  storage: multer.diskStorage({
    destination: '/tmp/uploads',
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, 'video-' + uniqueSuffix + path.extname(file.originalname));
    }
  }),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50 MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept video files only
    const allowedMimes = ['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/webm'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only video files are allowed'));
    }
  }
});

function haversine_km(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371.0;
  const dlat = (lat2 - lat1) * Math.PI / 180;
  const dlon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dlat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dlon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

const CATEGORY_MAP: Record<string, string[][]> = {
  hotel: [["tourism", "hotel"]],
  theatre: [["amenity", "theatre"]],
  park: [["leisure", "park"]],
  restaurant: [["amenity", "restaurant"]],
  hospital: [["amenity", "hospital"]],
  police: [["amenity", "police"]],
  atm: [["amenity", "atm"]],
  cafe: [["amenity", "cafe"]],
  bank: [["amenity", "bank"]],
  pharmacy: [["amenity", "pharmacy"]],
};

function buildOverpassQuery(lat: number, lon: number, radius_m: number, tagpairs: string[][], limit: number = 5, name_filter?: string): string {
  const parts: string[] = [];
  for (const [k, v] of tagpairs) {
    parts.push(`node["${k}"="${v}"](around:${radius_m},${lat},${lon});`);
    parts.push(`way["${k}"="${v}"](around:${radius_m},${lat},${lon});`);
    parts.push(`relation["${k}"="${v}"](around:${radius_m},${lat},${lon});`);
  }
  if (name_filter) {
    const nf = name_filter.replace(/"/g, "'");
    parts.push(`node["name"~"${nf}",i](around:${radius_m},${lat},${lon});`);
    parts.push(`way["name"~"${nf}",i](around:${radius_m},${lat},${lon});`);
    parts.push(`relation["name"~"${nf}",i](around:${radius_m},${lat},${lon});`);
  }
  const inner = parts.join("\n");
  const out_limit = `out center ${limit};`;
  return `[out:json][timeout:30];(${inner});${out_limit}`;
}

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/search", async (req, res) => {
    try {
      const { lat, lon, radius_m = 5000, category, max_results = 20, name } = req.body;
      
      if (!category) {
        return res.status(400).json({ error: "category required" });
      }

      const tagpairs = CATEGORY_MAP[category] || [["amenity", category]];
      const query = buildOverpassQuery(lat, lon, radius_m, tagpairs, max_results * 3, name);

      const headers = { "User-Agent": "AlertX/1.0 (contact@example.com)" };
      let resp;
      
      for (let attempt = 0; attempt < 3; attempt++) {
        resp = await fetch(OVERPASS_URL, {
          method: "POST",
          body: query,
          headers,
        });
        
        if (resp.status === 429) {
          await new Promise(resolve => setTimeout(resolve, 1000 + attempt * 2000));
          continue;
        }
        if (!resp.ok) throw new Error(`Overpass API error: ${resp.statusText}`);
        break;
      }

      const data: any = await resp!.json();
      const results: any[] = [];
      const seen = new Set<string>();

      for (const el of data.elements || []) {
        const el_lat = el.lat || (el.center?.lat);
        const el_lon = el.lon || (el.center?.lon);
        if (!el_lat || !el_lon) continue;

        const el_id = `${el.type}/${el.id}`;
        if (seen.has(el_id)) continue;
        seen.add(el_id);

        const tags = el.tags || {};
        const name = tags.name || tags.operator || "Unnamed";
        const dist = Math.round(haversine_km(lat, lon, el_lat, el_lon) * 1000) / 1000;

        results.push({
          id: el_id,
          name,
          lat: el_lat,
          lon: el_lon,
          distance_km: dist,
          tags
        });
      }

      results.sort((a, b) => a.distance_km - b.distance_km);
      const limited = results.slice(0, max_results);

      res.json({ count: limited.length, results: limited });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  async function osrmRouteBetween(a_lat: number, a_lon: number, b_lat: number, b_lon: number, alternatives = true) {
    const coords = `${a_lon},${a_lat};${b_lon},${b_lat}`;
    const params = new URLSearchParams({
      overview: "full",
      alternatives: alternatives ? "true" : "false",
      geometries: "geojson",
      annotations: "distance,duration"
    });
    
    const url = `${OSRM_ROUTE_URL}/${coords}?${params}`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`OSRM error: ${resp.statusText}`);
    return resp.json();
  }

  app.post("/api/planner", async (req, res) => {
    try {
      const { stops } = req.body;
      if (!stops || stops.length < 2) {
        return res.status(400).json({ error: "at least 2 stops required" });
      }

      const legs: any[] = [];
      let total_distance_km = 0;
      let total_co2_kg = 0;

      for (let i = 0; i < stops.length - 1; i++) {
        const a = stops[i];
        const b = stops[i + 1];
        
        const osrm = await osrmRouteBetween(a.lat, a.lon, b.lat, b.lon, true);
        const routes = (osrm.routes || []).map((r: any) => ({
          distance_km: Math.round(r.distance / 1000 * 1000) / 1000,
          duration_min: Math.round(r.duration / 60 * 100) / 100,
          geometry: r.geometry
        }));

        if (routes.length === 0) {
          legs.push({ from: a, to: b, error: "no route" });
          continue;
        }

        const eco = routes.reduce((min: any, r: any) => r.distance_km < min.distance_km ? r : min);
        const heavy = routes.reduce((max: any, r: any) => r.distance_km > max.distance_km ? r : max);
        
        const eco_co2 = Math.round(eco.distance_km * CO2_PER_KM_KG * 1000) / 1000;
        const heavy_co2 = Math.round(heavy.distance_km * CO2_PER_KM_KG * 1000) / 1000;
        
        total_distance_km += eco.distance_km;
        total_co2_kg += eco_co2;

        legs.push({
          from: a,
          to: b,
          routes,
          eco: { ...eco, co2_kg: eco_co2 },
          heavy: { ...heavy, co2_kg: heavy_co2 }
        });
      }

      res.json({
        legs,
        total_distance_km: Math.round(total_distance_km * 1000) / 1000,
        total_co2_kg: Math.round(total_co2_kg * 1000) / 1000
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  async function findSingle(lat: number, lon: number, category: string, radius_m = 3000) {
    const tagpairs = CATEGORY_MAP[category];
    if (!tagpairs) return null;

    const query = buildOverpassQuery(lat, lon, radius_m, tagpairs, 5);
    const headers = { "User-Agent": "AlertX/1.0" };
    
    const resp = await fetch(OVERPASS_URL, {
      method: "POST",
      body: query,
      headers,
    });
    
    if (!resp.ok) throw new Error(`Overpass API error: ${resp.statusText}`);
    const data: any = await resp.json();

    let best: any = null;
    let best_dist = Infinity;

    for (const el of data.elements || []) {
      const el_lat = el.lat || (el.center?.lat);
      const el_lon = el.lon || (el.center?.lon);
      if (!el_lat || !el_lon) continue;

      const name = (el.tags || {}).name || category.charAt(0).toUpperCase() + category.slice(1);
      const d = haversine_km(lat, lon, el_lat, el_lon);

      if (d < best_dist) {
        best_dist = d;
        best = { name, lat: el_lat, lon: el_lon, distance_km: Math.round(d * 1000) / 1000 };
      }
    }

    return best;
  }

  app.post("/api/auto_plan", async (req, res) => {
    try {
      const { lat, lon, radius_m = 3000, categories = ["hotel", "theatre", "park"] } = req.body;

      const stops: any[] = [{ name: "Current Location", lat, lon }];

      for (const cat of categories) {
        const result = await findSingle(lat, lon, cat, radius_m);
        if (result) stops.push(result);
      }

      const legs: any[] = [];

      for (let i = 0; i < stops.length - 1; i++) {
        const a = stops[i];
        const b = stops[i + 1];
        
        const osrm = await osrmRouteBetween(a.lat, a.lon, b.lat, b.lon, true);
        const routes = (osrm.routes || []).map((r: any) => ({
          distance_km: Math.round(r.distance / 1000 * 1000) / 1000,
          duration_min: Math.round(r.duration / 60 * 100) / 100,
          geometry: r.geometry
        }));

        if (routes.length === 0) {
          legs.push({ from: a, to: b, error: "no route" });
          continue;
        }

        const eco = routes.reduce((min: any, r: any) => r.distance_km < min.distance_km ? r : min);
        const heavy = routes.reduce((max: any, r: any) => r.distance_km > max.distance_km ? r : max);

        eco.co2_kg = Math.round(eco.distance_km * CO2_PER_KM_KG * 1000) / 1000;
        heavy.co2_kg = Math.round(heavy.distance_km * CO2_PER_KM_KG * 1000) / 1000;

        legs.push({ from: a, to: b, eco, heavy });
      }

      res.json({ stops, legs });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/chat", async (req, res) => {
    try {
      const message = (req.body.message || "").trim().toLowerCase();

      if (!message) {
        return res.json({ reply: "Say something (e.g. 'auto-plan')." });
      }

      if (message.includes("auto-plan") || message.includes("auto plan")) {
        return res.json({
          reply: "Auto-plan ready. I will find places from your center.",
          action: "auto_plan_suggest"
        });
      }

      if (message.includes("hotel")) {
        return res.json({
          reply: "Try 'Find Nearby' with category Hotels or say 'auto-plan' to generate a route."
        });
      }

      res.json({
        reply: "I can auto-plan routes for you. Try 'auto-plan' or select categories and click Find Nearby."
      });
    } catch (error: any) {
      res.status(500).json({ reply: "Error: " + error.message });
    }
  });

  // Video analysis endpoint
  // Proxy endpoints for Flask video analysis
  app.post("/api/analyze_video", upload.single('video'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No video uploaded' });
      }

      const FormData = (await import('form-data')).default;
      const formData = new FormData();
      
      // Forward the video file
      formData.append('video', fs.createReadStream(req.file.path), {
        filename: req.file.originalname,
        contentType: req.file.mimetype,
      });
      
      // Forward location data
      if (req.body.location) {
        formData.append('location', req.body.location);
      }

      // Make request to Flask server
      const fetch = (await import('node-fetch')).default;
      const response = await fetch('http://localhost:8000/analyze_video', {
        method: 'POST',
        body: formData as any,
        headers: formData.getHeaders(),
      });

      // Set streaming headers
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      // Stream the response back to client
      if (response.body) {
        // Handle both Node.js streams and Web streams
        const stream = response.body as any;
        if (stream.pipe) {
          // Node.js stream
          stream.pipe(res);
        } else {
          // Web ReadableStream - convert to async iterator
          const reader = stream.getReader();
          const decoder = new TextDecoder();
          
          try {
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              res.write(decoder.decode(value, { stream: true }));
            }
            res.end();
          } catch (err) {
            console.error('Stream error:', err);
            res.end();
          }
        }
      }

      // Clean up uploaded file after streaming
      setTimeout(() => {
        if (req.file?.path) {
          fs.unlink(req.file.path, () => {});
        }
      }, 1000);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/agent4_call", async (req, res) => {
    try {
      const fetch = (await import('node-fetch')).default;
      const response = await fetch('http://localhost:8000/agent4_call', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req.body),
      });

      // Set streaming headers
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      // Stream the response back to client
      if (response.body) {
        const stream = response.body as any;
        if (stream.pipe) {
          stream.pipe(res);
        } else {
          const reader = stream.getReader();
          const decoder = new TextDecoder();
          
          try {
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              res.write(decoder.decode(value, { stream: true }));
            }
            res.end();
          } catch (err) {
            console.error('Stream error:', err);
            res.end();
          }
        }
      }
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/analyze-video", upload.single('video'), async (req, res) => {
    let tempFilePath: string | null = null;
    
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No video file uploaded" });
      }

      tempFilePath = req.file.path;

      // Call Python script to analyze the video
      const pythonScriptPath = path.join(process.cwd(), 'server', 'python', 'video_analysis.py');
      
      const result = await new Promise<{ title: string; analysis: string }>((resolve, reject) => {
        const pythonProcess = spawn('python3', [pythonScriptPath, tempFilePath!]);
        
        let stdout = '';
        let stderr = '';

        pythonProcess.stdout.on('data', (data) => {
          stdout += data.toString();
        });

        pythonProcess.stderr.on('data', (data) => {
          stderr += data.toString();
        });

        pythonProcess.on('close', (code) => {
          if (code !== 0) {
            reject(new Error(`Python script failed: ${stderr}`));
            return;
          }

          try {
            const analysisResult = JSON.parse(stdout);
            if (analysisResult.error) {
              reject(new Error(analysisResult.error));
            } else {
              resolve(analysisResult);
            }
          } catch (e) {
            reject(new Error(`Failed to parse Python output: ${stdout}`));
          }
        });

        pythonProcess.on('error', (err) => {
          reject(new Error(`Failed to spawn Python process: ${err.message}`));
        });
      });

      // Clean up temp file
      if (tempFilePath) {
        await fsPromises.unlink(tempFilePath).catch(() => {});
      }

      res.json(result);
    } catch (error: any) {
      // Clean up temp file on error
      if (tempFilePath) {
        await fsPromises.unlink(tempFilePath).catch(() => {});
      }
      
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
