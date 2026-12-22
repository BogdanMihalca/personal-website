/** The optional cookie groups, named as Google's consent mode names them. */
export const groups = [
  {
    id: "analytics",
    label: "Analytics",
    text: "Which pages get read and what gets used, so I know what's worth making.",
    keys: ["analytics_storage"],
  },
  {
    id: "ads",
    label: "Advertising",
    text: "Measures ads and may tailor them.",
    keys: ["ad_storage", "ad_user_data", "ad_personalization"],
  },
  {
    id: "personalization",
    label: "Personalisation",
    text: "Remembers preferences inside Google's services.",
    keys: ["personalization_storage"],
  },
] as const;

type GroupId = (typeof groups)[number]["id"];
export type Choice = Record<GroupId, boolean>;

export const nothing: Choice = {
  analytics: false,
  ads: false,
  personalization: false,
};

/** Fired by any "Cookie settings" button. */
export const OPEN_EVENT = "open-cookie-settings";

// The same key and shape as the old site, so earlier choices still count
const KEY = "cookieConsent";

export function readChoice(): Choice | null {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (!stored || typeof stored !== "object") return null;
    return Object.fromEntries(
      // The old site's advertising switch covered fewer keys. A yes to some of
      // them is not a yes to all.
      groups.map(({ id, keys }) => [
        id,
        keys.every((key) => stored[key] === true),
      ])
    ) as Choice;
  } catch {
    return null;
  }
}

export function saveChoice(choice: Choice) {
  const values = Object.fromEntries(
    groups.flatMap(({ id, keys }) => keys.map((key) => [key, choice[id]]))
  );
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({
        necessary: true,
        functionality_storage: true,
        security_storage: true,
        ...values,
      })
    );
  } catch {
    // Storage is blocked: the choice lasts for this page
  }
}
