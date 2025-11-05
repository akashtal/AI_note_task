/**
 * AI Tags API Route
 * POST /api/ai/tags
 * Auto-generates relevant tags for the provided text
 */

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/server/auth";
import { generateTags } from "@/lib/gemini";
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

    // Generate tags using OpenAI
    const tags = await generateTags(text);

    return NextResponse.json({ tags }, { status: 200 });
  } catch (error) {
    console.error("Error in /api/ai/tags:", error);
    
    const errorMessage = error instanceof Error ? error.message : "Failed to generate tags";
    
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
