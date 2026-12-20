const ridges = {
  low: {
    back: "M0 62C150 30 260 22 400 40S660 76 820 46 1120 8 1260 24 1400 48 1440 44V101H0Z",
    front: "M0 84C190 60 330 58 520 74S820 98 1010 74 1300 48 1440 66V101H0Z",
  },
  wide: {
    back: "M0 36C120 18 250 24 400 48S700 84 900 58 1220 22 1440 52V101H0Z",
    front: "M0 62C200 44 360 66 560 80S900 84 1080 62 1320 54 1440 78V101H0Z",
  },
  steep: {
    back: "M0 70C180 66 300 30 470 26S740 66 900 70 1200 40 1440 18V101H0Z",
    front: "M0 78C160 86 340 60 540 62S860 92 1060 90 1330 66 1440 56V101H0Z",
  },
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
      <path className="horizon-back" d={ridges[shape].back} />
      <path d={ridges[shape].front} />
    </svg>
  );
}
