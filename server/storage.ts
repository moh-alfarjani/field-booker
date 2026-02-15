import { users, fields, bookings, reviews, type User, type InsertUser, type Field, type InsertField, type Booking, type InsertBooking, type Review, type InsertReview } from "@shared/schema";
import { db } from "./db";
import { eq, and, or, lt, gt, ne, gte, lte } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Fields
  getFields(): Promise<Field[]>;
  getField(id: number): Promise<Field | undefined>;
  createField(field: InsertField): Promise<Field>;

  // Bookings
  getBookings(): Promise<Booking[]>;
  getBookingsByField(fieldId: number): Promise<Booking[]>;
  createBooking(booking: InsertBooking): Promise<Booking>;
  
  // Reviews
  createReview(review: InsertReview): Promise<Review>;
  getReviewsByField(fieldId: number): Promise<Review[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getFields(): Promise<Field[]> {
    return await db.select().from(fields);
  }

  async getField(id: number): Promise<Field | undefined> {
    const [field] = await db.select().from(fields).where(eq(fields.id, id));
    return field;
  }

  async createField(field: InsertField): Promise<Field> {
    const [newField] = await db.insert(fields).values(field).returning();
    return newField;
  }

  async getBookings(): Promise<Booking[]> {
    return await db.select().from(bookings);
  }

  async getBookingsByField(fieldId: number): Promise<Booking[]> {
    return await db.select().from(bookings).where(eq(bookings.fieldId, fieldId));
  }

  async createBooking(booking: InsertBooking): Promise<Booking> {
    // Conflict check: (StartA < EndB) and (EndA > StartB)
    const existing = await db.select().from(bookings).where(
      and(
        eq(bookings.fieldId, booking.fieldId),
        ne(bookings.status, "cancelled"),
        and(
          lt(bookings.startTime, booking.endTime), // Existing start < New end
          gt(bookings.endTime, booking.startTime)  // Existing end > New start
        )
      )
    );

    if (existing.length > 0) {
      throw new Error("Conflict: Time slot already booked");
    }

    const [newBooking] = await db.insert(bookings).values(booking).returning();
    return newBooking;
  }

  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();
    return newReview;
  }

  async getReviewsByField(fieldId: number): Promise<Review[]> {
    return await db.select().from(reviews).where(eq(reviews.fieldId, fieldId));
  }
}

export const storage = new DatabaseStorage();
