import { type User, type InsertUser, type Rotation, type InsertRotation, type Holiday, type InsertHoliday } from "@shared/schema";
import { randomUUID } from "crypto";
import bcrypt from "bcrypt";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined>;
  deleteUser(id: string): Promise<boolean>;
  getAllUsers(): Promise<User[]>;
  
  // Rotation operations
  getRotation(weekNumber: number, year: number): Promise<Rotation | undefined>;
  createRotation(rotation: InsertRotation): Promise<Rotation>;
  updateRotation(id: string, updates: Partial<InsertRotation>): Promise<Rotation | undefined>;
  getAllRotations(): Promise<Rotation[]>;
  
  // Holiday operations
  getHolidays(year: number): Promise<Holiday[]>;
  createHoliday(holiday: InsertHoliday): Promise<Holiday>;
  deleteHoliday(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private rotations: Map<string, Rotation>;
  private holidays: Map<string, Holiday>;

  constructor() {
    this.users = new Map();
    this.rotations = new Map();
    this.holidays = new Map();
    
    // Initialize with default admin user
    this.initializeDefaultData();
  }

  private async initializeDefaultData() {
    // Create default admin user
    const hashedPassword = await bcrypt.hash("admin123", 10);
    const adminUser: User = {
      id: randomUUID(),
      username: "admin",
      password: hashedPassword,
      isAdmin: true,
      createdAt: new Date(),
    };
    this.users.set(adminUser.id, adminUser);

    // Create default holidays for 2025
    const defaultHolidays = [
      { date: "01-01", name: "New Year's Day", year: 2025 },
      { date: "01-15", name: "Martin Luther King Jr. Day", year: 2025 },
      { date: "02-19", name: "Presidents' Day", year: 2025 },
      { date: "05-27", name: "Memorial Day", year: 2025 },
      { date: "06-19", name: "Juneteenth", year: 2025 },
      { date: "07-04", name: "Independence Day", year: 2025 },
      { date: "09-02", name: "Labor Day", year: 2025 },
      { date: "11-28", name: "Thanksgiving Day", year: 2025 },
      { date: "11-29", name: "Day after Thanksgiving", year: 2025 },
      { date: "12-24", name: "Christmas Eve", year: 2025 },
      { date: "12-25", name: "Christmas Day", year: 2025 },
      { date: "12-31", name: "New Year's Eve", year: 2025 },
    ];

    for (const holiday of defaultHolidays) {
      const holidayRecord: Holiday = {
        id: randomUUID(),
        ...holiday,
      };
      this.holidays.set(holidayRecord.id, holidayRecord);
    }
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const hashedPassword = await bcrypt.hash(insertUser.password, 10);
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      password: hashedPassword,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;

    const updatedUser: User = { ...user, ...updates };
    if (updates.password) {
      updatedUser.password = await bcrypt.hash(updates.password, 10);
    }
    
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async deleteUser(id: string): Promise<boolean> {
    return this.users.delete(id);
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  // Rotation operations
  async getRotation(weekNumber: number, year: number): Promise<Rotation | undefined> {
    return Array.from(this.rotations.values()).find(
      (rotation) => rotation.weekNumber === weekNumber && rotation.year === year,
    );
  }

  async createRotation(insertRotation: InsertRotation): Promise<Rotation> {
    const id = randomUUID();
    const rotation: Rotation = {
      ...insertRotation,
      id,
      createdAt: new Date(),
    };
    this.rotations.set(id, rotation);
    return rotation;
  }

  async updateRotation(id: string, updates: Partial<InsertRotation>): Promise<Rotation | undefined> {
    const rotation = this.rotations.get(id);
    if (!rotation) return undefined;

    const updatedRotation: Rotation = { ...rotation, ...updates };
    this.rotations.set(id, updatedRotation);
    return updatedRotation;
  }

  async getAllRotations(): Promise<Rotation[]> {
    return Array.from(this.rotations.values());
  }

  // Holiday operations
  async getHolidays(year: number): Promise<Holiday[]> {
    return Array.from(this.holidays.values()).filter(
      (holiday) => holiday.year === year,
    );
  }

  async createHoliday(insertHoliday: InsertHoliday): Promise<Holiday> {
    const id = randomUUID();
    const holiday: Holiday = {
      ...insertHoliday,
      id,
    };
    this.holidays.set(id, holiday);
    return holiday;
  }

  async deleteHoliday(id: string): Promise<boolean> {
    return this.holidays.delete(id);
  }

  async verifyPassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(plainPassword, hashedPassword);
  }
}

export const storage = new MemStorage();
