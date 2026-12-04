// A tiny plucked-string sound (Karplus-Strong) so the preview's Play button
// strums the chord, like the app does. No sound files needed.

let ctx: AudioContext | null = null;
const OPEN_STRINGS = [40, 45, 50, 55, 59, 64]; // E2 A2 D3 G3 B3 E4 as MIDI numbers

function pluckBuffer(audio: AudioContext, freq: number) {
  const rate = audio.sampleRate;
  const length = Math.floor(rate * 2.4);
  const buffer = audio.createBuffer(1, length, rate);
  const out = buffer.getChannelData(0);
  const period = Math.round(rate / freq);
  const ring = new Float32Array(period).map(() => Math.random() * 2 - 1);
  for (let i = 0; i < length; i++) {
    const j = i % period;
    const next = ring[(j + 1) % period];
    out[i] = ring[j];
    ring[j] = 0.996 * 0.5 * (ring[j] + next);
  }
  return buffer;
}

/** Strums a shape (low E first, -1 = muted) from low to high. */
export function strum(shape: number[]) {
  ctx ??= new AudioContext();
  const audio = ctx;
  void audio.resume();
  const start = audio.currentTime + 0.02;
  shape.forEach((fret, string) => {
    if (fret < 0) return;
    const midi = OPEN_STRINGS[string] + fret;
    const source = audio.createBufferSource();
    source.buffer = pluckBuffer(audio, 440 * 2 ** ((midi - 69) / 12));
    const gain = audio.createGain();
    gain.gain.value = 0.22;
    source.connect(gain).connect(audio.destination);
    source.start(start + string * 0.035);
  });
}
