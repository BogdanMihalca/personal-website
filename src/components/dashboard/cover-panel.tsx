"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { toast } from "sonner";
import {
  getCover,
  makeCover,
  signCoverUpload,
} from "@/lib/db-actions/cover-actions";

/** What this person and this server can do with covers. */
export interface CoverTools {
  upload: boolean;
  make: boolean;
}

interface CoverPanelProps {
  /** Missing while the note is new */
  postId?: number;
  value: string;
  onChange: (address: string) => void;
  tools: CoverTools;
}

const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const MAX_BYTES = 10_000_000;
const ASK_EVERY_MS = 4000;
const GIVE_UP_MS = 6 * 60_000;

async function send(file: File, postId: number | null) {
  const signed = await signCoverUpload(postId);
  if (!signed) throw new Error("Uploads are not set up");
  const body = new FormData();
  for (const [name, value] of Object.entries(signed.fields)) {
    body.set(name, value);
  }
  body.set("file", file);
  const response = await fetch(signed.address, { method: "POST", body });
  if (!response.ok) throw new Error(`Cloudinary answered ${response.status}`);
  const { secure_url } = (await response.json()) as { secure_url: string };
  return secure_url;
}

export function CoverPanel({
  postId,
  value,
  onChange,
  tools,
}: CoverPanelProps) {
  const file = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [wish, setWish] = useState("");
  const [job, setJob] = useState<{ id: string; since: number } | null>(null);
  const [starting, setStarting] = useState(false);
  const [found, setFound] = useState("");
  const [problem, setProblem] = useState("");
  const making = starting || !!job;

  useEffect(() => {
    if (!job || !postId) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    const end = (message: string) => {
      setProblem(message);
      setJob(null);
    };
    const ask = async () => {
      // A failed call is no answer: ask again until it takes too long
      const state = await getCover(postId, job.id).catch(() => undefined);
      if (stopped) return;
      if (state?.url) {
        setFound(state.url);
        setJob(null);
      } else if (state?.error) {
        end(`No new cover. ${state.error}`);
      } else if (state === null) {
        end("The site restarted and lost track of this cover. Try again.");
      } else if (Date.now() - job.since > GIVE_UP_MS) {
        end("No cover after six minutes. Try again.");
      } else {
        timer = setTimeout(ask, ASK_EVERY_MS);
      }
    };
    timer = setTimeout(ask, ASK_EVERY_MS);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [job, postId]);

  async function upload({ target }: ChangeEvent<HTMLInputElement>) {
    const picked = target.files?.[0];
    target.value = ""; // so the same file can be picked again
    if (!picked) return;
    setProblem("");
    if (!TYPES.includes(picked.type)) {
      return setProblem("Use a JPG, PNG, WebP or AVIF picture.");
    }
    if (picked.size > MAX_BYTES) {
      return setProblem("That picture is over 10 MB. Use a smaller one.");
    }
    setUploading(true);
    try {
      onChange(await send(picked, postId ?? null));
      toast.success("Uploaded. Save the note to keep it.");
    } catch {
      setProblem("The upload didn't work. Try again.");
    } finally {
      setUploading(false);
    }
  }

  async function make() {
    if (!postId) return;
    setProblem("");
    setStarting(true);
    const result = await makeCover(postId, wish).catch(() => ({
      ok: false as const,
      message: "That didn't work. Try again.",
    }));
    setStarting(false);
    if (result.ok) setJob({ id: result.job, since: Date.now() });
    else setProblem(result.message);
  }

  return (
    <>
      {value && <Picture src={value} alt="Current cover" />}
      {found && (
        <div className="space-y-3 border-t border-line pt-4">
          <p className="text-[15px] font-medium">The new one</p>
          <Picture src={found} alt="New cover" />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="chip border-ink bg-ink text-page"
              onClick={() => {
                onChange(found);
                setFound("");
                toast.success("Changed. Save the note to keep it.");
              }}
            >
              Use this one
            </button>
            <button type="button" className="chip" onClick={() => setFound("")}>
              {value ? "Keep the old one" : "Don't use it"}
            </button>
          </div>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {tools.upload && (
          <>
            <input
              ref={file}
              type="file"
              accept={TYPES.join(",")}
              onChange={upload}
              aria-label="Cover picture"
              className="hidden"
            />
            <button
              type="button"
              className="chip"
              disabled={uploading}
              onClick={() => file.current?.click()}
            >
              {uploading ? "Uploading…" : "Upload image"}
            </button>
          </>
        )}
        {value && (
          <button type="button" className="chip" onClick={() => onChange("")}>
            Remove
          </button>
        )}
      </div>
      {tools.make && postId && !found && (
        <div className="space-y-3 border-t border-line pt-4">
          <label className="field">
            What should change? (optional)
            <textarea
              name="coverWish"
              rows={2}
              maxLength={500}
              value={wish}
              disabled={making}
              placeholder="Smaller glasses, no buildings"
              onChange={({ target }) => setWish(target.value)}
            />
          </label>
          <button
            type="button"
            className="chip"
            disabled={making}
            onClick={() => void make()}
          >
            {making ? "Making a cover…" : "Make a new cover"}
          </button>
          <p role="status" className="text-[14px] text-muted">
            {making
              ? "About a minute or two. Keep this page open."
              : "Costs one picture. You choose between the old and the new."}
          </p>
        </div>
      )}
      {problem && (
        <p role="alert" className="text-[15px] text-danger">
          {problem}
        </p>
      )}
      <label className="field">
        Image URL
        <input
          name="mainImage"
          type="url"
          placeholder="https://"
          value={value}
          onChange={({ target }) => onChange(target.value)}
        />
      </label>
      <p className="text-[14px] text-muted">
        Goes along when the note is shared to social media.
      </p>
    </>
  );
}

function Picture({ src, alt }: { src: string; alt: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className="aspect-video w-full rounded-lg border border-line object-cover"
    />
  );
}
