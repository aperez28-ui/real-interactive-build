import { Request, Response } from "express";
import { randomUUID } from "crypto";
import { query } from "../db.js";

type Task = {
  id: string;
  title: string;
  deadline: string;
  estimatedHours: number;
  difficulty: "Easy" | "Medium" | "Hard";
  status: "todo" | "in_progress" | "done";
};

function getUserId(req: Request) {
  return (req as Request & { userId?: string }).userId;
}

export function listTasks(_req: Request, res: Response) {
  const userId = getUserId(_req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  (async () => {
    const tasks = await query<Task>(
      "SELECT id, title, deadline, estimated_hours as \"estimatedHours\", difficulty, status FROM tasks WHERE user_id = $1 ORDER BY deadline ASC",
      [userId]
    );
    res.json({ tasks });
  })().catch(() => res.status(500).json({ error: "Unable to load tasks" }));
}

export function createTask(req: Request, res: Response) {
  const { title, deadline, estimatedHours, difficulty } = req.body as Partial<Task>;
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  if (!title || !deadline || !estimatedHours || !difficulty) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  (async () => {
    const id = randomUUID();
    const status = "todo";
    await query(
      "INSERT INTO tasks (id, user_id, title, deadline, estimated_hours, difficulty, status) VALUES ($1, $2, $3, $4, $5, $6, $7)",
      [id, userId, title, deadline, estimatedHours, difficulty, status]
    );
    return res.status(201).json({
      task: { id, title, deadline, estimatedHours, difficulty, status },
    });
  })().catch(() => res.status(500).json({ error: "Unable to create task" }));
}

export function updateTask(req: Request, res: Response) {
  const { id } = req.params;
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  (async () => {
    const updates = req.body as Partial<Task>;
    const rows = await query<Task>(
      "SELECT id, title, deadline, estimated_hours as \"estimatedHours\", difficulty, status FROM tasks WHERE id = $1 AND user_id = $2",
      [id, userId]
    );
    const task = rows[0];
    if (!task) return res.status(404).json({ error: "Task not found" });

    const merged = { ...task, ...updates } as Task;
    await query(
      "UPDATE tasks SET title=$1, deadline=$2, estimated_hours=$3, difficulty=$4, status=$5 WHERE id=$6 AND user_id=$7",
      [merged.title, merged.deadline, merged.estimatedHours, merged.difficulty, merged.status, id, userId]
    );
    return res.json({ task: merged });
  })().catch(() => res.status(500).json({ error: "Unable to update task" }));
}

export function deleteTask(req: Request, res: Response) {
  const { id } = req.params;
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  (async () => {
    const rows = await query<Task>(
      "SELECT id, title, deadline, estimated_hours as \"estimatedHours\", difficulty, status FROM tasks WHERE id = $1 AND user_id = $2",
      [id, userId]
    );
    const task = rows[0];
    if (!task) return res.status(404).json({ error: "Task not found" });

    await query("DELETE FROM tasks WHERE id=$1 AND user_id=$2", [id, userId]);
    return res.json({ deleted: task });
  })().catch(() => res.status(500).json({ error: "Unable to delete task" }));
}
