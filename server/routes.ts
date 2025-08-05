import type { Express } from "express";
import { createServer, type Server } from "http";
import jwt from "jsonwebtoken";
import { storage } from "./storage";
import { loginSchema, insertUserSchema, insertHolidaySchema } from "@shared/schema";
import { z } from "zod";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// Middleware to verify JWT token
const authenticateToken = async (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    const user = await storage.getUser(decoded.userId);
    if (!user) {
      return res.status(401).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ error: 'Invalid token' });
  }
};

// Middleware to verify admin role
const requireAdmin = (req: any, res: any, next: any) => {
  if (!req.user.isAdmin) {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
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

      const token = jwt.sign(
        { userId: user.id, username: user.username, isAdmin: user.isAdmin },
        JWT_SECRET,
        { expiresIn: "24h" }
      );

      res.json({ 
        token, 
        user: { 
          id: user.id, 
          username: user.username, 
          isAdmin: user.isAdmin 
        } 
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/auth/verify", authenticateToken, (req: any, res) => {
    res.json({ 
      user: { 
        id: req.user.id, 
        username: req.user.username, 
        isAdmin: req.user.isAdmin 
      } 
    });
  });

  // User management routes (admin only)
  app.get("/api/users", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      const sanitizedUsers = users.map(({ password, ...user }) => user);
      res.json(sanitizedUsers);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  app.post("/api/users", authenticateToken, requireAdmin, async (req, res) => {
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

  app.put("/api/users/:id", authenticateToken, requireAdmin, async (req, res) => {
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

  app.delete("/api/users/:id", authenticateToken, requireAdmin, async (req, res) => {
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
  app.get("/api/holidays/:year", authenticateToken, async (req, res) => {
    try {
      const year = parseInt(req.params.year);
      const holidays = await storage.getHolidays(year);
      res.json(holidays);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch holidays" });
    }
  });

  app.post("/api/holidays", authenticateToken, requireAdmin, async (req, res) => {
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

  // Weather proxy route
  app.get("/api/weather", authenticateToken, async (req, res) => {
    try {
      const url = new URL('https://api.open-meteo.com/v1/forecast');
      url.search = new URLSearchParams({
        latitude: '33.1032',
        longitude: '-96.6706',
        daily: 'temperature_2m_max,temperature_2m_min,weathercode,precipitation_probability_max,wind_speed_10m_max',
        timezone: 'America/Chicago',
        wind_speed_unit: 'mph',
        temperature_unit: 'fahrenheit'
      }).toString();

      const response = await fetch(url.toString());
      const data = await response.json();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch weather data" });
    }
  });

  // News proxy route
  app.get("/api/news", authenticateToken, async (req, res) => {
    try {
      // Mock news data for now - in production you'd integrate with actual news APIs
      const mockNews = [
        {
          id: "1",
          title: "New Zero-Day Vulnerability Discovered in Enterprise Systems",
          description: "Security researchers have identified a critical vulnerability affecting major enterprise applications...",
          publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          thumbnail: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=100&h=100&fit=crop"
        },
        {
          id: "2",
          title: "Advanced Persistent Threat Group Targets Healthcare",
          description: "APT group launches sophisticated campaign against healthcare infrastructure...",
          publishedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
          thumbnail: "https://images.unsplash.com/photo-1563206767-5b18f218e8de?w=100&h=100&fit=crop"
        },
        {
          id: "3",
          title: "CISA Issues Emergency Directive on Critical Infrastructure",
          description: "Federal cybersecurity agency mandates immediate security measures...",
          publishedAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
          thumbnail: "https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=100&h=100&fit=crop"
        },
        {
          id: "4",
          title: "Major Data Breach Affects Millions of Users",
          description: "Large-scale breach exposes sensitive user information across multiple platforms...",
          publishedAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
          thumbnail: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=100&h=100&fit=crop"
        },
        {
          id: "5",
          title: "New Ransomware Variant Targets Small Businesses",
          description: "Emerging ransomware family focuses on small to medium enterprises...",
          publishedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
          thumbnail: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=100&h=100&fit=crop"
        }
      ];
      
      res.json(mockNews);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch news" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
