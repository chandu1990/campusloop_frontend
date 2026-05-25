let audioContext: AudioContext | null = null;
let unlocked = false;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;

  if (!audioContext) {
    const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioContext = new AudioContextClass();
  }

  return audioContext;
}

export function unlockNotificationSound() {
  if (unlocked) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  if (ctx.state === "suspended") {
    void ctx.resume();
  }

  unlocked = true;
}

export function playNotificationSound() {
  if (typeof window === "undefined") return;

  try {
    unlockNotificationSound();
    const ctx = getAudioContext();
    if (!ctx) return;

    if (ctx.state === "suspended") {
      void ctx.resume().then(() => playChime(ctx));
      return;
    }

    playChime(ctx);
  } catch {
    // Browsers may block audio until user interaction.
  }
}

function playChime(ctx: AudioContext) {
  const now = ctx.currentTime;

  [880, 1174.66].forEach((frequency, index) => {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, now + index * 0.1);
    oscillator.connect(gain);
    gain.connect(ctx.destination);

    const start = now + index * 0.1;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.12, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.25);

    oscillator.start(start);
    oscillator.stop(start + 0.26);
  });
}
