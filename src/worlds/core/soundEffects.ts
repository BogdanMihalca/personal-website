import type { SoundEffect } from "./types";

interface ToneOptions {
  delay?: number;
  type?: OscillatorType;
  to?: number;
}
/** What the effects are made of: see audioManager.ts */
export interface Instruments {
  tone(
    pitch: number,
    loud: number,
    length: number,
    options?: ToneOptions
  ): void;
  /** Noise that slides from one pitch to another */
  hiss(
    pitch: number,
    to: number,
    loud: number,
    length: number,
    delay?: number
  ): void;
  bell(pitch: number, delay?: number): void;
  pluck(pitch: number, loud: number, delay?: number): void;
  bronze(pitch: number, delay: number, loud?: number): void;
  /** A buzz shaped like a mouth: `open` is the pitch of the vowel */
  voice(
    pitch: number,
    open: number,
    loud: number,
    length: number,
    options?: { delay?: number; to?: number }
  ): void;
  /** Turns everything else down for a while */
  duck(seconds: number): void;
}

const some = (from: number, to: number) => from + Math.random() * (to - from);
const times = (count: number, run: (i: number) => void) => {
  for (let i = 0; i < count; i += 1) run(i);
};

/** The short sounds, one for each thing that can happen. No recordings. */
export function createEffectSounds(play: Instruments) {
  const { tone, hiss, bell, pluck, bronze, voice, duck } = play;
  const clap = (delay: number, loud = 0.12) =>
    hiss(some(900, 2600), 700, loud * some(0.4, 1), 0.05, delay);
  const drum = (pitch: number, loud: number, delay: number) => {
    tone(pitch, loud, 0.22, { delay, to: pitch * 0.55 });
    hiss(1400, 500, loud * 0.4, 0.05, delay);
  };

  const effects: Record<SoundEffect, () => void> = {
    bell: () => bell(523),
    chime: () =>
      [784, 988, 1318].forEach((pitch, i) =>
        tone(pitch, 0.06, 0.9, { delay: i * 0.14, type: "triangle" })
      ),
    horn() {
      tone(98, 0.16, 1.9, { type: "sawtooth" });
      tone(147, 0.09, 1.9, { type: "triangle" });
    },
    splash: () => hiss(2600, 420, 0.3, 0.9),
    steam: () => hiss(5200, 3400, 0.1, 1.2),
    spark() {
      hiss(6200, 2400, 0.16, 0.28);
      tone(1760, 0.03, 0.3, { type: "triangle", to: 2350 });
    },
    swoosh: () => hiss(500, 1700, 0.24, 1.1),

    // ---- the game
    right: () =>
      [659, 880, 1319].forEach((pitch, i) => pluck(pitch, 0.24, i * 0.09)),
    wrong() {
      tone(330, 0.07, 0.22, { type: "triangle", to: 300 });
      tone(247, 0.07, 0.4, { type: "triangle", to: 220, delay: 0.17 });
    },
    win() {
      [523, 659, 784, 1047, 784, 1047, 1319].forEach((pitch, i) => {
        pluck(pitch, 0.24, i * 0.12);
        tone(pitch, 0.03, 0.5, { delay: i * 0.12, type: "triangle" });
      });
      times(26, () => clap(some(0.9, 2.6)));
    },
    shutter() {
      hiss(3800, 2200, 0.2, 0.05);
      hiss(2600, 1500, 0.18, 0.07, 0.11);
    },

    // ---- in the air
    rocket() {
      tone(700, 0.02, 0.6, { to: 2300 });
      hiss(700, 220, 0.4, 0.8, 0.58);
      tone(85, 0.25, 0.5, { delay: 0.58, to: 42 });
      times(22, () => hiss(some(3500, 7500), 3000, 0.05, 0.04, some(0.8, 1.9)));
    },
    jet() {
      hiss(260, 1500, 0.22, 2.4);
      tone(120, 0.03, 2.4, { type: "sawtooth", to: 210 });
    },

    // ---- voices of places
    geese: () =>
      [0, 0.24, 0.62, 0.8, 1.25].forEach((delay, i) =>
        voice(i % 2 ? 330 : 280, 1050, 0.3, 0.19, { delay, to: 215 })
      ),
    organ: () =>
      [
        [131, 196, 262, 330],
        [147, 220, 294, 349],
        [131, 196, 262, 392],
      ].forEach((chord, bar) =>
        chord.forEach((pitch) => {
          tone(pitch, 0.035, 1.3, { delay: bar * 0.75, type: "triangle" });
          tone(pitch * 2, 0.012, 1.2, { delay: bar * 0.75 });
        })
      ),
    roar() {
      hiss(520, 900, 0.4, 2.8);
      hiss(1100, 1500, 0.2, 2.4, 0.2);
      times(9, (i) =>
        voice(some(170, 260), some(700, 1000), 0.05, 0.7, {
          delay: 0.2 + i * 0.13,
          to: 300,
        })
      );
      // Clap, clap, clap-clap-clap
      [1.5, 1.95, 2.4, 2.62, 2.84].forEach((beat) =>
        times(5, () => clap(beat + some(0, 0.05), 0.2))
      );
    },
    train() {
      [311, 370].forEach((pitch) =>
        tone(pitch, 0.07, 0.7, { type: "sawtooth" })
      );
      [277, 330].forEach((pitch) =>
        tone(pitch, 0.07, 1, { type: "sawtooth", delay: 0.75 })
      );
      times(4, (i) => {
        drum(110, 0.12, 1.5 + i * 0.42);
        drum(95, 0.1, 1.62 + i * 0.42);
      });
    },
    bubbles: () =>
      times(16, () => {
        const pitch = some(260, 900);
        tone(pitch, 0.07, 0.11, { delay: some(0, 2.4), to: pitch * 1.9 });
      }),
    typing() {
      times(13, (i) =>
        hiss(some(2600, 4200), 1800, 0.16, 0.03, i * 0.09 + some(0, 0.04))
      );
      tone(880, 0.05, 0.12, { delay: 1.4, type: "square" });
      tone(1319, 0.05, 0.3, { delay: 1.52, type: "square" });
    },
    /** Everybody finds the same A, and then it gets quiet */
    orchestra() {
      [110, 220, 330, 440, 440, 660].forEach((pitch, i) =>
        tone(pitch * some(0.985, 1.015), 0.03, 2.6, {
          type: "sawtooth",
          delay: i * 0.16,
          to: pitch,
        })
      );
      times(24, () => clap(some(2.7, 4.2), 0.1));
    },
    waltz: () =>
      [523, 659, 659, 494, 587, 587, 523, 659, 784].forEach((pitch, i) => {
        tone(pitch, i % 3 ? 0.035 : 0.06, 0.24, {
          delay: i * 0.2,
          type: "triangle",
        });
        if (i % 3 === 0)
          tone(pitch / 4, 0.09, 0.3, { delay: i * 0.2, type: "triangle" });
      }),
    ball: () =>
      [0, 0.36, 0.66, 0.9, 1.08, 1.21, 1.3].forEach((delay, i) =>
        drum(150, 0.3 / (1 + i * 0.35), delay)
      ),
    hum() {
      [220, 277, 330, 440, 554, 660].forEach((pitch, i) =>
        tone(pitch, 0.045, 1.5 - i * 0.12, {
          delay: i * 0.11,
          type: "triangle",
        })
      );
      tone(100, 0.05, 1.8, { type: "sawtooth" });
    },
    harp: () =>
      [262, 330, 392, 494, 587, 784, 988, 1175].forEach((pitch, i) =>
        pluck(pitch, 0.17, i * 0.075)
      ),
    strum() {
      [
        [110, 165, 220, 277, 330, 440],
        [117, 175, 233, 294, 349, 466],
        [110, 165, 220, 277, 330, 440],
      ].forEach((chord, bar) =>
        chord.forEach((pitch, i) => pluck(pitch, 0.2, bar * 0.46 + i * 0.018))
      );
    },
    glass: () =>
      [1047, 1319, 1568, 2093, 2637].forEach((pitch, i) => {
        tone(pitch, 0.03, 2.4, { delay: i * 0.16 });
        tone(pitch * 1.005, 0.02, 2.2, { delay: i * 0.16 });
      }),
    coins: () =>
      times(15, () => {
        const pitch = some(2300, 4400);
        const delay = some(0, 1.1) ** 1.4;
        tone(pitch, 0.045, 0.2, { delay });
        tone(pitch * 1.51, 0.02, 0.12, { delay });
      }),
    gong: () =>
      [98, 147, 198, 263, 391].forEach((pitch, i) =>
        tone(pitch, 0.15 / (1 + i * 0.7), 3.6 / (1 + i * 0.25), {
          to: pitch * 0.985,
        })
      ),
    bowl() {
      for (const [pitch, delay] of [
        [264, 0],
        [396, 1.1],
      ]) {
        tone(pitch, 0.12, 3.6, { delay });
        tone(pitch * 1.008, 0.1, 3.6, { delay });
        tone(pitch * 2.71, 0.03, 1.9, { delay });
      }
    },

    // ---- the scenes
    /** The reed pipe and the drum that tell the tower how far it is */
    gralla() {
      const tune = [
        587, 659, 740, 784, 880, 784, 740, 659, 740, 880, 988, 880, 784, 740,
        659, 587, 740, 880, 1175,
      ];
      tune.forEach((pitch, i) => {
        const long = i === tune.length - 1 ? 1.6 : 0.36;
        voice(pitch, 2100, 0.11, long, { delay: i * 0.36 });
        if (i % 2 === 0) drum(120, 0.14, i * 0.36);
      });
    },
    applause() {
      hiss(700, 1100, 0.2, 1.8);
      times(64, () => clap(some(0, 2.8), 0.16));
      times(5, () =>
        voice(some(220, 330), 900, 0.07, 0.5, { delay: some(0, 0.9), to: 390 })
      );
    },
    /** Cak-cak-cak: two halves of the choir that fill each other's gaps */
    chant() {
      times(56, (i) => {
        const wild = i > 40;
        const at = i * 0.155;
        if (i % 8 !== 7 || wild)
          times(2, (k) =>
            voice(
              150 + (i % 2) * 28 + k * 9,
              i % 2 ? 1150 : 850,
              wild ? 0.16 : 0.11,
              0.075,
              { delay: at + some(0, 0.012), to: 120 }
            )
          );
        if (i % 8 === 0) voice(98, 420, 0.14, 0.7, { delay: at, to: 92 });
      });
      voice(220, 800, 0.16, 0.6, { delay: 8.9, to: 130 });
    },
    drums() {
      times(48, (i) => {
        const at = i * 0.135;
        if (i % 8 === 0) tone(82, 0.2, 1.4, { delay: at });
        if (i % 3 !== 1) drum(i % 2 ? 190 : 125, 0.17, at);
        if (i % 2 === 0) hiss(6500, 4200, 0.07, 0.12, at);
        if (i % 4 === 0) bronze([554, 645, 757][(i / 4) % 3], at, 0.05);
      });
    },
    /** The rest of the island holds its breath. Only the crickets do not know. */
    nyepi() {
      duck(9);
      tone(82, 0.16, 5);
      times(6, (i) =>
        times(4, (k) =>
          tone(4300, 0.012, 0.05, { delay: 2 + i * 1.1 + k * 0.075 })
        )
      );
    },
    monkey: () =>
      [0, 0.15, 0.29, 0.42, 0.8, 0.93].forEach((delay, i) =>
        voice(520 + i * 55, 1700, 0.17, 0.12, { delay, to: 900 + i * 60 })
      ),
    paddle() {
      times(4, (i) => hiss(1500, 420, 0.16, 0.4, i * 0.62));
    },
  };
  return (name: SoundEffect) => effects[name]();
}
