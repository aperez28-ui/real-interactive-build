import { Router } from "express";
import { summarizeNotes, createFlashcards, createPracticeQuestions, chatTutor } from "../controllers/aiController.js";

export const aiRouter = Router();

aiRouter.post("/summarize", summarizeNotes);
aiRouter.post("/flashcards", createFlashcards);
aiRouter.post("/questions", createPracticeQuestions);
aiRouter.post("/chat", chatTutor);
