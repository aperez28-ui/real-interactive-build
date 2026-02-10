import { apiPost } from "./api";

export async function suggestSchedule(tasks: Array<{ id: string; title: string; deadline: string; estimatedHours: number; difficulty: "Easy" | "Medium" | "Hard" }>) {
  const weeklyAvailability = [
    { day: "Monday", hours: 2 },
    { day: "Tuesday", hours: 2 },
    { day: "Wednesday", hours: 2 },
    { day: "Thursday", hours: 2 },
    { day: "Friday", hours: 1 },
  ];

  return apiPost<{ schedule: Array<{ id: string; label: string; day: string; hours: number }> }>(
    "/scheduler/suggest",
    { tasks, weeklyAvailability }
  );
}
