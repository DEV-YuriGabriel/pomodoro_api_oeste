// src/workers/timerWorker.js

let isRunning = false;

self.onmessage = function (event) {
  // Log para você continuar vendo no console quando o worker for acionado
  console.log('WORKER recebeu o estado:', event.data);

  // 🛡️ Trava de segurança: Se o timer já estiver rodando, ignora novas mensagens
  if (isRunning) return;

  isRunning = true;

  const state = event.data;
  const { activeTask, secondsRemaining } = state;

  // ✨ CORREÇÃO CRUCIAL AQUI: Convertendo o createdAt para milissegundos numéricos!
  const startTimeInMs = new Date(activeTask.createdAt).getTime();

  // Calculamos em qual milissegundo exato a tarefa deve acabar usando o startTimeInMs
  const endDate = startTimeInMs + secondsRemaining * 1000;
  
  const now = Date.now();
  
  // 📐 Primeira leitura usa Math.ceil para começar cravado no tempo total (ex: 60)
  let countDownSeconds = Math.ceil((endDate - now) / 1000);

  // 📝 Debug para o console do Worker mostrar que horas a tarefa vai acabar
  console.log('--- TIMER INICIADO NO WORKER ---');
  console.log('Término previsto para:', new Date(endDate).toLocaleTimeString());

  function tick() {
    // Envia os segundos restantes atuais para a Thread Principal (Provider)
    self.postMessage(countDownSeconds);

    const nowInner = Date.now();
    
    // 📐 Próximas leituras usam Math.floor para acompanhar o tempo passando de forma natural
    countDownSeconds = Math.floor((endDate - nowInner) / 1000);

    // 🛑 Se o tempo zerou ou ficou negativo, manda o último aviso (0) e para o loop!
    if (countDownSeconds <= 0) {
      self.postMessage(0);
      return;
    }

    // 🔄 Próximo passo do loop agendado para daqui a 1 segundo com setTimeout recursivo
    setTimeout(tick, 1000);
  }

  // Dá o tiro de largada na contagem!
  tick();
};