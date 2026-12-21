import { createEffectSounds } from "./soundEffects";
import type { Instrument, SoundSpot, SoundStem } from "./types";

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

/** What the sound knows of the scene, and what it shows there */
export interface Place {
  /** Where an object is right now */
  find: (mesh: string) => { x: number; z: number } | null;
  /** Lets this many notes rise from a spot */
  sing: (at: [x: number, z: number], count: number) => void;
}

const FADE = 0.9; // seconds

export function createAudio(
  spots: SoundSpot[],
  ear: () => Ear,
  { find, sing }: Place
) {
  const audio = new AudioContext();
  const master = audio.createGain();
  master.gain.value = 0;
  master.gain.linearRampToValueAtTime(0.7, audio.currentTime + FADE);
  // However many voices meet, they never clip
  const limit = audio.createDynamicsCompressor();
  limit.threshold.value = -9;
  limit.ratio.value = 12;
  master.connect(limit).connect(audio.destination);

  // The city itself, apart from the effects: it can be hushed
  const city = audio.createGain();
  city.connect(master);

  const long = audio.createBuffer(1, audio.sampleRate * 4, audio.sampleRate);
  const data = long.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;

  const running: AudioScheduledSourceNode[] = [];
  const timers: ReturnType<typeof setInterval | typeof setTimeout>[] = [];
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
  function hiss(
    pitch: number,
    to: number,
    loud: number,
    length: number,
    delay = 0
  ) {
    const at = audio.currentTime + 0.02 + delay;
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
    source.start(at, Math.random() * 1.2);
    source.stop(at + length);
  }
  const bell = (pitch: number, into: AudioNode, delay = 0) =>
    [1, 2.02, 2.76, 5.4].forEach((part, i) =>
      tone(pitch * part, 0.09 / (i + 1), 3.2 / (i * 0.6 + 1), into, { delay })
    );
  /** A plucked string: a burst of noise that goes round and round and wears off */
  const plucked = new Map<string, AudioBuffer>();
  function pluck(
    pitch: number,
    loud: number,
    into: AudioNode,
    delay = 0,
    { wear = 0.996, soft = 0.5 } = {}
  ) {
    const key = `${pitch.toFixed(1)}-${wear}`;
    let sound = plucked.get(key);
    if (!sound) {
      const { sampleRate } = audio;
      sound = audio.createBuffer(1, sampleRate * 1.8, sampleRate);
      const out = sound.getChannelData(0);
      const lap = Math.round(sampleRate / pitch);
      let last = 0;
      for (let i = 0; i < out.length; i += 1) {
        if (i < lap) {
          last += (Math.random() * 2 - 1 - last) * soft;
          out[i] = last;
        } else {
          out[i] = wear * 0.5 * (out[i - lap] + out[Math.max(0, i - lap - 1)]);
        }
      }
      // Without a click at its end
      for (let i = 1; i < 2000; i += 1) out[out.length - i] *= i / 2000;
      plucked.set(key, sound);
    }
    const source = audio.createBufferSource();
    source.buffer = sound;
    const gain = audio.createGain();
    gain.gain.value = loud;
    source.connect(gain).connect(into);
    source.start(audio.currentTime + 0.02 + delay);
  }
  /** A bronze key of a gamelan. They come in pairs a little apart, and beat. */
  const bronze = (pitch: number, into: AudioNode, delay: number, loud = 0.05) =>
    [pitch, pitch + 7].forEach((one) =>
      [1, 2.76, 5.4].forEach((part, i) =>
        tone(one * part, loud / (1 + i * 2.5), 1.1 / (i + 1), into, { delay })
      )
    );
  const pick = <T>(from: T[]) => from[Math.floor(Math.random() * from.length)];

  const again = (from: number, run: () => void) =>
    void timers.push(
      setInterval(
        () => {
          if (!document.hidden) run();
        },
        from * (0.8 + Math.random() * 0.4)
      )
    );

  /** The same, and once soon after the sound comes on */
  const phrase = (from: number, run: () => void) => {
    timers.push(setTimeout(run, 900 + Math.random() * 2600));
    again(from, run);
  };

  /** Each of them plays into its channel. `show` lets notes rise from it. */
  const stems: Record<
    SoundStem,
    (into: AudioNode, show: (count: number) => void) => void
  > = {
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
    bells(into, show) {
      phrase(17000, () => {
        bell(392, into);
        bell(330, into, 1.3);
        show(2);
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
    // Oradea: wheels over the joints of the rails, and ding ding
    tram(into, show) {
      noise("lowpass", 170, 0.8, breathing(0.8, 0.25, into));
      again(1500, () => {
        for (const delay of [0, 0.11])
          tone(190, 0.05, 0.05, into, { delay, type: "square", to: 90 });
      });
      phrase(12000, () => {
        for (const delay of [0, 0.24]) {
          tone(1244, 0.09, 0.7, into, { delay });
          tone(3130, 0.03, 0.4, into, { delay });
        }
        show(2);
      });
    },
    birds(into) {
      phrase(3800, () => {
        const pitch = 2500 + Math.random() * 1500;
        const count = 2 + Math.floor(Math.random() * 4);
        for (let i = 0; i < count; i += 1) {
          tone(pitch, 0.03, 0.08, into, {
            delay: i * 0.13,
            to: pitch * (i % 2 ? 0.8 : 1.35),
          });
        }
      });
    },
    // Barcelona: a guitar somewhere in the lanes, down the Andalusian cadence
    guitar(into, show) {
      const chords = [
        [110, 220, 261.6, 329.6, 440],
        [98, 196, 246.9, 293.7, 392],
        [87.3, 174.6, 220, 261.6, 349.2],
        [82.4, 164.8, 207.7, 246.9, 329.6],
      ];
      phrase(15000, () => {
        chords.forEach((chord, bar) => {
          const at = bar * 1.05;
          // A quick strum, then a few single strings
          chord.forEach((pitch, i) => pluck(pitch, 0.16, into, at + i * 0.022));
          for (let i = 0; i < 4; i += 1) {
            const pitch = pick(chord.slice(2)) * (i === 3 ? 2 : 1);
            pluck(pitch, 0.13, into, at + 0.36 + i * 0.17);
          }
        });
        show(5);
      });
    },
    gulls(into) {
      phrase(8000, () => {
        const pitch = 1150 + Math.random() * 350;
        for (let i = 0; i < 3; i += 1) {
          tone(pitch * 1.25, 0.03, 0.34, into, {
            delay: i * 0.42,
            type: "triangle",
            to: pitch * 0.8,
          });
        }
      });
    },
    // Bangkok: the doors close, and the train hums off
    skytrain(into, show) {
      noise("bandpass", 420, 1.4, breathing(0.3, 0.3, into));
      phrase(13000, () => {
        [1046.5, 880, 698.5].forEach((pitch, i) =>
          tone(pitch, 0.06, 0.7, into, { delay: i * 0.22 })
        );
        show(3);
      });
    },
    tuktuk(into) {
      const low = audio.createBiquadFilter();
      low.type = "bandpass";
      low.frequency.value = 320;
      low.Q.value = 0.7;
      low.connect(breathing(13, 0.48, into));
      const engine = audio.createOscillator();
      engine.type = "sawtooth";
      engine.frequency.value = 74;
      engine.connect(low);
      engine.start();
      running.push(engine);
    },
    /** Small bells under the eaves, moved by the wind */
    temple(into, show) {
      phrase(7000, () => {
        const count = 3 + Math.floor(Math.random() * 4);
        for (let i = 0; i < count; i += 1) {
          const pitch = pick([1568, 1760, 2093, 2349, 2637]);
          tone(pitch, 0.03, 1.8, into, { delay: i * 0.21 });
          tone(pitch * 2.7, 0.01, 0.8, into, { delay: i * 0.21 });
        }
        show(2);
      });
    },
    /** A hammered dulcimer on five notes, two strokes on each */
    khim(into, show) {
      const scale = [392, 440, 523.3, 587.3, 659.3, 784, 880];
      phrase(14000, () => {
        let step = 3;
        for (let i = 0; i < 12; i += 1) {
          step = Math.max(0, Math.min(6, step + pick([-2, -1, 1, 1, 2, -1])));
          for (const twice of [0, 0.085]) {
            pluck(scale[step], 0.1, into, i * 0.21 + twice, {
              wear: 0.992,
              soft: 0.9,
            });
          }
        }
        show(4);
      });
    },
    // Bali: a gong, and over it two hands that fill each other's gaps
    gamelan(into, show) {
      const scale = [554, 593, 645, 757, 818, 1108];
      phrase(16000, () => {
        tone(82, 0.16, 4.5, into);
        tone(165, 0.05, 3, into);
        const [low, high] = pick([
          [0, 3],
          [1, 4],
          [2, 5],
        ]);
        for (let i = 0; i < 24; i += 1) {
          const step =
            i % 3 === 0 ? low : i % 3 === 1 ? high : (low + high) >> 1;
          bronze(scale[step], into, 0.3 + i * 0.135, i % 8 ? 0.035 : 0.06);
        }
        tone(82, 0.14, 4.5, into, { delay: 0.3 + 24 * 0.135 });
        show(5);
      });
    },
    frogs(into) {
      again(1900, () => {
        const pitch = pick([410, 470, 620]);
        for (let i = 0; i < 5; i += 1) {
          tone(pitch, 0.035, 0.07, into, {
            delay: i * 0.085,
            type: "square",
            to: pitch * 0.82,
          });
        }
      });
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
    bells: 1.4,
    tram: 1.3,
    birds: 1.5,
    gulls: 1.6,
    guitar: 2,
    khim: 2,
    temple: 1.8,
    gamelan: 1.8,
    skytrain: 0.9,
    tuktuk: 0.12,
    frogs: 0.4,
  };

  const channels = spots.map(({ stem, at: [x, z], level, follow, when }) => {
    const at: [number, number] = [x, z];
    const gain = audio.createGain();
    gain.gain.value = 0;
    const pan = audio.createStereoPanner();
    gain.connect(pan).connect(city);
    const channel = {
      at,
      level: level * (tuned[stem] ?? 1),
      gain,
      pan,
      follow,
      when,
      /** Too quiet to show anything for it */
      silent: false,
    };
    stems[stem](gain, (count) => {
      if (!channel.silent) sing(at, count);
    });
    return channel;
  });
  const rain = audio.createGain();
  rain.gain.value = 0;
  rain.connect(city);
  noise("highpass", 2400, 0.3, rain);
  noise("bandpass", 900, 0.5, rain);
  const wind = audio.createGain();
  wind.gain.value = 0;
  wind.connect(city);
  noise("bandpass", 260, 1.2, breathing(0.07, 0.4, wind));

  function mix() {
    const { x, z, zoom, ...air } = ear();
    const now = audio.currentTime;
    // From high above one hears everything a little, close up one thing well
    const near = Math.min(1, Math.max(0, (zoom - 0.9) / 1.8));
    for (const channel of channels) {
      const { at, level, gain, pan, follow, when } = channel;
      const there = follow ? find(follow) : null;
      if (there) at.splice(0, 2, there.x, there.z);
      const awake =
        when === "night" ? air.night : when === "day" ? 1 - air.night : 1;
      const away = Math.hypot(at[0] - x, at[1] - z);
      const close = 1 / (1 + (away / 5) ** 2);
      const loud = level * awake * (0.42 * (1 - near) + near * close);
      channel.silent = loud < level * 0.08;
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

  /** The buzz of a throat or a reed, and the mouth that shapes it */
  function voice(
    pitch: number,
    open: number,
    loud: number,
    length: number,
    { delay = 0, to = pitch } = {}
  ) {
    const mouth = audio.createBiquadFilter();
    mouth.type = "bandpass";
    mouth.frequency.value = open;
    mouth.Q.value = 2.2;
    mouth.connect(master);
    tone(pitch, loud, length, mouth, { delay, to, type: "sawtooth" });
  }
  const effect = createEffectSounds({
    tone: (pitch, loud, length, options) =>
      tone(pitch, loud, length, master, options),
    hiss,
    bell: (pitch, delay) => bell(pitch, master, delay),
    pluck: (pitch, loud, delay) => pluck(pitch, loud, master, delay),
    bronze: (pitch, delay, loud) => bronze(pitch, master, delay, loud),
    voice,
    duck(seconds) {
      const now = audio.currentTime;
      city.gain.cancelScheduledValues(now);
      city.gain.setTargetAtTime(0.03, now, 0.25);
      city.gain.setTargetAtTime(1, now + seconds, 0.8);
    },
  });

  /** One soft note for each landmark, up and down the scale of the city */
  const notes: Record<
    Instrument,
    { scale: number[]; hit: (p: number) => void }
  > = {
    bells: {
      scale: [523, 587, 659, 784, 880, 1047, 1175],
      hit: (pitch) => {
        tone(pitch, 0.03, 1.1, master);
        tone(pitch * 2.76, 0.008, 0.5, master);
      },
    },
    guitar: {
      scale: [220, 233, 277, 294, 330, 349, 415, 440],
      hit: (pitch) => pluck(pitch, 0.13, master),
    },
    khim: {
      scale: [392, 440, 523, 587, 659, 784, 880],
      hit: (pitch) => pluck(pitch, 0.1, master, 0, { wear: 0.992, soft: 0.9 }),
    },
    gamelan: {
      scale: [554, 593, 645, 757, 818, 1108],
      hit: (pitch) => bronze(pitch, master, 0, 0.028),
    },
  };

  const onHide = () =>
    void (document.hidden ? audio.suspend() : audio.resume());
  document.addEventListener("visibilitychange", onHide);
  void audio.resume();

  return {
    play: effect,
    note(instrument: Instrument, step: number) {
      const { scale, hit } = notes[instrument];
      hit(scale[step % scale.length]);
    },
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
