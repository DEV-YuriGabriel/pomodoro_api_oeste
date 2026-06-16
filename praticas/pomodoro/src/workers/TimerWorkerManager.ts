// src/workers/TimerWorkerManager.ts

// 🎯 Importando a interface que define o formato exato do estado da aplicação
import type { TaskState } from '../contexts/TaskContext/initialTaskState';

let instance: TimerWorkerManager | null = null;

export class TimerWorkerManager {
  private worker: Worker;

  private constructor() {
    this.worker = new Worker(new URL('./timerWorker.js', import.meta.url));
  }

  static getInstance() {
    if (!instance) {
      instance = new TimerWorkerManager();
    }

    return instance;
  }

  // 🔒 Tipagem estrita: o postMessage agora só aceita o estado completo do Pomodoro
  postMessage(message: TaskState) {
    this.worker.postMessage(message);
  }

  onmessage(cb: (e: MessageEvent) => void) {
    this.worker.onmessage = cb;
  }

  terminate() {
    this.worker.terminate();
    instance = null;
  }
}