import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { loginSchema, insertUserSchema, insertHolidaySchema } from "@shared/schema";
import { z } from "zod";

// Middleware to verify if the user is authenticated
const isAuthenticated = (req: Request, res: Response, next: NextFunction) => {
  if (req.session && (req.session as any).user) {
    next();
  } else {
    res.status(401).json({ error: 'Unauthorized' });
  }
};

// Middleware to verify if the user is an admin
const isAdmin = (req: Request, res: Response, next: NextFunction) => {
  if ((req.session as any).user.isAdmin) {
    next();
  } else {
    res.status(403).json({ error: 'Admin access required' });
  }
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const isValidPassword = await storage.verifyPassword(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      (req.session as any).user = {
        id: user.id,
        username: user.username,
        isAdmin: user.isAdmin,
      };

      res.json({ 
        user: (req.session as any).user
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Failed to log out" });
      }
      res.json({ success: true });
    });
  });

  app.get("/api/auth/me", isAuthenticated, (req, res) => {
    res.json({ user: (req.session as any).user });
  });

  // User management routes (admin only)
  app.get("/api/users", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      const sanitizedUsers = users.map(({ password, ...user }) => user);
      res.json(sanitizedUsers);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  app.post("/api/users", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const existingUser = await storage.getUserByUsername(userData.username);
      
      if (existingUser) {
        return res.status(400).json({ error: "Username already exists" });
      }

      const user = await storage.createUser(userData);
      const { password, ...sanitizedUser } = user;
      res.json(sanitizedUser);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Failed to create user" });
    }
  });

  app.put("/api/users/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const updates = insertUserSchema.partial().parse(req.body);
      
      const user = await storage.updateUser(id, updates);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const { password, ...sanitizedUser } = user;
      res.json(sanitizedUser);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Failed to update user" });
    }
  });

  app.delete("/api/users/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteUser(id);
      
      if (!deleted) {
        return res.status(404).json({ error: "User not found" });
      }

      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete user" });
    }
  });

  // Holiday routes
  app.get("/api/holidays/:year", isAuthenticated, async (req, res) => {
    try {
      const year = parseInt(req.params.year);
      const holidays = await storage.getHolidays(year);
      res.json(holidays);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch holidays" });
    }
  });

  app.post("/api/holidays", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const holidayData = insertHolidaySchema.parse(req.body);
      const holiday = await storage.createHoliday(holidayData);
      res.json(holiday);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Failed to create holiday" });
    }
  });
  
  // Weather API route
  app.get("/api/weather", isAuthenticated, async (req, res) => {
    try {
      // Using Open-Meteo API for Allen, TX weather data
      const lat = 33.1031;
      const lon = -96.6706;
      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,weathercode,precipitation_probability_max,wind_speed_10m_max&timezone=America/Chicago&forecast_days=7&temperature_unit=fahrenheit&wind_speed_unit=mph`;
      
      const response = await fetch(weatherUrl);
      if (!response.ok) {
        throw new Error(`Weather API responded with status ${response.status}`);
      }
      
      const weatherData = await response.json();
      res.json(weatherData);
    } catch (error) {
      console.error('Weather API error:', error);
      res.status(500).json({ error: "Failed to fetch weather data" });
    }
  });

  // News API route - Real cybersecurity news
  app.get("/api/news", isAuthenticated, async (req, res) => {
    try {
      const Parser = require('rss-parser');

      const parser = new Parser({
        customFields: {
          item: ['pubDate', 'description', 'content', 'contentSnippet']
        }
      });

      // Multiple cybersecurity RSS feeds for reliability
      const feeds = [
        'https://feeds.feedburner.com/TheHackersNews',
        'https://www.darkreading.com/rss.xml',
        'https://threatpost.com/feed/',
        'https://www.scmagazine.com/feed/',
        'https://cyware.com/allnews/feed'
      ];

      let allItems = [];

      // Fetch from multiple sources
      for (const feedUrl of feeds) {
        try {
          const feed = await parser.parseURL(feedUrl);
          const items = feed.items.slice(0, 3).map((item, index) => ({
            id: `${feed.title.toLowerCase().replace(/\s+/g, '-')}-${index}`,
            title: item.title,
            description: item.contentSnippet || item.description || item.content || 'No description available',
            publishedAt: item.pubDate || item.isoDate || new Date().toISOString(),
            source: feed.title,
            link: item.link
          }));
          allItems = [...allItems, ...items];
        } catch (feedError) {
          console.error(`Failed to fetch from ${feedUrl}:`, feedError.message);
          // Continue with other feeds
        }
      }

      // Sort by publication date (newest first) and limit to 8 items
      allItems.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
      const recentItems = allItems.slice(0, 8);

      // If no feeds worked, return fallback data
      if (recentItems.length === 0) {
        const fallbackItems = [
          {
            id: "fallback-1",
            title: "Real-Time Threat Intelligence Unavailable",
            description: "Unable to fetch live cybersecurity news. RSS feeds may be temporarily unavailable.",
            publishedAt: new Date().toISOString(),
            source: "System Alert"
          }
        ];
        return res.json(fallbackItems);
      }

      res.json(recentItems);
    } catch (error) {
      console.error("Failed to fetch news:", error);
      
      // Fallback error response
      const errorItems = [
        {
          id: "error-1",
          title: "News Feed Service Error",
          description: "Unable to retrieve live cybersecurity news at this time. Please check network connectivity.",
          publishedAt: new Date().toISOString(),
          source: "System Error"
        }
      ];
      
      res.json(errorItems);
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
