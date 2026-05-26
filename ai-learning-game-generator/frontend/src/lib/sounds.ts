const audioCtx = typeof window !== "undefined" ? new (window.AudioContext || (window as any).webkitAudioContext)() : null;

function playTone(frequency: number, duration: number, type: OscillatorType = "sine") {
  if (!audioCtx) return;
  const oscillator = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  oscillator.frequency.value = frequency;
  oscillator.type = type;
  gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
  oscillator.start(audioCtx.currentTime);
  oscillator.stop(audioCtx.currentTime + duration);
}

export function playCorrectSound() {
  playTone(523, 0.1, "sine");
  setTimeout(() => playTone(659, 0.1, "sine"), 100);
  setTimeout(() => playTone(784, 0.2, "sine"), 200);
}

export function playWrongSound() {
  playTone(200, 0.3, "sawtooth");
}

export function playFanfare() {
  playTone(523, 0.15, "sine");
  setTimeout(() => playTone(659, 0.15, "sine"), 150);
  setTimeout(() => playTone(784, 0.15, "sine"), 300);
  setTimeout(() => playTone(1047, 0.4, "sine"), 450);
}
