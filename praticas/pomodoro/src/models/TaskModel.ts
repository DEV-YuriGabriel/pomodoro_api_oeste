// src/models/TaskModel.ts
import type { TaskStateModel } from './TaskStateModel'; // Import necessário para o keyof funcionar

export type TaskModel = {
  id: string;
  title: string;
  duration: number;
  
  // 👈 A linha do keyof entra bem aqui, como uma das propriedades da Tarefa!
  type: keyof TaskStateModel['config']; 
  
  createdAt: Date;
  finishedAt?: Date | null;
  interruptedAt?: Date | null;
};