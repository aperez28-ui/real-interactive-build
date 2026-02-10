import { apiPost } from "./api";

export async function getProgressInsight() {
  const tasks = [
    { id: "task_1", deadline: "2026-02-15", status: "in_progress" },
    { id: "task_2", deadline: "2026-02-12", status: "todo" },
  ];
  const completionHistory = [
    { date: "2026-02-03", completed: 2, total: 3 },
    { date: "2026-02-04", completed: 1, total: 2 },
    { date: "2026-02-05", completed: 3, total: 4 },
  ];

  return apiPost<{ insight: { completionRate: number; overdue: number; upcoming: number; risk: string; recommendation: string } }>(
    "/analytics/progress",
    { tasks, completionHistory }
  );
}
