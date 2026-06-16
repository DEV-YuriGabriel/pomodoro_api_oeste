import gravitationalBeep from '../assets/audios/alarm.mp3';

export function loadBeep() {
  const audio = new Audio(gravitationalBeep);
  audio.load();

  return () => {
    audio.currentTime = 0;
    audio.play().catch(() => {
      /* Silencia falhas automáticas inevitáveis em interações não mapeadas */
    });
  };
}