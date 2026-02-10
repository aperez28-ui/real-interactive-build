import { Request, Response } from "express";
import { suggestStudyBlocks } from "../services/schedulerService.js";

export function buildSchedule(req: Request, res: Response) {
  const { tasks, weeklyAvailability } = req.body as {
    tasks: Array<{
      id: string;
      title: string;
      deadline: string;
      estimatedHours: number;
      difficulty: "Easy" | "Medium" | "Hard";
    }>;
    weeklyAvailability: Array<{ day: string; hours: number }>;
  };

  if (!tasks?.length || !weeklyAvailability?.length) {
    return res.status(400).json({ error: "Missing tasks or availability" });
  }

  const schedule = suggestStudyBlocks(tasks, weeklyAvailability);
  return res.json({ schedule });
}
