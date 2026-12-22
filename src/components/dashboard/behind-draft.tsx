interface Report {
  plan?: { format?: string; reader_gets?: string };
  facts?: { claim?: string; quote?: string; url?: string }[];
  dropped_facts?: { claim?: string }[];
  checks?: { bad_links?: unknown[]; unknown_numbers?: unknown[] };
  post?: { share_text?: string; share_community?: string; share_why?: string };
}

const list = <T,>(value: T[] | undefined) =>
  Array.isArray(value) ? value : [];

/** Where a drafted note came from, for checking it before it goes out. */
export function BehindDraft({
  idea,
  report,
}: {
  idea: string;
  report: unknown;
}) {
  const { plan, facts, dropped_facts, checks, post } = (report ?? {}) as Report;
  const toCheck = [
    ...list(checks?.unknown_numbers).map(
      (value) => `Number without a source: ${value}`,
    ),
    ...list(checks?.bad_links).map(
      (value) => `Link not among the sources: ${value}`,
    ),
  ];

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
          {plan?.reader_gets && (
            <p className="mt-2 text-muted">
              For the reader: {plan.reader_gets}
            </p>
          )}
        </Part>
        {toCheck.length > 0 && (
          <Part title="Check these yourself">
            <ul className="list-disc space-y-1 pl-5 text-danger">
              {toCheck.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </Part>
        )}
        {post?.share_text && (
          <Part title="To share by hand">
            <p className="whitespace-pre-line text-body">{post.share_text}</p>
            {post.share_community && (
              <p className="mt-2 text-muted">
                A place for it: {post.share_community}. {post.share_why}
              </p>
            )}
          </Part>
        )}
        <Part title="Facts and where they are from">
          <ol className="list-decimal space-y-3 pl-5">
            {list(facts).map(({ claim, quote, url }, i) => (
              <li key={i}>
                {claim}
                {quote && <span className="block text-muted">“{quote}”</span>}
                {url && /^https?:\/\//.test(url) && (
                  <a
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-link [overflow-wrap:anywhere]"
                  >
                    {new URL(url).hostname}
                  </a>
                )}
              </li>
            ))}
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
