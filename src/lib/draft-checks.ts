import { list, object, text } from "@/lib/loose";

/** Something the workflow's own editor was not sure about. */
export interface DraftCheck {
  label: string;
  quote: string;
  why: string;
  /** The draft had these exact words, so once they are gone it is settled */
  tracked: boolean;
}

/** The same words, whatever the quotation marks, emphasis and line breaks. */
const plain = (value: string) =>
  value
    .replace(/\[([^\]]*)\]\(([^)]*)\)/g, "$1 $2 ")
    .replace(/[*_`~]/g, "")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

const has = (whole: string, quote: string) =>
  !!plain(quote) && plain(whole).includes(plain(quote));

export function checksOf(report: unknown): DraftCheck[] {
  const { checks, post } = object(report);
  const { unknown_numbers, bad_links, last_editor_notes } = object(checks);
  const { title, standfirst, body_md, extra_md } = object(post);
  const draft = [title, standfirst, body_md, extra_md].map(text).join("\n");
  const check = (label: string, quote: string, why = ""): DraftCheck => ({
    label,
    quote,
    why,
    tracked: has(draft, quote),
  });
  // What the editor still objected to when the rewrites ran out
  const left = (key: string, label: string) =>
    list(object(last_editor_notes)[key]).map((note) => {
      const { quote, problem, question } = object(note);
      return check(label, text(quote), text(problem) || text(question));
    });
  return [
    ...left("unsupported_claims", "Not backed by a source"),
    ...left("invented_experience", "Not something you said"),
    ...left("lost_reader", "Could lose a reader"),
    ...left("story_breaks", "Breaks the flow"),
    ...list(unknown_numbers).map((value) =>
      check("Number without a source", text(value)),
    ),
    ...list(bad_links).map((value) =>
      check("Link not among the sources", text(value)),
    ),
  ];
}

/** The checks that still matter for the text as it is now. */
export const openChecks = (checks: DraftCheck[], current: string) =>
  checks.filter(({ quote, tracked }) => !tracked || has(current, quote));
