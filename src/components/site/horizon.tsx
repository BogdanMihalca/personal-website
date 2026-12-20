/** One smooth ridge per shape: never a stack of layers */
const ridges = {
  low: "M0 62C190 38 330 36 520 52S820 76 1010 52 1300 26 1440 44V101H0Z",
  wide: "M0 40C200 22 360 44 560 58S900 62 1080 40 1320 32 1440 56V101H0Z",
  steep: "M0 70C160 78 340 30 540 32S860 70 1060 68 1330 36 1440 22V101H0Z",
};

export type HorizonShape = keyof typeof ridges;

/** The top edge of a section: hills in its own colour, over the section above. */
export function Horizon({ shape }: { shape: HorizonShape }) {
  return (
    <svg
      className="horizon"
      viewBox="0 0 1440 100"
      preserveAspectRatio="none"
      aria-hidden
    >
      <path d={ridges[shape]} />
    </svg>
  );
}
