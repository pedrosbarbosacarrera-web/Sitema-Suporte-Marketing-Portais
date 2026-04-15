import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, tickets } from "../drizzle/schema";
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

/**
 * Get the next ticket code (TK-001, TK-002, etc.)
 */
export async function getNextTicketCode(): Promise<string> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  // Get the highest ticket number
  const result: any = await db.execute(
    "SELECT COALESCE(MAX(CAST(SUBSTRING(code, 4) AS UNSIGNED)), 0) as maxNum FROM tickets"
  );
  
  const maxNum = result?.[0]?.maxNum || 0;
  const nextNum = maxNum + 1;
  
  // Format as TK-001, TK-002, etc.
  return `TK-${String(nextNum).padStart(3, "0")}`;
}

/**
 * Create a new ticket
 */
export async function createTicket(
  code: string,
  createdBy: string,
  problem: string,
  treatment: string | null,
  userId: number | null,
  priority: "Baixa" | "Média" | "Alta" | "Urgente" = "Média",
  previsao: Date | null = null
) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const result = await db.insert(tickets).values({
    code,
    createdBy,
    problem,
    treatment,
    userId: userId || null,
    priority,
    previsao,
    status: "Não visualizado",
  });

  return result;
}

/**
 * Get all tickets (for public access, return all tickets regardless of userId)
 */
export async function getUserTickets(userId: number) {
  const db = await getDb();
  if (!db) {
    return [];
  }

  // Return all tickets, not just for the specific user
  return await db
    .select()
    .from(tickets)
    .orderBy(tickets.createdAt);
}

/**
 * Get ticket by ID
 */
export async function getTicketById(ticketId: number) {
  const db = await getDb();
  if (!db) {
    return undefined;
  }

  const result = await db
    .select()
    .from(tickets)
    .where(eq(tickets.id, ticketId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Update ticket status
 */
export async function updateTicketStatus(
  ticketId: number,
  status: "Não visualizado" | "Em andamento" | "Concluído"
) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db
    .update(tickets)
    .set({ status, updatedAt: new Date() })
    .where(eq(tickets.id, ticketId));
}

/**
 * Update ticket
 */
export async function updateTicket(
  ticketId: number,
  data: { createdBy?: string; problem?: string; treatment?: string; status?: string; priority?: string; previsao?: Date | null }
) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const updateData: any = { updatedAt: new Date() };
  if (data.createdBy) updateData.createdBy = data.createdBy;
  if (data.problem) updateData.problem = data.problem;
  if (data.treatment) updateData.treatment = data.treatment;
  if (data.status) updateData.status = data.status;
  if (data.priority) updateData.priority = data.priority;
  if (data.previsao !== undefined) updateData.previsao = data.previsao;

  return await db
    .update(tickets)
    .set(updateData)
    .where(eq(tickets.id, ticketId));
}

/**
 * Delete ticket
 */
export async function deleteTicket(ticketId: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db.delete(tickets).where(eq(tickets.id, ticketId));
}
