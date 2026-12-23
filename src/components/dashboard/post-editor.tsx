"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type ReactNode } from "react";
import { PostStatus } from "@prisma/client";
import { toast } from "sonner";
import { ContentRenderer } from "@/lib/content-renderer";
import type { NoteText } from "@/lib/data/text-changes";
import { createPost, updatePost } from "@/lib/db-actions/post-actions";
import { upsertSEOData } from "@/lib/db-actions/seo-actions";
import type { DraftCheck } from "@/lib/draft-checks";
import type { SEOData } from "@/lib/types/form-types";
import { slugify } from "@/lib/utils";
import { ChangePanel } from "./change-panel";
import { CoverPanel, type CoverTools } from "./cover-panel";
import { RichText } from "./rich-text";
import { shareToSocial } from "./share";
import { statusName } from "./status-name";

interface EditorPost {
  id: number;
  title: string;
  slug: string;
  shortDesc: string;
  mainImage: string;
  featured: boolean;
  status: PostStatus;
  categoryId: number | null;
  tags: number[];
  /** The note as JSON text */
  content: string;
  seo: SEOData;
}

interface Option {
  id: number;
  name: string;
}

interface PostEditorProps {
  post?: EditorPost;
  categories: Option[];
  tags: Option[];
  coverTools: CoverTools;
  /** Whether this person and this server can ask for another text */
  canChangeText?: boolean;
  /** What the workflow was not sure about in its draft */
  checks?: DraftCheck[];
}

const blank: Omit<EditorPost, "id"> = {
  title: "",
  slug: "",
  shortDesc: "",
  mainImage: "",
  featured: false,
  status: PostStatus.DRAFT,
  categoryId: null,
  tags: [],
  content: "{}",
  seo: {},
};

const seoFields: { name: keyof SEOData; label: string; long?: boolean }[] = [
  { name: "metaTitle", label: "Search title" },
  { name: "metaDesc", label: "Search description", long: true },
  { name: "ogTitle", label: "Title when shared" },
  { name: "ogDesc", label: "Description when shared", long: true },
  { name: "ogImage", label: "Image URL when shared" },
  { name: "keywords", label: "Keywords, separated by commas" },
  { name: "canonicalUrl", label: "Canonical URL" },
];

const saveLabels: Record<PostStatus, string> = {
  PUBLISHED: "Publish",
  DRAFT: "Save draft",
  ARCHIVED: "Save to archive",
  SCHEDULED: "Save",
};

/** One form for new and existing notes. */
export function PostEditor({
  post,
  categories,
  tags,
  coverTools,
  canChangeText,
  checks = [],
}: PostEditorProps) {
  const router = useRouter();
  const [values, setValues] = useState(post ?? blank);
  // A new note's slug follows its title until someone types a slug
  const [ownSlug, setOwnSlug] = useState(!!post);
  const [view, setView] = useState<"write" | "preview">("write");
  const [busy, setBusy] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [slugTaken, setSlugTaken] = useState(false);
  // The text field reads its content once, so another text needs a new field
  const [textVersion, setTextVersion] = useState(0);

  const set = (change: Partial<typeof values>) =>
    setValues((current) => ({ ...current, ...change }));

  function replaceText({ title, shortDesc, content }: NoteText) {
    set({ title, shortDesc, content });
    setTextVersion((version) => version + 1);
  }

  async function save() {
    setBusy(true);
    setSlugTaken(false);
    try {
      const { seo, content, ...fields } = values;
      const saved = post
        ? await updatePost({
            ...fields,
            id: post.id,
            content,
          })
        : await createPost({
            ...fields,
            content: content ? JSON.parse(content) : null,
            categoryId: fields.categoryId ?? undefined,
          });
      if ("error" in saved) {
        setSlugTaken(true);
        toast.error("That slug is already in use");
        return;
      }
      if (post || Object.values(seo).some(Boolean)) {
        await upsertSEOData(saved.id, seo);
      }
      if (fields.status === PostStatus.PUBLISHED) {
        // The site has another root layout, so this is a full page load
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign(`/blog/${saved.slug}`);
      } else {
        toast.success("Saved");
        router.push("/blog/dashboard");
      }
    } catch {
      toast.error("It wasn't saved. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const live = post?.status === PostStatus.PUBLISHED;
  const saveLabel = busy
    ? "Saving…"
    : live && values.status === PostStatus.PUBLISHED
      ? "Update"
      : saveLabels[values.status];

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}
    >
      <div className="mb-8 flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-[38px] leading-none font-semibold tracking-[-0.035em] md:text-[56px]">
          {post ? "Edit note" : "New note"}
        </h1>
        <Link href="/blog/dashboard" className="btn">
          Back
        </Link>
        {live && (
          <button
            type="button"
            className="btn"
            disabled={sharing}
            onClick={async () => {
              setSharing(true);
              await shareToSocial({
                title: values.title,
                slug: post.slug,
                summary: values.shortDesc,
                image: values.mainImage,
              });
              setSharing(false);
            }}
          >
            {sharing ? "Sharing…" : "Share"}
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {saveLabel}
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-5">
          <label className="field">
            Title
            <input
              name="title"
              required
              value={values.title}
              onChange={({ target }) =>
                set({
                  title: target.value,
                  ...(!ownSlug && { slug: slugify(target.value) }),
                })
              }
            />
          </label>
          <label className="field">
            Slug
            <input
              name="slug"
              required
              value={values.slug}
              aria-invalid={slugTaken}
              onChange={({ target }) => {
                setOwnSlug(true);
                setSlugTaken(false);
                set({ slug: target.value });
              }}
            />
            {slugTaken && (
              <span className="mt-1 block text-[14px] font-normal text-danger">
                Another note uses this slug. Pick a different one.
              </span>
            )}
          </label>
          <label className="field">
            Summary
            <textarea
              name="shortDesc"
              rows={2}
              value={values.shortDesc}
              onChange={({ target }) => set({ shortDesc: target.value })}
            />
          </label>

          {post && canChangeText && (
            <ChangePanel
              postId={post.id}
              note={values}
              checks={checks}
              onUse={replaceText}
            />
          )}

          <div>
            <div className="mb-3 flex gap-2" role="group" aria-label="View">
              {(["write", "preview"] as const).map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={view === name}
                  onClick={() => setView(name)}
                  className="chip aria-pressed:border-ink aria-pressed:font-medium"
                >
                  {name === "write" ? "Write" : "Preview"}
                </button>
              ))}
            </div>
            {view === "write" ? (
              <RichText
                key={textVersion}
                content={values.content}
                onChange={(content) => set({ content })}
              />
            ) : (
              <div className="panel min-h-[480px] p-6">
                <ContentRenderer content={values.content} />
              </div>
            )}
          </div>

          <details className="panel p-5">
            <summary className="cursor-pointer font-semibold">
              Search and sharing
            </summary>
            <p className="mt-2 text-[15px] text-muted">
              Optional. Empty fields use the title and the summary.
            </p>
            <div className="mt-4 space-y-4">
              {seoFields.map(({ name, label, long }) => {
                const props = {
                  name,
                  value: values.seo[name] ?? "",
                  onChange: ({
                    target,
                  }: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
                    set({ seo: { ...values.seo, [name]: target.value } }),
                };
                return (
                  <label key={name} className="field">
                    {label}
                    {long ? (
                      <textarea rows={2} {...props} />
                    ) : (
                      <input {...props} />
                    )}
                  </label>
                );
              })}
            </div>
          </details>
        </div>

        <div className="space-y-5 lg:sticky lg:top-6 lg:self-start">
          <Panel title="Publishing">
            <label className="field">
              Status
              <select
                name="status"
                value={values.status}
                onChange={({ target }) =>
                  set({ status: target.value as PostStatus })
                }
              >
                {Object.values(PostStatus).map((status) => (
                  <option key={status} value={status}>
                    {statusName(status)}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-3 text-[15px]">
              <input
                type="checkbox"
                name="featured"
                checked={values.featured}
                onChange={({ target }) => set({ featured: target.checked })}
                className="size-4 accent-(--accent)"
              />
              Feature it on the home page
            </label>
          </Panel>

          <Panel title="Filed under">
            <label className="field">
              Category
              <select
                name="category"
                value={values.categoryId ?? ""}
                onChange={({ target }) =>
                  set({ categoryId: Number(target.value) || null })
                }
              >
                <option value="">None</option>
                {categories.map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <TagPicker
              options={tags}
              selected={values.tags}
              onChange={(tags) => set({ tags })}
            />
          </Panel>

          <Panel title="Image">
            <CoverPanel
              postId={post?.id}
              value={values.mainImage}
              onChange={(mainImage) => set({ mainImage })}
              tools={coverTools}
            />
          </Panel>
        </div>
      </div>
    </form>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="panel space-y-4 p-5">
      <h2 className="text-[18px] leading-tight font-semibold">{title}</h2>
      {children}
    </section>
  );
}

interface TagPickerProps {
  options: Option[];
  selected: number[];
  onChange: (ids: number[]) => void;
}

function TagPicker({ options, selected, onChange }: TagPickerProps) {
  const [query, setQuery] = useState("");
  const chosen = options.filter(({ id }) => selected.includes(id));
  const matches = options.filter(({ name }) =>
    name.toLowerCase().includes(query.trim().toLowerCase())
  );
  const toggle = (id: number) =>
    onChange(
      selected.includes(id)
        ? selected.filter((other) => other !== id)
        : [...selected, id]
    );

  return (
    <fieldset>
      <legend className="text-[15px] font-medium">Tags</legend>
      {chosen.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {chosen.map(({ id, name }) => (
            <li key={id}>
              <button
                type="button"
                className="chip h-[28px]"
                aria-label={`Remove ${name}`}
                onClick={() => toggle(id)}
              >
                {name} <span aria-hidden>×</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.preventDefault(); // not the form
        }}
        placeholder="Find a tag"
        aria-label="Find a tag"
        className="input mt-2 h-[38px] w-full"
      />
      <ul className="mt-2 max-h-[200px] overflow-y-auto rounded-lg border border-line p-2">
        {matches.map(({ id, name }) => (
          <li key={id}>
            <label className="flex cursor-pointer items-center gap-2.5 py-1 text-[15px]">
              <input
                type="checkbox"
                checked={selected.includes(id)}
                onChange={() => toggle(id)}
                className="size-4 accent-(--accent)"
              />
              {name}
            </label>
          </li>
        ))}
        {!matches.length && (
          <li className="py-1 text-[15px] text-muted">No tags found.</li>
        )}
      </ul>
    </fieldset>
  );
}
