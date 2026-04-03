import { eq, desc, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, documents, busSchedules, userFiles, Document, BusSchedule, UserFile } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============ File Storage Helpers ============

/**
 * Create a new document record
 */
export async function createDocument(data: {
  userId: number;
  fileName: string;
  fileKey: string;
  fileUrl: string;
  fileSize?: number;
  mimeType?: string;
  documentType?: "bus_schedule" | "notice" | "other";
  description?: string;
  isPublic?: "yes" | "no";
}): Promise<Document | null> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create document: database not available");
    return null;
  }

  try {
    const result = await db.insert(documents).values(data);
    const inserted = await db
      .select()
      .from(documents)
      .where(eq(documents.id, result[0].insertId as number))
      .limit(1);
    return inserted.length > 0 ? inserted[0] : null;
  } catch (error) {
    console.error("[Database] Failed to create document:", error);
    throw error;
  }
}

/**
 * Get all public documents
 */
export async function getPublicDocuments(): Promise<Document[]> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get documents: database not available");
    return [];
  }

  try {
    return await db
      .select()
      .from(documents)
      .where(eq(documents.isPublic, "yes"))
      .orderBy(desc(documents.uploadedAt));
  } catch (error) {
    console.error("[Database] Failed to get public documents:", error);
    return [];
  }
}

/**
 * Get user's documents
 */
export async function getUserDocuments(userId: number): Promise<Document[]> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get documents: database not available");
    return [];
  }

  try {
    return await db
      .select()
      .from(documents)
      .where(eq(documents.userId, userId))
      .orderBy(desc(documents.uploadedAt));
  } catch (error) {
    console.error("[Database] Failed to get user documents:", error);
    return [];
  }
}

/**
 * Delete a document
 */
export async function deleteDocument(documentId: number, userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot delete document: database not available");
    return false;
  }

  try {
    await db
      .delete(documents)
      .where(and(eq(documents.id, documentId), eq(documents.userId, userId)));
    return true;
  } catch (error) {
    console.error("[Database] Failed to delete document:", error);
    return false;
  }
}

// ============ Bus Schedule Helpers ============

/**
 * Create a new bus schedule version
 */
export async function createBusSchedule(data: {
  documentId?: number;
  scheduleData: any;
  version: string;
  createdBy: number;
}): Promise<BusSchedule | null> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create schedule: database not available");
    return null;
  }

  try {
    const result = await db.insert(busSchedules).values(data);
    const inserted = await db
      .select()
      .from(busSchedules)
      .where(eq(busSchedules.id, result[0].insertId as number))
      .limit(1);
    return inserted.length > 0 ? inserted[0] : null;
  } catch (error) {
    console.error("[Database] Failed to create bus schedule:", error);
    throw error;
  }
}

/**
 * Get the active bus schedule
 */
export async function getActiveBusSchedule(): Promise<BusSchedule | null> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get schedule: database not available");
    return null;
  }

  try {
    const result = await db
      .select()
      .from(busSchedules)
      .where(eq(busSchedules.isActive, "yes"))
      .orderBy(desc(busSchedules.createdAt))
      .limit(1);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[Database] Failed to get active schedule:", error);
    return null;
  }
}

/**
 * Get all bus schedule versions
 */
export async function getBusScheduleVersions(): Promise<BusSchedule[]> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get schedules: database not available");
    return [];
  }

  try {
    return await db
      .select()
      .from(busSchedules)
      .orderBy(desc(busSchedules.createdAt));
  } catch (error) {
    console.error("[Database] Failed to get bus schedules:", error);
    return [];
  }
}

// ============ User Files Helpers ============

/**
 * Create a user file record
 */
export async function createUserFile(data: {
  userId: number;
  fileName: string;
  fileKey: string;
  fileUrl: string;
  fileSize?: number;
  mimeType?: string;
  fileCategory?: "schedule" | "document" | "image" | "other";
  description?: string;
}): Promise<UserFile | null> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create user file: database not available");
    return null;
  }

  try {
    const result = await db.insert(userFiles).values(data);
    const inserted = await db
      .select()
      .from(userFiles)
      .where(eq(userFiles.id, result[0].insertId as number))
      .limit(1);
    return inserted.length > 0 ? inserted[0] : null;
  } catch (error) {
    console.error("[Database] Failed to create user file:", error);
    throw error;
  }
}

/**
 * Get user's files
 */
export async function getUserFiles(userId: number): Promise<UserFile[]> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user files: database not available");
    return [];
  }

  try {
    return await db
      .select()
      .from(userFiles)
      .where(eq(userFiles.userId, userId))
      .orderBy(desc(userFiles.uploadedAt));
  } catch (error) {
    console.error("[Database] Failed to get user files:", error);
    return [];
  }
}

/**
 * Delete a user file
 */
export async function deleteUserFile(fileId: number, userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot delete user file: database not available");
    return false;
  }

  try {
    await db
      .delete(userFiles)
      .where(and(eq(userFiles.id, fileId), eq(userFiles.userId, userId)));
    return true;
  } catch (error) {
    console.error("[Database] Failed to delete user file:", error);
    return false;
  }
}
