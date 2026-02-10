type Task = {
  id: string;
  title: string;
  deadline: string;
  estimatedHours: number;
  difficulty: "Easy" | "Medium" | "Hard";
};

type Availability = { day: string; hours: number };

type StudyBlock = {
  id: string;
  taskId: string;
  label: string;
  day: string;
  hours: number;
};

const difficultyWeight: Record<Task["difficulty"], number> = {
  Easy: 1,
  Medium: 1.25,
  Hard: 1.5,
};

export function suggestStudyBlocks(tasks: Task[], availability: Availability[]): StudyBlock[] {
  const remainingTasks = tasks.map((task) => ({ ...task }));
  const sortedTasks = [...remainingTasks].sort((a, b) => {
    const deadlineA = new Date(a.deadline).getTime();
    const deadlineB = new Date(b.deadline).getTime();
    if (deadlineA !== deadlineB) return deadlineA - deadlineB;
    return difficultyWeight[b.difficulty] - difficultyWeight[a.difficulty];
  });

  const blocks: StudyBlock[] = [];
  let blockId = 1;

  for (const slot of availability) {
    let remaining = slot.hours;

    for (const task of sortedTasks) {
      if (remaining <= 0) break;
      if (task.estimatedHours <= 0) continue;

      const chunk = Math.min(task.estimatedHours, Math.max(1, Math.round(remaining / 2)));
      task.estimatedHours -= chunk;
      remaining -= chunk;

      blocks.push({
        id: `block_${blockId++}`,
        taskId: task.id,
        label: `${task.title} (${chunk}h)` ,
        day: slot.day,
        hours: chunk,
      });
    }
  }

  return blocks;
}
