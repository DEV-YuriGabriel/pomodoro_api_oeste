// src/components/CountDown/index.tsx
import { useTaskContext } from '../../contexts/TaskContext';
import styles from './styles.module.css';

export function CountDown() {
  // Puxamos o estado direto da "nuvem" (Contexto), sem passar pela Home!
  const { state } = useTaskContext();

  return (
    <div className={styles.container}>
      {state.formattedSecondsRemaining}
    </div>
  );
}