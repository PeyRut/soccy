import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, timestamp, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  isAdmin: boolean("is_admin").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const rotations = pgTable("rotations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  weekNumber: integer("week_number").notNull(),
  year: integer("year").notNull(),
  assignments: jsonb("assignments").notNull(),
  isRemotePeriod: boolean("is_remote_period").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const holidays = pgTable("holidays", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: text("date").notNull(), // Format: MM-DD
  name: text("name").notNull(),
  year: integer("year").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  isAdmin: true,
});

export const insertRotationSchema = createInsertSchema(rotations).pick({
  weekNumber: true,
  year: true,
  assignments: true,
  isRemotePeriod: true,
});

export const insertHolidaySchema = createInsertSchema(holidays).pick({
  date: true,
  name: true,
  year: true,
});

export const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertRotation = z.infer<typeof insertRotationSchema>;
export type Rotation = typeof rotations.$inferSelect;
export type InsertHoliday = z.infer<typeof insertHolidaySchema>;
export type Holiday = typeof holidays.$inferSelect;
export type LoginRequest = z.infer<typeof loginSchema>;
