/**
 * AI Summarize API Route
 * POST /api/ai/summarize
 * Generates a concise summary of the provided text
 */

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/server/auth";
import { summarizeText } from "@/lib/gemini";
import { z } from "zod";

// Request validation schema
const requestSchema = z.object({
  text: z.string().min(10, "Text must be at least 10 characters").max(10000, "Text is too long"),
});

export async function POST(req: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in." },
        { status: 401 }
      );
    }

    // Parse and validate request body
    const body = await req.json();
    const validation = requestSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const { text } = validation.data;

    // Generate summary using OpenAI
    const summary = await summarizeText(text);

    return NextResponse.json({ summary }, { status: 200 });
  } catch (error) {
    console.error("Error in /api/ai/summarize:", error);
    
    const errorMessage = error instanceof Error ? error.message : "Failed to generate summary";
    
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
