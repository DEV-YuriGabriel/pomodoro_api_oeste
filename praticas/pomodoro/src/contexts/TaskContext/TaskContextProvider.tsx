import { useEffect, useReducer, useRef } from 'react';
import { initialTaskState } from './initialTaskState';
import { taskReducer } from './taskReducer';
import { TaskContext } from './TaskContext';
import { TimerWorkerManager } from '../../workers/TimerWorkerManager';
import { TaskActionTypes } from './TaskActions';
import { loadBeep } from '../../utils/loadBeep';
import type { TaskStateModel } from '../../models/TaskStateModel';
import {
  fetchSettings,
  fetchTasks,
  createTask,
  completeTask,
  interruptTask,
} from '../../services/api';
import { showMessage } from '../../adapters/showMessage';

type TaskContextProviderProps = {
  children: React.ReactNode;
};

export function TaskContextProvider({ children }: TaskContextProviderProps) {
  const [state, dispatch] = useReducer(taskReducer, initialTaskState, () => {
    // Estado inicial vazio — dados virão da API no useEffect abaixo
    return {
      ...initialTaskState,
      activeTask: null,
      secondsRemaining: 0,
      formattedSecondsRemaining: '00:00',
    };
  });

  const playBeepRef = useRef<ReturnType<typeof loadBeep> | null>(null);
  // Ref para saber qual task está ativa na hora dos callbacks do worker
  const activeTaskRef = useRef(state.activeTask);
  activeTaskRef.current = state.activeTask;

  const worker = TimerWorkerManager.getInstance();

  // ── Carrega settings e tasks da API no boot ───────────────
  useEffect(() => {
    async function loadFromApi() {
      try {
        const [settings, tasks] = await Promise.all([
          fetchSettings(),
          fetchTasks(),
        ]);

        dispatch({
          type: TaskActionTypes.CHANGE_SETTINGS,
          payload: {
            workTime: settings.workTime,
            shortBreakTime: settings.shortBreakTime,
            longBreakTime: settings.longBreakTime,
          },
        });

        dispatch({
          type: TaskActionTypes.LOAD_TASKS,
          payload: tasks.map(t => ({
            id: t.id,
            title: t.name,
            duration: t.duration,
            type: t.type,
            createdAt: new Date(t.createdAt),
            finishedAt: t.completeDate ? new Date(t.completeDate) : null,
            interruptedAt: t.interruptDate ? new Date(t.interruptDate) : null,
          })),
        });
      } catch {
        showMessage.error('Erro ao conectar com a API. Verifique se o backend está rodando.');
      }
    }

    void loadFromApi();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Worker: tick do timer ─────────────────────────────────
  useEffect(() => {
    worker.onmessage(e => {
      const countDownSeconds = e.data as number;

      if (countDownSeconds <= 0) {
        if (playBeepRef.current) {
          playBeepRef.current();
          playBeepRef.current = null;
        }

        // Persiste conclusão na API
        const active = activeTaskRef.current;
        if (active) {
          void completeTask(active.id, Date.now()).catch(() => {
            showMessage.error('Erro ao salvar conclusão da tarefa na API');
          });
        }

        dispatch({ type: TaskActionTypes.COMPLETE_TASK });
        worker.terminate();
      } else {
        dispatch({
          type: TaskActionTypes.COUNT_DOWN,
          payload: { secondsRemaining: countDownSeconds },
        });
      }
    });
  }, [worker]);

  // ── Sincroniza estado com worker / título da aba ──────────
  useEffect(() => {
    if (!state.activeTask) {
      worker.terminate();
    }

    document.title = `${state.formattedSecondsRemaining} - Chronos Pomodoro`;
    worker.postMessage(state as unknown as Parameters<typeof worker.postMessage>[0]);
  }, [worker, state]);

  // ── Beep ao iniciar tarefa ────────────────────────────────
  useEffect(() => {
    if (state.activeTask && playBeepRef.current === null) {
      playBeepRef.current = loadBeep();
    } else {
      playBeepRef.current = null;
    }
  }, [state.activeTask]);

  return (
    <TaskContext.Provider value={{ state, dispatch }}>
      {children}
    </TaskContext.Provider>
  );
}

// ── Exporta helpers para uso nas páginas ─────────────────
export { createTask, interruptTask };
