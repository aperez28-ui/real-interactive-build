import { apiPost } from "./api";

export async function summarizeText(text: string) {
  return apiPost<{ summary: string[] }>("/ai/summarize", { text });
}

export async function generateFlashcards(text: string) {
  return apiPost<{ flashcards: Array<{ front: string; back: string }> }>("/ai/flashcards", { text });
}

export async function generateQuestions(text: string) {
  return apiPost<{ questions: string[] }>("/ai/questions", { text });
}

export async function chatWithTutor(
  message: string,
  tasks: Array<{ id: string; title: string; deadline: string }> = []
) {
  return apiPost<{ reply: string }>("/ai/chat", { message, tasks });
}
