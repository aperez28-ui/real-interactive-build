import { Request, Response } from "express";
import { generateSummary, generateFlashcards, generateQuestions, generateChatReply } from "../services/aiService.js";

export async function summarizeNotes(req: Request, res: Response) {
  const { text } = req.body as { text?: string };
  if (!text) return res.status(400).json({ error: "Missing text" });

  const summary = await generateSummary(text);
  return res.json({ summary });
}

export async function createFlashcards(req: Request, res: Response) {
  const { text } = req.body as { text?: string };
  if (!text) return res.status(400).json({ error: "Missing text" });

  const flashcards = await generateFlashcards(text);
  return res.json({ flashcards });
}

export async function createPracticeQuestions(req: Request, res: Response) {
  const { text } = req.body as { text?: string };
  if (!text) return res.status(400).json({ error: "Missing text" });

  const questions = await generateQuestions(text);
  return res.json({ questions });
}

export async function chatTutor(req: Request, res: Response) {
  const { message, tasks } = req.body as { message?: string; tasks?: Array<{ title: string; deadline: string }> };
  if (!message) return res.status(400).json({ error: "Missing message" });

  const reply = await generateChatReply(message, tasks || []);
  return res.json({ reply });
}
