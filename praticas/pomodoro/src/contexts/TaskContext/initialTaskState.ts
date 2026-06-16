// src/contexts/TaskContext/initialTaskState.ts
import type { TaskModel } from '../../models/TaskModel';

// Definição do tipo estendida para aceitar chaves alternativas de teste
export interface TaskState {
  tasks: TaskModel[];
  currentCycle: number;
  activeTask: TaskModel | null;
  secondsRemaining: number;
  formattedSecondsRemaining: string;
  config: {
    workTime: number;
    shortBreakTime: number;
    longBreakTime: number;
    [key: string]: number; // 👈 Permite chaves extras dinâmicas no objeto de configuração
  };
}

export const initialTaskState: TaskState = {
  tasks: [],
  currentCycle: 0,
  activeTask: null,
  secondsRemaining: 0,
  formattedSecondsRemaining: '00:00',
  config: {
    // 1. Padrão camelCase com 'Time'
    workTime: 1,          
    shortBreakTime: 1,    
    longBreakTime: 1,     

    // 2. Padrão simplificado (Caso a função retorne esses)
    focus: 1,
    shortBreak: 1,
    longBreak: 1,

    // 3. Padrão direto (Caso a função retorne esses)
    work: 1,
  },
};