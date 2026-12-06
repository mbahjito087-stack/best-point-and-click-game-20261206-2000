// Tiny WebAudio synth: every sound in the game is generated, no audio files.
// Each effect is a short envelope over one or two oscillators, so the game stays
// silent until the player interacts (browsers block audio before a gesture).
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = null) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    click() { tone(660, 0.07, 'triangle', 0.08); },
    hover() { tone(880, 0.04, 'sine', 0.03); },
    pickup() { tone(523, 0.12, 'sine', 0.12); tone(784, 0.18, 'sine', 0.12, 0.09); },
    unlockClock() { tone(392, 0.1, 'triangle', 0.12); tone(523, 0.1, 'triangle', 0.12, 0.08); tone(659, 0.2, 'triangle', 0.12, 0.16); },
    oil() { tone(300, 0.25, 'sawtooth', 0.04, 0, 140); tone(520, 0.2, 'sine', 0.07, 0.12); },
    gears() { tone(220, 0.15, 'square', 0.05); tone(330, 0.15, 'square', 0.05, 0.12); tone(440, 0.25, 'square', 0.05, 0.24); },
    meow() { tone(620, 0.28, 'sine', 0.1, 0, 880); tone(880, 0.2, 'sine', 0.07, 0.22, 540); },
    tick() { tone(1200, 0.03, 'square', 0.025); },
    tock() { tone(900, 0.03, 'square', 0.025); },
    tune() {
      // The music box's little waltz: C E G, E G C, G C E.
      const notes = [523, 659, 784, 659, 784, 1047, 784, 1047, 1319];
      notes.forEach((f, i) => tone(f, 0.22, 'sine', 0.09, i * 0.13));
    },
    denied() { tone(180, 0.16, 'sawtooth', 0.06, 0, 120); },
    win() {
      const notes = [523, 659, 784, 1047, 784, 1047, 1319, 1568];
      notes.forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, i * 0.12));
      tone(262, 1.2, 'sine', 0.08, 0.1);
      tone(392, 1.2, 'sine', 0.06, 0.1);
    },
    lose() {
      const notes = [392, 370, 349, 311];
      notes.forEach((f, i) => tone(f, 0.4, 'triangle', 0.1, i * 0.3));
    },
  };
}
