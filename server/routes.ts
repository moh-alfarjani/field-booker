import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { insertUserSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Auth Routes
  app.post(api.auth.register.path, async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const existing = await storage.getUserByUsername(userData.username);
      if (existing) {
        return res.status(400).json({ message: "Username already exists" });
      }
      const user = await storage.createUser(userData);
      // Log user in automatically
      req.session.userId = user.id;
      res.status(201).json(user);
    } catch (e) {
      if (e instanceof z.ZodError) {
        res.status(400).json(e.errors);
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  app.post(api.auth.login.path, async (req, res) => {
    const { username, password } = req.body;
    const user = await storage.getUserByUsername(username);
    
    if (!user || user.password !== password) {
      // In production, use bcrypt.compare here
      return res.status(401).json({ message: "Invalid credentials" });
    }

    req.session.userId = user.id;
    res.json(user);
  });

  app.post(api.auth.logout.path, (req, res) => {
    req.session.destroy(() => {
      res.sendStatus(200);
    });
  });

  app.get(api.auth.me.path, async (req, res) => {
    if (!req.session.userId) {
      return res.sendStatus(401);
    }
    const user = await storage.getUser(req.session.userId);
    if (!user) return res.sendStatus(401);
    res.json(user);
  });

  // Fields Routes
  app.get(api.fields.list.path, async (req, res) => {
    const fields = await storage.getFields();
    res.json(fields);
  });

  app.get(api.fields.get.path, async (req, res) => {
    const field = await storage.getField(parseInt(req.params.id));
    if (!field) return res.status(404).json({ message: "Field not found" });
    res.json(field);
  });

  app.post(api.fields.create.path, async (req, res) => {
    if (!req.session.userId) return res.sendStatus(401); // TODO: Check for admin role
    try {
      const fieldData = api.fields.create.input.parse(req.body);
      const field = await storage.createField(fieldData);
      res.status(201).json(field);
    } catch (e) {
      if (e instanceof z.ZodError) {
        res.status(400).json(e.errors);
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  // Bookings Routes
  app.post(api.bookings.create.path, async (req, res) => {
    if (!req.session.userId) return res.sendStatus(401);
    try {
      const bookingData = api.bookings.create.input.parse(req.body);
      
      // Calculate Price
      const field = await storage.getField(bookingData.fieldId);
      if (!field) return res.status(404).json({ message: "Field not found" });

      const start = new Date(bookingData.startTime);
      const end = new Date(bookingData.endTime);
      const durationHours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
      const totalPrice = (Number(field.pricePerHour) * durationHours).toFixed(2);

      const booking = await storage.createBooking({
        ...bookingData,
        userId: req.session.userId,
        status: "confirmed", // Auto confirm for now
        totalPrice: totalPrice,
        startTime: start,
        endTime: end,
      });
      res.status(201).json(booking);
    } catch (e: any) {
      if (e.message.includes("Conflict")) {
        res.status(409).json({ message: "Time slot already booked" });
      } else if (e instanceof z.ZodError) {
        res.status(400).json(e.errors);
      } else {
        res.status(500).json({ message: e.message });
      }
    }
  });

  app.get(api.bookings.list.path, async (req, res) => {
    const bookings = await storage.getBookings();
    res.json(bookings);
  });

  // Initial Seed
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const fields = await storage.getFields();
  if (fields.length === 0) {
    console.log("Seeding database...");
    
    // Create Admin
    const admin = await storage.getUserByUsername("admin");
    if (!admin) {
      await storage.createUser({
        username: "admin",
        password: "password123", // Plain text for demo
        name: "System Admin",
        email: "admin@fieldify.com",
        role: "admin",
        phone: "1234567890",
      });
    }

    // Create Fields
    await storage.createField({
      name: "Field A - 5v5",
      type: "5v5",
      pricePerHour: "50.00",
      location: "Main Branch, North Wing",
      description: "High quality artificial turf, floodlights available.",
      images: ["https://images.unsplash.com/photo-1529900748604-07564a03e7a6?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80"],
      features: { lighting: true, parking: true },
      isMaintenance: false,
    });

    await storage.createField({
      name: "Field B - 7v7",
      type: "7v7",
      pricePerHour: "80.00",
      location: "Main Branch, South Wing",
      description: "Standard grass pitch, perfect for leagues.",
      images: ["https://images.unsplash.com/photo-1459865264687-595d652de67e?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80"],
      features: { lighting: true, parking: true, locker_rooms: true },
      isMaintenance: false,
    });
    
    console.log("Seeding complete!");
  }
}
