import { pgTable, text, serial, integer, boolean, timestamp, numeric, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Enums
export const userRoles = ["admin", "manager", "staff", "customer"] as const;
export const bookingStatus = ["pending", "confirmed", "cancelled", "completed"] as const;
export const paymentStatus = ["pending", "paid", "failed", "refunded"] as const;

// Users Table
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role", { enum: userRoles }).default("customer").notNull(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  walletBalance: numeric("wallet_balance").default("0").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Fields Table
export const fields = pgTable("fields", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // e.g., "5v5", "7v7"
  pricePerHour: numeric("price_per_hour").notNull(),
  location: text("location").notNull(),
  description: text("description"),
  images: text("images").array(), // Array of image URLs
  features: jsonb("features"), // e.g. { "lighting": true, "parking": true }
  isMaintenance: boolean("is_maintenance").default(false),
});

// Bookings Table
export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  fieldId: integer("field_id").notNull().references(() => fields.id),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  status: text("status", { enum: bookingStatus }).default("pending").notNull(),
  totalPrice: numeric("total_price").notNull(),
  paymentStatus: text("payment_status", { enum: paymentStatus }).default("pending").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Reviews Table
export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  fieldId: integer("field_id").notNull().references(() => fields.id),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const bookingsRelations = relations(bookings, ({ one }) => ({
  user: one(users, {
    fields: [bookings.userId],
    references: [users.id],
  }),
  field: one(fields, {
    fields: [bookings.fieldId],
    references: [fields.id],
  }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  user: one(users, {
    fields: [reviews.userId],
    references: [users.id],
  }),
  field: one(fields, {
    fields: [reviews.fieldId],
    references: [fields.id],
  }),
}));

// Schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, walletBalance: true }).extend({
  password: z.string().min(6, "كلمة المرور يجب أن تكون 6 أحرف على الأقل"),
  username: z.string().min(3, "اسم المستخدم يجب أن يكون 3 أحرف على الأقل"),
});
export const insertFieldSchema = createInsertSchema(fields).omit({ id: true });
export const insertBookingSchema = createInsertSchema(bookings).omit({ id: true, createdAt: true, paymentStatus: true });
export const insertReviewSchema = createInsertSchema(reviews).omit({ id: true, createdAt: true });

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Field = typeof fields.$inferSelect;
export type InsertField = z.infer<typeof insertFieldSchema>;
export type Booking = typeof bookings.$inferSelect;
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;

// API Types
export type LoginRequest = { username: string; password: string };
export type AuthResponse = User;

export type CreateBookingRequest = {
  fieldId: number;
  startTime: string; // ISO string
  endTime: string;   // ISO string
};

export type FieldAvailabilityResponse = {
  fieldId: number;
  date: string;
  availableSlots: { start: string; end: string }[];
};
