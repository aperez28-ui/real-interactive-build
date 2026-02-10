export type Task = {
  id: string;
  title: string;
  deadline: string;
  estimatedHours: number;
  difficulty: "Easy" | "Medium" | "Hard";
  status?: "todo" | "in_progress" | "done";
};

export type StudyBlock = {
  id: string;
  taskId: string;
  start: string; // ISO
  end: string;   // ISO
  label: string;
};
