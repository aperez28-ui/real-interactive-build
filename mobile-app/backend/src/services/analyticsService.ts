export function buildProgressInsight(
  tasks: Array<{ id: string; deadline: string; status: "todo" | "in_progress" | "done" }>,
  history: Array<{ date: string; completed: number; total: number }>
) {
  const completionRate =
    history.reduce((acc, entry) => acc + entry.completed / Math.max(1, entry.total), 0) /
    history.length;

  const upcoming = tasks.filter((task) => task.status !== "done");
  const overdue = upcoming.filter((task) => new Date(task.deadline).getTime() < Date.now());

  let risk: "low" | "medium" | "high" = "low";
  if (completionRate < 0.6 || overdue.length > 0) risk = "high";
  else if (completionRate < 0.8) risk = "medium";

  return {
    completionRate: Math.round(completionRate * 100),
    overdue: overdue.length,
    upcoming: upcoming.length,
    risk,
    recommendation:
      risk === "high"
        ? "Increase study blocks and reduce new tasks."
        : "Maintain current pace and check daily." ,
  };
}
