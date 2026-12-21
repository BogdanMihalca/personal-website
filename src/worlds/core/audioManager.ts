import type { SoundEffect, SoundSpot, SoundStem } from "./types";

/**
 * The sound of a city: a few soft loops, louder the closer the camera is to
 * where they come from, and small effects. All of it is made on the spot from
 * noise and tones, so there are no files to load. Nothing plays until somebody
 * turns it on.
 */
const KEY = "world-sound";
const listeners = new Set<() => void>();

export function soundIsOn() {
  try {
    return localStorage.getItem(KEY) === "on";
  } catch {
    return false;
  }
}
export function setSound(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // private mode: it stays off
  }
  listeners.forEach((listener) => listener());
}
export function onSound(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Where the listener is */
export interface Ear {
  x: number;
  z: number;
  zoom: number;
  rain: number;
  wind: number;
  night: number;
}

const FADE = 0.9; // seconds

export function createAudio(spots: SoundSpot[], ear: () => Ear) {
  const audio = new AudioContext();
  const master = audio.createGain();
  master.gain.value = 0;
  master.gain.linearRampToValueAtTime(0.7, audio.currentTime + FADE);
  master.connect(audio.destination);

  const long = audio.createBuffer(1, audio.sampleRate * 4, audio.sampleRate);
  const data = long.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;

  const running: AudioScheduledSourceNode[] = [];
  const timers: ReturnType<typeof setInterval>[] = [];
  function noise(
    type: BiquadFilterType,
    pitch: number,
    q: number,
    into: AudioNode
  ) {
    const source = audio.createBufferSource();
    source.buffer = long;
    source.loop = true;
    const filter = audio.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = pitch;
    filter.Q.value = q;
    source.connect(filter).connect(into);
    source.start(0, Math.random() * 3);
    running.push(source);
  }
  /** A volume that breathes: `rate` times a second, by `depth` */
  function breathing(rate: number, depth: number, into: AudioNode) {
    const gain = audio.createGain();
    gain.gain.value = 1 - depth;
    const wave = audio.createOscillator();
    wave.frequency.value = rate;
    const amount = audio.createGain();
    amount.gain.value = depth;
    wave.connect(amount).connect(gain.gain);
    wave.start();
    running.push(wave);
    gain.connect(into);
    return gain;
  }
  function tone(
    pitch: number,
    loud: number,
    length: number,
    into: AudioNode,
    { delay = 0, type = "sine" as OscillatorType, to = pitch } = {}
  ) {
    const at = audio.currentTime + 0.02 + delay;
    const gain = audio.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(loud, at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    const wave = audio.createOscillator();
    wave.type = type;
    wave.frequency.setValueAtTime(pitch, at);
    wave.frequency.exponentialRampToValueAtTime(to, at + length);
    wave.connect(gain).connect(into);
    wave.start(at);
    wave.stop(at + length);
  }
  function hiss(pitch: number, to: number, loud: number, length: number) {
    const at = audio.currentTime + 0.02;
    const source = audio.createBufferSource();
    source.buffer = long;
    const filter = audio.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(pitch, at);
    filter.frequency.exponentialRampToValueAtTime(to, at + length);
    const gain = audio.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(loud, at + length * 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    source.connect(filter).connect(gain).connect(master);
    source.start(at);
    source.stop(at + length);
  }
  const bell = (pitch: number, into: AudioNode, delay = 0) =>
    [1, 2.02, 2.76, 5.4].forEach((part, i) =>
      tone(pitch * part, 0.09 / (i + 1), 3.2 / (i * 0.6 + 1), into, { delay })
    );
  const again = (from: number, run: () => void) =>
    void timers.push(
      setInterval(
        () => {
          if (!document.hidden) run();
        },
        from * (0.8 + Math.random() * 0.4)
      )
    );

  const stems: Record<SoundStem, (into: AudioNode) => void> = {
    waves(into) {
      noise("lowpass", 520, 0.3, breathing(0.11, 0.45, into));
      noise("bandpass", 1900, 0.5, breathing(0.17, 0.12, into));
    },
    surf(into) {
      noise("lowpass", 380, 0.4, breathing(0.09, 0.48, into));
      noise("bandpass", 2600, 0.4, breathing(0.09, 0.16, into));
    },
    river(into) {
      noise("bandpass", 780, 0.7, breathing(0.6, 0.12, into));
      noise("bandpass", 1700, 1.6, breathing(1.3, 0.1, into));
    },
    cafe(into) {
      for (const pitch of [320, 560, 840]) {
        noise("bandpass", pitch, 5, breathing(1.1 + pitch / 400, 0.4, into));
      }
      again(5200, () => tone(2600 + Math.random() * 900, 0.03, 0.25, into));
    },
    market(into) {
      for (const pitch of [380, 640, 1050]) {
        noise("bandpass", pitch, 4, breathing(1.7 + pitch / 500, 0.45, into));
      }
      noise("highpass", 5200, 0.5, breathing(0.4, 0.05, into));
    },
    bells(into) {
      bell(392, into, 1.5);
      again(17000, () => {
        bell(392, into);
        bell(330, into, 1.3);
      });
    },
    boats(into) {
      const low = audio.createBiquadFilter();
      low.type = "lowpass";
      low.frequency.value = 240;
      low.connect(breathing(7.5, 0.4, into));
      const engine = audio.createOscillator();
      engine.type = "sawtooth";
      engine.frequency.value = 58;
      engine.connect(low);
      engine.start();
      running.push(engine);
    },
    cicadas(into) {
      noise(
        "bandpass",
        4600,
        9,
        breathing(23, 0.45, breathing(0.2, 0.4, into))
      );
      noise("bandpass", 5900, 12, breathing(31, 0.4, into));
    },
  };
  const tuned: Partial<Record<SoundStem, number>> = {
    boats: 0.16,
    cafe: 0.6,
    market: 0.6,
    river: 0.35,
    cicadas: 0.3,
    waves: 0.4,
    surf: 0.55,
  };

  const channels = spots.map(({ stem, at, level }) => {
    const gain = audio.createGain();
    gain.gain.value = 0;
    const pan = audio.createStereoPanner();
    gain.connect(pan).connect(master);
    stems[stem](gain);
    return { at, level: level * (tuned[stem] ?? 1), gain, pan };
  });
  const rain = audio.createGain();
  rain.gain.value = 0;
  rain.connect(master);
  noise("highpass", 2400, 0.3, rain);
  noise("bandpass", 900, 0.5, rain);
  const wind = audio.createGain();
  wind.gain.value = 0;
  wind.connect(master);
  noise("bandpass", 260, 1.2, breathing(0.07, 0.4, wind));

  function mix() {
    const { x, z, zoom, ...air } = ear();
    const now = audio.currentTime;
    // From high above one hears everything a little, close up one thing well
    const near = Math.min(1, Math.max(0, (zoom - 0.9) / 1.8));
    for (const { at, level, gain, pan } of channels) {
      const away = Math.hypot(at[0] - x, at[1] - z);
      const close = 1 / (1 + (away / 5) ** 2);
      const loud = level * (0.3 * (1 - near) + near * close);
      gain.gain.setTargetAtTime(loud * (1 - air.rain * 0.4), now, 0.4);
      pan.pan.setTargetAtTime(
        Math.max(-0.8, Math.min(0.8, (at[0] - x) / 22)),
        now,
        0.4
      );
    }
    rain.gain.setTargetAtTime(air.rain * 0.09, now, 0.6);
    wind.gain.setTargetAtTime(Math.min(1, air.wind) * 0.12, now, 0.6);
  }
  mix();
  timers.push(setInterval(mix, 250));

  const effects: Record<SoundEffect, () => void> = {
    bell: () => bell(523, master),
    chime: () =>
      [784, 988, 1318].forEach((pitch, i) =>
        tone(pitch, 0.06, 0.9, master, { delay: i * 0.14, type: "triangle" })
      ),
    horn: () => {
      tone(98, 0.16, 1.9, master, { type: "sawtooth" });
      tone(147, 0.09, 1.9, master, { type: "triangle" });
    },
    splash: () => hiss(2600, 420, 0.3, 0.9),
    steam: () => hiss(5200, 3400, 0.1, 1.2),
    spark: () => {
      hiss(6200, 2400, 0.16, 0.28);
      tone(1760, 0.03, 0.3, master, { type: "triangle", to: 2350 });
    },
    swoosh: () => hiss(500, 1700, 0.24, 1.1),
  };

  const onHide = () =>
    void (document.hidden ? audio.suspend() : audio.resume());
  document.addEventListener("visibilitychange", onHide);
  void audio.resume();

  return {
    play: (name: SoundEffect) => effects[name](),
    stop() {
      document.removeEventListener("visibilitychange", onHide);
      timers.forEach(clearInterval);
      master.gain.cancelScheduledValues(audio.currentTime);
      master.gain.setTargetAtTime(0, audio.currentTime, FADE / 4);
      setTimeout(() => {
        running.forEach((source) => source.stop());
        void audio.close();
      }, FADE * 1000);
    },
  };
}
