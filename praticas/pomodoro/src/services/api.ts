const BASE_URL = 'http://localhost:3333';

// ── Settings ──────────────────────────────────────────────

export type ApiSettings = {
  id: number;
  workTime: number;
  shortBreakTime: number;
  longBreakTime: number;
  updatedAt: string;
};

export async function fetchSettings(): Promise<ApiSettings> {
  const res = await fetch(`${BASE_URL}/settings`);
  if (!res.ok) throw new Error('Erro ao buscar configurações');
  return res.json() as Promise<ApiSettings>;
}

export async function saveSettings(
  data: Pick<ApiSettings, 'workTime' | 'shortBreakTime' | 'longBreakTime'>,
): Promise<ApiSettings> {
  const res = await fetch(`${BASE_URL}/settings`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Erro ao salvar configurações');
  return res.json() as Promise<ApiSettings>;
}

// ── Tasks ─────────────────────────────────────────────────

export type ApiTask = {
  id: string;
  name: string;
  duration: number;
  type: string;
  startDate: number;
  completeDate: number | null;
  interruptDate: number | null;
  createdAt: string;
};

export async function fetchTasks(): Promise<ApiTask[]> {
  const res = await fetch(`${BASE_URL}/tasks`);
  if (!res.ok) throw new Error('Erro ao buscar tarefas');
  return res.json() as Promise<ApiTask[]>;
}

export async function createTask(
  data: Pick<ApiTask, 'id' | 'name' | 'duration' | 'type' | 'startDate'>,
): Promise<ApiTask> {
  const res = await fetch(`${BASE_URL}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Erro ao criar tarefa');
  return res.json() as Promise<ApiTask>;
}

export async function completeTask(
  id: string,
  completeDate: number,
): Promise<ApiTask> {
  const res = await fetch(`${BASE_URL}/tasks/${id}/complete`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ completeDate }),
  });
  if (!res.ok) throw new Error('Erro ao concluir tarefa');
  return res.json() as Promise<ApiTask>;
}

export async function interruptTask(
  id: string,
  interruptDate: number,
): Promise<ApiTask> {
  const res = await fetch(`${BASE_URL}/tasks/${id}/interrupt`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ interruptDate }),
  });
  if (!res.ok) throw new Error('Erro ao interromper tarefa');
  return res.json() as Promise<ApiTask>;
}

export async function deleteTasks(): Promise<void> {
  const res = await fetch(`${BASE_URL}/tasks`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Erro ao limpar histórico');
}
