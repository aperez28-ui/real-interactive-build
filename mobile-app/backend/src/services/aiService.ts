import OpenAI from "openai";

const apiKey = process.env.OPENAI_API_KEY || "";
const client = apiKey ? new OpenAI({ apiKey }) : null;
const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

async function callOpenAI(prompt: string) {
  if (!client) {
    throw new Error("OpenAI API key missing");
  }

  const response = await client.responses.create({
    model,
    input: prompt,
  });

  return response.output_text;
}

function safeJsonParse<T>(text: string, fallback: T): T {
  try {
    return JSON.parse(text) as T;
  } catch (err) {
    return fallback;
  }
}

export async function generateSummary(text: string) {
  if (!client) {
    return [
      `Key idea: ${text.slice(0, 60)}...`,
      "Supporting concept: Connect theory to real-world examples.",
      "Study tip: Review flashcards twice within 48 hours.",
    ];
  }

  const prompt = `Summarize the study text into 4-6 concise bullet points.\nReturn JSON: {"bullets": ["..."]}.\nText: ${text}`;
  const result = await callOpenAI(prompt);
  const parsed = safeJsonParse<{ bullets: string[] }>(result, { bullets: [] });
  return parsed.bullets.length ? parsed.bullets : [result];
}

export async function generateFlashcards(text: string) {
  if (!client) {
    return [
      { front: "Define photosynthesis", back: "Process where plants convert light into energy." },
      { front: "What is a derivative?", back: "Instantaneous rate of change." },
    ];
  }

  const prompt = `Create 4-6 flashcards from the text. Return JSON: {"flashcards":[{"front":"...","back":"..."}]}.\nText: ${text}`;
  const result = await callOpenAI(prompt);
  const parsed = safeJsonParse<{ flashcards: Array<{ front: string; back: string }> }>(result, {
    flashcards: [],
  });
  return parsed.flashcards.length ? parsed.flashcards : [{ front: "Flashcards", back: result }];
}

export async function generateQuestions(text: string) {
  if (!client) {
    return [
      "Explain the difference between mitosis and meiosis.",
      "Solve the integral of x^2 from 0 to 3.",
    ];
  }

  const prompt = `Write 4-6 practice questions from the text. Return JSON: {"questions": ["..."]}.\nText: ${text}`;
  const result = await callOpenAI(prompt);
  const parsed = safeJsonParse<{ questions: string[] }>(result, { questions: [] });
  return parsed.questions.length ? parsed.questions : [result];
}

export async function generateChatReply(
  message: string,
  tasks: Array<{ title: string; deadline: string }>
) {
  if (!client) {
    return "Here’s a quick plan: break the task into 3 chunks, schedule 25–30 min blocks, and review tomorrow.";
  }

  const taskList = tasks.length
    ? `User tasks: ${tasks.map((t) => `${t.title} (due ${t.deadline})`).join("; ")}.`
    : "No tasks provided.";
  const prompt = `You are a helpful academic coach. Reply in 2-4 concise sentences.\n${taskList}\nMessage: ${message}`;
  const result = await callOpenAI(prompt);
  return result.trim();
}
