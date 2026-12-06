// Emberwick Light — tiny WebAudio sound effects, generated, no files.
// A soft click, a chime for a solved puzzle, a low bell for a feat, and a
// warm chord when the lantern lights. Everything is guarded: silence is
// always an acceptable fallback.
let audioCtx = null;

function ctx() {
  if (audioCtx) return audioCtx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
    return audioCtx;
  } catch {
    return null;
  }
}

function tone(freq, start, dur, type, gain) {
  const ac = ctx();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, ac.currentTime + start);
    g.gain.exponentialRampToValueAtTime(gain || 0.08, ac.currentTime + start + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(ac.currentTime + start);
    osc.stop(ac.currentTime + start + dur + 0.05);
  } catch {
    // Sound never blocks play.
  }
}

export function playClick() {
  tone(620, 0, 0.07, 'triangle', 0.05);
}

export function playSolve() {
  tone(523, 0, 0.16, 'sine', 0.09);
  tone(659, 0.09, 0.16, 'sine', 0.09);
  tone(784, 0.18, 0.28, 'sine', 0.1);
}

export function playFeat() {
  tone(392, 0, 0.2, 'triangle', 0.08);
  tone(587, 0.12, 0.3, 'triangle', 0.08);
}

export function playWin() {
  tone(392, 0, 0.4, 'sine', 0.09);
  tone(494, 0.15, 0.4, 'sine', 0.09);
  tone(587, 0.3, 0.5, 'sine', 0.1);
  tone(784, 0.45, 0.8, 'sine', 0.1);
}

export function playWrong() {
  tone(196, 0, 0.18, 'sawtooth', 0.04);
}
