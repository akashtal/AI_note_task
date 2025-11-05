/**
 * Google Gemini AI Helper Module
 * Provides utility functions for AI operations using Google Gemini API
 */

import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "@/env";

// Initialize Gemini client with API key from environment
const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);

/**
 * Summarizes a given text using Gemini
 * @param text - The text to summarize
 * @returns A concise summary of the text
 */
export async function summarizeText(text: string): Promise<string> {
  try {
    // Use Gemini 2.0 Flash model (fast and efficient)
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });

    const prompt = `You are a helpful assistant that creates concise summaries. Provide a brief, clear summary of the following text in 2-3 sentences:\n\n${text}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const summary = response.text();

    return summary || "Unable to generate summary.";
  } catch (error) {
    console.error("Error in summarizeText:", error);
    throw new Error("Failed to generate summary. Please try again.");
  }
}

/**
 * Improves the grammar and clarity of a given text
 * @param text - The text to improve
 * @returns An improved version of the text
 */
export async function improveText(text: string): Promise<string> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });

    const prompt = `You are an expert editor. Improve the grammar, clarity, and readability of the following text while maintaining its original meaning and tone. Keep the same length and structure. Only return the improved text, nothing else:\n\n${text}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const improvedText = response.text();

    return improvedText || "Unable to improve text.";
  } catch (error) {
    console.error("Error in improveText:", error);
    throw new Error("Failed to improve text. Please try again.");
  }
}

/**
 * Generates relevant tags for a given text
 * @param text - The text to generate tags for
 * @returns An array of relevant tags
 */
export async function generateTags(text: string): Promise<string[]> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });

    const prompt = `Generate 3-5 single-word or short-phrase tags that best describe the main topics or themes in this content. Return ONLY the tags as a comma-separated list, nothing else:\n\n${text}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const content = response.text();

    // Parse the comma-separated tags
    const tags = content
      .split(",")
      .map((tag) => tag.trim().toLowerCase())
      .filter((tag) => tag.length > 0 && tag.length < 30); // Reasonable tag length

    return tags.slice(0, 5); // Return max 5 tags
  } catch (error) {
    console.error("Error in generateTags:", error);
    throw new Error("Failed to generate tags. Please try again.");
  }
}

