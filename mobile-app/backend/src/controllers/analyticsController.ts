import { Request, Response } from "express";
import { buildProgressInsight } from "../services/analyticsService.js";

export function getProgressInsights(req: Request, res: Response) {
  const { tasks, completionHistory } = req.body as {
    tasks: Array<{ id: string; deadline: string; status: "todo" | "in_progress" | "done" }>;
    completionHistory: Array<{ date: string; completed: number; total: number }>;
  };

  if (!tasks?.length || !completionHistory?.length) {
    return res.status(400).json({ error: "Missing tasks or completion history" });
  }

  const insight = buildProgressInsight(tasks, completionHistory);
  return res.json({ insight });
}
