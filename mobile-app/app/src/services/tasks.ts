import { apiDelete, apiGet, apiPost, apiPut } from "./api";
import type { Task } from "../../../shared/types";

export async function fetchTasks() {
  return apiGet<{ tasks: Task[] }>("/tasks");
}

export async function createTask(task: Omit<Task, "id">) {
  return apiPost<{ task: Task }>("/tasks", task);
}

export async function updateTask(id: string, updates: Partial<Task>) {
  return apiPut<{ task: Task }>(`/tasks/${id}`, updates);
}

export async function deleteTask(id: string) {
  return apiDelete<{ deleted: Task }>(`/tasks/${id}`);
}
