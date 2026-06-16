import { PlayCircleIcon, StopCircleIcon } from 'lucide-react';
import { Cycles } from '../Cycles';
import { DefaultButton } from '../DefaultButton';
import { DefaultInput } from '../DefaultInput';
import { useRef } from 'react';
import type { TaskModel } from '../../models/TaskModel';
import { useTaskContext } from '../../contexts/TaskContext';
import { getNextCycle } from '../../utils/getNextCycle';
import { getNextCycleType } from '../../utils/getNextCycleType';
import { TaskActionTypes } from '../../contexts/TaskContext/TaskActions';
import { Tips } from '../Tips';
import { showMessage } from '../../adapters/showMessage';
import { createTask, interruptTask } from '../../services/api';

export function MainForm() {
  const { state, dispatch } = useTaskContext();
  const taskNameInput = useRef<HTMLInputElement>(null);

  const lastTaskName = state.tasks[state.tasks.length - 1]?.title || '';

  async function handleCreateNewTask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    showMessage.dismiss();

    if (taskNameInput.current === null) return;

    const taskName = taskNameInput.current.value.trim();

    if (!taskName) {
      showMessage.warn('Digite o nome da tarefa');
      return;
    }

    const nextCycle = getNextCycle(state.currentCycle);
    const nextCycleType = getNextCycleType(nextCycle);
    const taskDuration = state.config[nextCycleType] || 25;

    const newTask: TaskModel = {
      id: Date.now().toString(),
      title: taskName,
      duration: taskDuration,
      type: nextCycleType,
      createdAt: new Date(),
      finishedAt: null,
      interruptedAt: null,
    };

    try {
      // Persiste na API antes de atualizar o estado local
      await createTask({
        id: newTask.id,
        name: newTask.title,
        duration: newTask.duration,
        type: newTask.type,
        startDate: newTask.createdAt.getTime(),
      });

      dispatch({ type: TaskActionTypes.START_TASK, payload: newTask });
      showMessage.success('Tarefa iniciada');
    } catch {
      showMessage.error('Erro ao criar tarefa na API. Verifique o backend.');
    }
  }

  async function handleInterruptTask() {
    showMessage.dismiss();

    if (!state.activeTask) return;

    try {
      await interruptTask(state.activeTask.id, Date.now());
      dispatch({ type: TaskActionTypes.INTERRUPT_TASK });
      showMessage.error('Tarefa interrompida!');
    } catch {
      // Interrompe localmente mesmo se a API falhar
      dispatch({ type: TaskActionTypes.INTERRUPT_TASK });
      showMessage.error('Tarefa interrompida (erro ao sincronizar com a API)');
    }
  }

  return (
    <form onSubmit={handleCreateNewTask} className='form' action=''>
      <div className='formRow'>
        <DefaultInput
          labelText='task'
          id='meuInput'
          type='text'
          placeholder='Digite algo'
          ref={taskNameInput}
          disabled={!!state.activeTask}
          defaultValue={lastTaskName}
        />
      </div>

      <div className='formRow'>
        <Tips />
      </div>

      {state.currentCycle > 0 && (
        <div className='formRow'>
          <Cycles />
        </div>
      )}

      <div className='formRow'>
        {!state.activeTask && (
          <DefaultButton
            aria-label='Iniciar nova tarefa'
            title='Iniciar nova tarefa'
            type='submit'
            icon={<PlayCircleIcon />}
          />
        )}

        {!!state.activeTask && (
          <DefaultButton
            aria-label='Interromper tarefa atual'
            title='Interromper tarefa atual'
            type='button'
            color='red'
            icon={<StopCircleIcon />}
            onClick={handleInterruptTask}
            key='botao_button'
          />
        )}
      </div>
    </form>
  );
}
