/**
 * Hono API Routes Handler
 * Handles all /api/** routes using Hono.js framework
 */

import { Hono } from "hono";
import { handle } from "hono/vercel";
import { getServerSession } from "@/server/auth";
import { getDb } from "@/server/db";
import { notes } from "@/server/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";

// Define context type with variables
type Variables = {
  userId: string;
};

// Create Hono app instance with context type
const app = new Hono<{ Variables: Variables }>().basePath("/api");

// Middleware: Authentication check
const authMiddleware = async (c: any, next: any) => {
  const session = await getServerSession();
  
  if (!session?.user?.id) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  
  // Store user ID in context for route handlers
  c.set("userId", session.user.id);
  await next();
};

// ============================================
// NOTES API ROUTES
// ============================================

// Validation schemas
const createNoteSchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Title is too long"),
  content: z.string().min(1, "Content is required").max(50000, "Content is too long"),
  tags: z.array(z.string()).optional().default([]),
});

const updateNoteSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  content: z.string().min(1).max(50000).optional(),
  tags: z.array(z.string()).optional(),
  isArchived: z.boolean().optional(),
});

// GET /api/notes - Get all notes for the authenticated user
app.get("/notes", authMiddleware, async (c) => {
  try {
    const userId = c.get("userId") as string;
    const db = getDb();
    
    // Get query parameters for filtering and search
    const search = c.req.query("search") || "";
    const archived = c.req.query("archived") === "true";
    
    // Build query conditions
    const conditions = [eq(notes.userId, userId)];
    
    // Add archived filter
    conditions.push(eq(notes.isArchived, archived));
    
    // Fetch notes
    let userNotes = await db
      .select()
      .from(notes)
      .where(and(...conditions))
      .orderBy(desc(notes.updatedAt));
    
    // Apply search filter in memory (for simplicity)
    if (search) {
      const searchLower = search.toLowerCase();
      userNotes = userNotes.filter(
        (note) =>
          note.title.toLowerCase().includes(searchLower) ||
          note.content.toLowerCase().includes(searchLower)
      );
    }
    
    return c.json({ notes: userNotes }, 200);
  } catch (error) {
    console.error("Error fetching notes:", error);
    return c.json({ error: "Failed to fetch notes" }, 500);
  }
});

// GET /api/notes/:id - Get a specific note
app.get("/notes/:id", authMiddleware, async (c) => {
  try {
    const userId = c.get("userId") as string;
    const noteId = c.req.param("id");
    const db = getDb();
    
    const [note] = await db
      .select()
      .from(notes)
      .where(and(eq(notes.id, noteId), eq(notes.userId, userId)))
      .limit(1);
    
    if (!note) {
      return c.json({ error: "Note not found" }, 404);
    }
    
    return c.json({ note }, 200);
  } catch (error) {
    console.error("Error fetching note:", error);
    return c.json({ error: "Failed to fetch note" }, 500);
  }
});

// POST /api/notes - Create a new note
app.post(
  "/notes",
  authMiddleware,
  zValidator("json", createNoteSchema),
  async (c) => {
    try {
      const userId = c.get("userId") as string;
      const data = c.req.valid("json");
      const db = getDb();
      
      const [newNote] = await db
        .insert(notes)
        .values({
          userId,
          title: data.title,
          content: data.content,
          tags: data.tags,
        })
        .returning();
      
      return c.json({ note: newNote }, 201);
    } catch (error) {
      console.error("Error creating note:", error);
      return c.json({ error: "Failed to create note" }, 500);
    }
  }
);

// PATCH /api/notes/:id - Update a note
app.patch(
  "/notes/:id",
  authMiddleware,
  zValidator("json", updateNoteSchema),
  async (c) => {
    try {
      const userId = c.get("userId") as string;
      const noteId = c.req.param("id");
      const data = c.req.valid("json");
      const db = getDb();
      
      // Check if note exists and belongs to user
      const [existingNote] = await db
        .select()
        .from(notes)
        .where(and(eq(notes.id, noteId), eq(notes.userId, userId)))
        .limit(1);
      
      if (!existingNote) {
        return c.json({ error: "Note not found" }, 404);
      }
      
      // Update the note
      const [updatedNote] = await db
        .update(notes)
        .set({
          ...data,
          updatedAt: new Date(),
        })
        .where(and(eq(notes.id, noteId), eq(notes.userId, userId)))
        .returning();
      
      return c.json({ note: updatedNote }, 200);
    } catch (error) {
      console.error("Error updating note:", error);
      return c.json({ error: "Failed to update note" }, 500);
    }
  }
);

// DELETE /api/notes/:id - Delete a note
app.delete("/notes/:id", authMiddleware, async (c) => {
  try {
    const userId = c.get("userId") as string;
    const noteId = c.req.param("id");
    const db = getDb();
    
    // Check if note exists and belongs to user
    const [existingNote] = await db
      .select()
      .from(notes)
      .where(and(eq(notes.id, noteId), eq(notes.userId, userId)))
      .limit(1);
    
    if (!existingNote) {
      return c.json({ error: "Note not found" }, 404);
    }
    
    // Delete the note
    await db
      .delete(notes)
      .where(and(eq(notes.id, noteId), eq(notes.userId, userId)));
    
    return c.json({ message: "Note deleted successfully" }, 200);
  } catch (error) {
    console.error("Error deleting note:", error);
    return c.json({ error: "Failed to delete note" }, 500);
  }
});

// Export handlers for Next.js
export const GET = handle(app);
export const POST = handle(app);
export const PATCH = handle(app);
export const DELETE = handle(app);
