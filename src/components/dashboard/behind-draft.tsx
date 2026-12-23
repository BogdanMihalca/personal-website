import { openChecks, checksOf } from "@/lib/draft-checks";
import { list, object, text } from "@/lib/loose";

function webAddress(value: unknown) {
  try {
    const url = new URL(text(value));
    return /^https?:$/.test(url.protocol) ? url : null;
  } catch {
    return null;
  }
}

/** Where a drafted note came from, for checking it before it goes out. */
export function BehindDraft({
  idea,
  report,
  current,
}: {
  idea: string;
  report: unknown;
  /** The note as it is now, as Markdown */
  current: string;
}) {
  const { plan, facts, dropped_facts, post } = object(report);
  const readerGets = text(object(plan).reader_gets);
  const { share_text, share_community, share_why } = object(post);
  // What was rewritten since is settled
  const toCheck = openChecks(checksOf(report), current);

  return (
    <details className="panel mb-9 p-4 md:px-6">
      <summary className="cursor-pointer font-medium">
        Behind this draft
        <span className="label ml-3 text-muted">
          {list(facts).length} {list(facts).length === 1 ? "fact" : "facts"} ·{" "}
          {toCheck.length} to check
        </span>
      </summary>
      <div className="mt-5 max-w-[72ch] space-y-7 text-[15px]">
        <Part title="The idea">
          <p className="text-body">{idea}</p>
          {readerGets && (
            <p className="mt-2 text-muted">For the reader: {readerGets}</p>
          )}
        </Part>
        {toCheck.length > 0 && (
          <Part title="Check these yourself">
            <ul className="list-disc space-y-1 pl-5 text-danger">
              {toCheck.map(({ label, quote, why }, i) => (
                <li key={i}>
                  {label}: “{quote}” {why}
                </li>
              ))}
            </ul>
          </Part>
        )}
        {text(share_text) && (
          <Part title="To share by hand">
            <p className="whitespace-pre-line text-body">{text(share_text)}</p>
            {text(share_community) && (
              <p className="mt-2 text-muted">
                A place for it: {text(share_community)}. {text(share_why)}
              </p>
            )}
          </Part>
        )}
        <Part title="Facts and where they are from">
          <ol className="list-decimal space-y-3 pl-5">
            {list(facts).map((fact, i) => {
              const { claim, quote, url } = object(fact);
              const source = webAddress(url);
              return (
                <li key={i}>
                  {text(claim)}
                  {text(quote) && (
                    <span className="block text-muted">“{text(quote)}”</span>
                  )}
                  {source && (
                    <a
                      href={source.href}
                      target="_blank"
                      rel="noreferrer"
                      className="text-link [overflow-wrap:anywhere]"
                    >
                      {source.hostname}
                    </a>
                  )}
                </li>
              );
            })}
          </ol>
          {list(dropped_facts).length > 0 && (
            <p className="mt-3 text-muted">
              {list(dropped_facts).length} dropped: the quote was not on the
              page.
            </p>
          )}
        </Part>
      </div>
    </details>
  );
}

function Part({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="label mb-2 text-muted">{title}</h2>
      {children}
    </section>
  );
}
