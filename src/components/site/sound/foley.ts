/** All made on the spot from noise and tones: there are no sound files */
let context: AudioContext | undefined;

function noise(length: number) {
  const audio = context!;
  const buffer = audio.createBuffer(
    1,
    Math.ceil(audio.sampleRate * length),
    audio.sampleRate
  );
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  const source = audio.createBufferSource();
  source.buffer = buffer;
  return source;
}

/** Quick in, soft out */
function shape(at: number, loud: number, length: number) {
  const gain = context!.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(loud, at + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  gain.connect(context!.destination);
  return gain;
}

function tone(at: number, pitch: number, loud: number, length: number) {
  const wave = context!.createOscillator();
  wave.type = "triangle";
  wave.frequency.value = pitch;
  wave.connect(shape(at, loud, length));
  wave.start(at);
  wave.stop(at + length);
}

function rustle(at: number, pitch: number, loud: number, length: number) {
  const filter = context!.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(pitch, at);
  filter.frequency.exponentialRampToValueAtTime(pitch / 3, at + length);
  filter.connect(shape(at, loud, length));
  const source = noise(length);
  source.connect(filter);
  source.start(at);
}

const sounds: Record<string, (at: number) => void> = {
  /** A card slides over felt and lands */
  card: (at) => {
    rustle(at, 3200, 0.14, 0.09);
    rustle(at + 0.07, 500, 0.2, 0.05);
  },
  /** Two coins */
  coin: (at) => {
    tone(at, 1870, 0.05, 0.12);
    tone(at + 0.05, 2490, 0.045, 0.22);
  },
  /** A key of the console */
  key: (at) => rustle(at, 1500, 0.16, 0.035),
  /** A small rocket, some way off */
  launch: (at) => {
    rustle(at, 260, 0.3, 2.6);
    rustle(at + 0.15, 900, 0.09, 2);
  },
  /** A small camera iris shutter */
  shutter: (at) => {
    rustle(at, 4200, 0.13, 0.022);
    rustle(at + 0.03, 1750, 0.11, 0.028);
  },
};

function play(name: string) {
  context ??= new AudioContext();
  void context.resume();
  sounds[name]?.(context.currentTime + 0.01);
}

/** Plays a named foley cue only when the visitor turned Sounds on. */
export function playIfEnabled(name: keyof typeof sounds) {
  try {
    if (localStorage.getItem("sound") !== "on") return;
  } catch {
    return;
  }
  play(name);
}

/** Only real presses count, so the demos never make a sound by themselves */
export function listen() {
  const onClick = (event: MouseEvent) => {
    if (!event.isTrusted) return;
    const name = (event.target as Element).closest<HTMLElement>("[data-sound]")
      ?.dataset.sound;
    if (name) play(name);
  };
  const onSubmit = (event: SubmitEvent) => {
    if ((event.target as Element).matches(".console-input")) play("key");
  };
  addEventListener("click", onClick);
  addEventListener("submit", onSubmit, true);
  return () => {
    removeEventListener("click", onClick);
    removeEventListener("submit", onSubmit, true);
    void context?.close();
    context = undefined;
  };
}
