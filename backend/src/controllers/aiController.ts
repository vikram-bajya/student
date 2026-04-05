import { Request, Response } from "express";
import Anthropic from "@anthropic-ai/sdk";
import { prisma } from "../lib/prisma";

// Initialize Anthropic client with the server-side API key
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

/**
 * Controller: solveQuestion
 * Handles the streaming AI response for a specific question.
 * Implements Server-Sent Events (SSE).
 */
export const solveQuestion = async (req: Request, res: Response) => {
  const { question, paperId, subject, year, exam } = req.body;
  const user = req.user;

  if (!user || !user.id) {
    return res.status(401).json({ error: "Authentication required" });
  }

  try {
    // 1. Setup SSE headers
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    // 2. Build the AI expert prompt
    const systemPrompt = `You are an expert Indian competitive exam coach specialising in ${exam}. 
Explain the answer to this Previous Year Question clearly, step by step. 
Follow this strict structure:
1. GIVE THE CORRECT ANSWER FIRST (A, B, C, or D).
2. STEP-BY-STEP SOLUTION: Break down the logic.
3. OPTION ANALYSIS: Briefly explain why other options are incorrect if it's an MCQ.
4. KEY CONCEPT: One sentence on the core concept to remember.
Use simple, clear English. Be concise but complete. Do not hallucinate.`;

    const userMessage = `Question from ${exam} (${year}, ${subject}):\n\n${question}`;

    // 3. Initiate the Anthropic Stream
    const stream = anthropic.messages.stream({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1500,
      system: systemPrompt,
      messages: [{ role: "user", content: userMessage }],
    });

    // 4. Handle text chunks and send back via SSE
    stream.on("text", (text) => {
      res.write(`data: ${JSON.stringify({ chunk: text })}\n\n`);
    });

    // 5. When the stream is complete
    stream.on("end", async () => {
      // Log the usage in the database
      try {
        await prisma.user.update({
          where: { id: user.id },
          data: {
            aiQueryCount: { increment: 1 },
          },
        });
        
        // Also save to AiQuery log for analytics/caching
        await prisma.$executeRaw`
          INSERT INTO "AiQuery" (id, "userId", "paperId", "userMessage", "aiResponse", "createdAt")
          VALUES (md5(random()::text)::uuid::text, ${user.id}, ${paperId || null}, ${question}, 'Full response saved on client', NOW())
        `;
      } catch (dbError) {
        console.error("[AI Controller] Failed to update query count:", dbError);
      }

      res.write("data: [DONE]\n\n");
      res.end();
    });

    // 6. Handle errors
    stream.on("error", (error) => {
      console.error("[AI Controller] Stream Error:", error);
      if (!res.headersSent) {
        res.status(500).json({ error: "AI service failed to respond" });
      } else {
        res.write("data: [ERROR]\n\n");
        res.end();
      }
    });

  } catch (error: any) {
    console.error("[AI Controller] Global Error:", error);
    if (!res.headersSent) {
      res.status(500).json({ error: error.message || "Internal Server Error" });
    }
  }
};
