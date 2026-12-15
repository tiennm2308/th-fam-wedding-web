type Kind = 'rattle' | 'pop' | 'stamp' | 'chime' | 'fanfare' | 'wobble';
let context: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
  if (!Ctor) return null;
  context ??= new Ctor();
  if (context.state === 'suspended') void context.resume();
  return context;
}

function tone(ctx: AudioContext, at: number, freq: number, duration: number, type: OscillatorType, volume: number, slideTo?: number) {
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, at + duration);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(at);
  osc.stop(at + duration + 0.02);
}

function click(ctx: AudioContext, at: number, volume: number) {
  const length = Math.floor(ctx.sampleRate * 0.03);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 3);
  const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
  filter.type = 'bandpass';
  filter.frequency.value = 2200 + Math.random() * 1800;
  gain.gain.value = volume;
  source.buffer = buffer;
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start(at);
}

export function playFortuneSound(kind: Kind) {
  const ctx = audio();
  if (!ctx) return;
  const now = ctx.currentTime + 0.01;
  if (kind === 'rattle') for (let i = 0; i < 14; i++) click(ctx, now + i * 0.13 + Math.random() * 0.04, 0.5);
  if (kind === 'pop') tone(ctx, now, 380, 0.18, 'sine', 0.25, 900);
  if (kind === 'stamp') { tone(ctx, now, 120, 0.25, 'triangle', 0.5, 50); click(ctx, now, 0.6); }
  if (kind === 'chime') [880, 1175, 1568].forEach((f, i) => tone(ctx, now + i * 0.09, f, 0.6, 'sine', 0.12));
  if (kind === 'fanfare') [523, 659, 784, 1047, 1319].forEach((f, i) => tone(ctx, now + i * 0.1, f, 0.5, 'triangle', 0.14));
  if (kind === 'wobble') tone(ctx, now, 300, 0.5, 'sawtooth', 0.05, 90);
}
