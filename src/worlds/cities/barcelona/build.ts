import { Group, MathUtils, Vector3 } from "three";
import type { World } from "../../engine/world";
import { craneJib, craneLoad, craneMast, hoistedBox } from "./assets/landmarks";
import { castellers } from "./castellers";
import { dragon } from "./dragon";
import { coffeeRoute } from "./coffee-route";
import { fireworks } from "./fireworks";
import { GLORIES, SAGRADA } from "./plan";
import { seafront } from "./seafront";
import { campNou } from "./stadium";
import { tibidabo } from "./tibidabo";
import { alongDiagonal, ciutadella, oldTown } from "./assets/quarters";

const smooth = (t: number) => MathUtils.smoothstep(t, 0, 1);

/** What only Barcelona has, and what its easter eggs do. */
export async function build(world: World) {
  alongDiagonal(world);
  oldTown(world);
  ciutadella(world);
  await seafront(world);
  campNou(world);
  tibidabo(world);
  await world.breathe();
  gold(world);
  torreGlories(world);
  sagradaCrane(world);
  fountain(world);
  castellers(world);
  dragon(world);
  harbour(world);
  promenade(world, fireworks(world));
  coffee(world);
  coffeeRoute(world);
  rides(world);
}

/** The steel skin of the fish: bands of light that run along its scales */
function gold({ kit, mesh }: World) {
  const fish = mesh("bcn-peix-dor");
  if (!fish) return;
  fish.material = kit.showpiece(
    `vec3 eye = normalize(vViewPosition);
     vec3 ray = normalize((viewMatrix * vec4(uSun, 0.0)).xyz);
     vec3 along = normalize((viewMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz);
     float off = dot(along, normalize(eye + ray));
     float streak = pow(max(0.0, 1.0 - off * off), 14.0)
       * max(0.0, dot(normal, ray) * 0.7 + 0.3);
     float weave = 0.65 + 0.35 * step(0.35, fract(vPlace.x * 9.0 + vPlace.y * 6.0))
       * step(0.35, fract(vPlace.x * 9.0 - vPlace.y * 6.0));
     float low = 1.0 - smoothstep(0.2, 0.6, normalize(uSun).y);
     diffuseColor.rgb *= 0.55 + 0.45 * weave;
     totalEmissiveRadiance += vec3(1.0, 0.62, 0.2) * vLamp * weave
       * (0.3 + streak * (0.9 + low * 2.4)) * (1.0 - uNight * 0.7);`,
    {},
    { roughness: 0.34, metalness: 0.35 }
  );
}

/** Three light shows on the tower. Every click shows the next one. */
function torreGlories(world: World) {
  const { kit, fx, mesh } = world;
  const show = { value: 0 };
  const power = { value: 0 };
  const tower = mesh("bcn-torre-glories");
  if (!tower) return;
  tower.material = kit.showpiece(
    `float up = vPlace.y / 4.95;
     float turnAround = atan(vPlace.z - (${GLORIES[1].toFixed(2)}), vPlace.x - ${GLORIES[0].toFixed(2)});
     vec3 aurora = mix(vec3(0.05, 0.9, 0.62), vec3(0.42, 0.2, 1.0),
         0.5 + 0.5 * sin(up * 7.0 + uTime * 0.9))
       * (0.35 + 0.65 * smoothstep(0.25, 0.9,
         0.5 + 0.5 * sin(up * 11.0 - uTime * 2.6 + sin(turnAround * 3.0 + uTime) * 1.6)));
     float bar = step(0.5, fract(turnAround * 4.0 / 3.1416 + uTime * 0.06));
     vec3 senyera = mix(vec3(1.0, 0.72, 0.04), vec3(0.9, 0.04, 0.05), bar)
       * (0.72 + 0.28 * sin(up * 5.0 - uTime * 2.2));
     vec3 beat = mix(vec3(1.0, 0.22, 0.3), vec3(0.2, 0.5, 1.0), up)
       * (0.25 + 0.9 * pow(0.5 + 0.5 * sin(uTime * 2.4 - up * 2.0), 3.0));
     vec3 glowing = uShow < 1.5 ? aurora : uShow < 2.5 ? senyera : beat;
     totalEmissiveRadiance = mix(totalEmissiveRadiance,
       glowing * (0.45 + 0.85 * uNight), uPower * step(0.1, vLamp));`,
    { uShow: show, uPower: power }
  );
  const names = ["Aurora", "Senyera", "Pulse"];
  let clicks = 0;
  world.egg("light-show", ({ at, night }) => {
    show.value = (clicks % 3) + 1;
    const mine = (clicks += 1);
    fx.during(14, (share) => {
      if (mine !== clicks) return; // the next show has started
      power.value = Math.min(1, share * 10, (1 - share) * 6);
    });
    fx.ring({
      at: at.clone().setY(0.1),
      color: "#8fb4ff",
      radius: 2.6,
      strength: 0.4,
    });
    const tip = night < 0.45 ? " It looks its best after dark." : "";
    return `${names[(clicks - 1) % 3]}, show ${((clicks - 1) % 3) + 1} of 3. Jean Nouvel’s tower opened in 2005.${tip}`;
  });
}

/** The crane that has been part of the skyline for as long as the church */
function sagradaCrane({ kit, root, fx, egg, each, add }: World) {
  const { landmark } = kit.materials;
  const crane = new Group();
  crane.name = "bcn-sagrada-crane";
  const [x, z] = [SAGRADA[0] + 0.95, SAGRADA[1] - 0.55];
  crane.position.set(x, 4.55, z);
  root.add(crane);
  const mast = add("bcn-crane-mast", craneMast(), landmark);
  const jib = new Group();
  jib.position.y = 1.5;
  const arm = add("bcn-crane-jib", craneJib(), landmark);
  const load = add("bcn-crane-load", craneLoad(), landmark, [1, 0, 0]);
  jib.add(arm, load);
  crane.add(mast, jib);
  // Its scaffold goes down to the ground
  const foot = add("bcn-crane-foot", craneMast(), landmark, [x, 0, z]);
  foot.scale.set(1, 4.55 / 1.5, 1);

  let swing = 0;
  let drop = 0.35;
  each((time) => {
    jib.rotation.y = 2.4 + Math.sin(time * 0.12) * 0.35 + swing;
    load.scale.set(1, drop, 1);
    load.rotation.z = Math.sin(time * 1.6) * 0.05 * (1 + swing);
  });
  egg("still-building", ({ at }) => {
    fx.during(9, (share) => {
      swing = Math.sin(smooth(share) * Math.PI) * 2.3;
      drop = 0.35 + Math.sin(smooth(share) * Math.PI) ** 2 * 0.75;
    });
    fx.burst({
      at: at.clone().setY(5.4),
      count: 18,
      colors: ["#e8d6b4", "#f4ead6"],
      up: 0.25,
      out: 0.5,
      size: 0.09,
      life: 2.4,
      over: 3,
      drift: 0.3,
    });
  });
}

/** The fountain has low jets at night, and a real show when asked */
function fountain({ scene, fx, egg, each, kit, ground }: World) {
  const place = scene.landmarks.find(({ id }) => id === "bcn-font-magica");
  if (!place) return;
  const { at: spot, turn = 0, scale = 1 } = place;
  const basin = new Vector3(
    spot[0] + Math.sin(turn) * 1.75 * scale,
    ground(...spot) + 0.25,
    spot[1] + Math.cos(turn) * 1.75 * scale
  );
  let next = 0;
  each((_, real) => {
    if (kit.night.value < 0.5 || real < next) return;
    next = real + 0.35;
    fx.burst({
      at: basin,
      count: 2,
      colors: ["#ffe2ad", "#bfe4ff"],
      up: 0.9,
      out: 0.1,
      gravity: 1.5,
      life: 1.1,
      size: 0.045,
      glow: true,
      spread: 0.12,
    });
  });
  const acts = [
    ["#ff4f7b", "#ff9a4f"],
    ["#4fc3ff", "#8f7bff"],
    ["#ffd24f", "#ff6a3d"],
    ["#5dffb0", "#4fa9ff"],
    ["#ff5fd0", "#ffe27a"],
  ];
  egg("magic-fountain", () => {
    let shot = -1;
    fx.during(11, (share) => {
      const beat = Math.floor(share * 90);
      if (beat === shot) return;
      shot = beat;
      const colors = acts[Math.floor(share * 4.99)];
      const tall = 1.6 + 1.5 * Math.abs(Math.sin(share * 21));
      fx.burst({
        at: basin,
        count: 5,
        colors,
        up: tall,
        out: 0.3,
        gravity: 2.6,
        life: 1.7,
        size: 0.07,
        glow: true,
        spread: 0.08,
      });
      const angle = beat * 0.7;
      fx.burst({
        at: basin
          .clone()
          .add(new Vector3(Math.cos(angle) * 0.5, 0, Math.sin(angle) * 0.5)),
        count: 3,
        colors: [colors[1]],
        up: 1.2,
        out: 0.15,
        gravity: 2.4,
        life: 1.2,
        size: 0.05,
        glow: true,
        spread: 0.04,
      });
    });
    acts.slice(0, 4).forEach(([color], i) =>
      fx.beam({
        at: basin,
        color,
        phase: i * 1.6,
        life: 11,
        height: 6,
        sway: 0.5,
      })
    );
  });
}

/** The crane lifts a box onto the ship. The cruise ship answers with its horn. */
function harbour(world: World) {
  const { scene, fx, egg, add, kit, each, mesh } = world;
  const port = scene.landmarks.find(({ id }) => id === "bcn-port");
  if (port) {
    const [x, z] = port.at;
    const crate = add("bcn-port-crate", hoistedBox(), kit.materials.landmark, [
      x + 0.3,
      0.5,
      z - 0.3,
    ]);
    let trip = 0;
    let busy = false;
    each((time) => {
      if (!busy) trip = 0.5 + 0.5 * Math.sin(time * 0.22);
      const lift = Math.sin(MathUtils.clamp(trip, 0, 1) * Math.PI);
      crate.position.set(
        x + 0.3,
        0.36 + lift * 0.5 + trip * 0.35,
        z - 0.35 + smooth(trip) * 1.9
      );
    });
    egg("port-ops", ({ at }) => {
      busy = true;
      fx.during(6.5, (share) => (trip = share), {
        end: () => {
          fx.burst({
            at: new Vector3(x + 0.3, 0.75, z + 1.55),
            count: 14,
            colors: ["#e6dcc8"],
            up: 0.3,
            out: 0.7,
            life: 1.1,
            size: 0.07,
          });
          busy = false;
        },
      });
      fx.ring({ at: at.clone().setY(-0.05), color: "#ffffff", radius: 2.4 });
    });
  }
  const ship = mesh("bcn-cruise-ship");
  if (!ship) return;
  world.target({
    name: "Cruise ship",
    quip: "It has a horn, and it knows how to use it.",
    mesh: "bcn-cruise-ship",
    reach: 1.8,
    label: (into) => into.copy(ship.position).setY(2.1),
    hover: (into) => into.copy(ship.position).setY(0.6),
  });
  egg("bcn-cruise-ship", ({ at }) => {
    fx.ring({ at: at.clone().setY(-0.06), radius: 5, count: 4, life: 3.6 });
    fx.burst({
      at: at.clone().add(new Vector3(-0.8, 1.2, -0.3)),
      count: 16,
      colors: ["#ffffff", "#e8ecef"],
      up: 0.7,
      out: 0.15,
      life: 2.4,
      size: 0.13,
      over: 1.4,
      drift: 0.6,
    });
    return { text: "One long blast: leaving the harbour.", sound: "horn" };
  });
}

/** A runner gets a clock, a distance and a tailwind */
function promenade(world: World, launch: ReturnType<typeof fireworks>) {
  const { target, egg, gust, float, targets, scene, movers, kit } = world;
  target({
    name: "Barceloneta",
    quip: "Flat, by the sea, and always somebody running.",
    mesh: "bcn-boardwalk",
    egg: "10k-run",
    reach: 0.9,
    label: (into) => into.set(0.9, 1, scene.coast(0.9) - 1),
    hover: (into) => into.set(0.9, 0.2, scene.coast(0.9) - 1),
  });
  egg("10k-run", ({ at }) => {
    if (kit.night.value > 0.45) launch(at);
    const runner = targets.find(({ mesh }) => mesh === "bcn-runner");
    if (!runner) return;
    gust(12, 0.8);
    float(14, runner.hover, (share) => {
      const km = Math.min(10, share * 11);
      if (km === 10) return "10.0 km · done";
      const pace = Math.round(292 - share * 14); // seconds
      return `${km.toFixed(1)} km · ${Math.floor(pace / 60)}:${String(pace % 60).padStart(2, "0")} /km`;
    });
    movers.get("bcn-runner")?.dash(34, 14);
  });
}
function coffee({ fx, egg, scene, ground }: World) {
  egg("caffeine-bcn", () => {
    for (const { kind, at } of scene.landmarks) {
      if (kind !== "cafe") continue;
      fx.burst({
        at: new Vector3(at[0], ground(...at) + 0.5, at[1]),
        count: 26,
        colors: ["#ffffff", "#f1e6d8"],
        up: 0.7,
        out: 0.12,
        life: 2.6,
        size: 0.1,
        over: 3,
        drift: 0.35,
      });
    }
  });
}

/** Along in the cable car over the harbour, or with a runner by the sea */
function rides({ vehicle, movers, egg }: World) {
  const cabin = movers.get("bcn-cabin");
  if (cabin) {
    vehicle("bcn-cabin", {
      ...cabin,
      name: "Port Vell cable car",
      // The cabin hangs below its rope
      locate: (into) => cabin.locate(into).setY(into.y - 0.55),
      behind: 2.7,
      up: 0.85,
      ahead: 0.6,
      seaward: -0.75,
    });
  }
  const runner = movers.get("bcn-runner");
  if (runner) {
    vehicle("bcn-runner", {
      ...runner,
      name: "Barceloneta 10K",
      behind: 1.6,
      // Above the roofs of Barceloneta, which come right up to the promenade
      up: 1.2,
      ahead: 0.5,
      seaward: 0.45,
    });
  }
  egg("red-cabin", () => {});
}
