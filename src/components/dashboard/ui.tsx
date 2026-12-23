"use client";

import * as Dropdown from "@radix-ui/react-dropdown-menu";
import { Check, MoreHorizontal, RefreshCw, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { statusName } from "./status-name";
import { PAGE_SIZE, type List } from "./use-list";

interface ListFrameProps<T> {
  list: List<T>;
  /** What the rows are, in the plural: "notes" */
  noun: string;
  /** Filters and buttons on the right of the search box */
  tools?: ReactNode;
  children: (items: T[]) => ReactNode;
}

/** Search box, reload, the rows and the pager around every table. */
export function ListFrame<T>({
  list,
  noun,
  tools,
  children,
}: ListFrameProps<T>) {
  const { items, total, page, failed, query } = list;
  const pages = Math.ceil(total / PAGE_SIZE);

  return (
    <section aria-label={noun}>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input
          type="search"
          value={query}
          onChange={(event) => list.search(event.target.value)}
          placeholder={`Search ${noun}`}
          aria-label={`Search ${noun}`}
          className="input h-[34px] min-w-0 grow md:max-w-[300px]"
        />
        <ReloadButton list={list} />
        <div className="flex gap-2 md:ml-auto">{tools}</div>
      </div>

      {failed && (
        <p role="alert" className="panel mb-4 p-4 text-danger">
          Couldn&apos;t load the {noun}. Press reload to try again.
        </p>
      )}
      {items === null
        ? !failed && (
            <p className="label border-t border-line py-10 text-muted">
              Loading…
            </p>
          )
        : items.length === 0
          ? !failed && (
              <p className="border-t border-line py-10 text-muted">
                {query
                  ? `No ${noun} match “${query}”.`
                  : `No ${noun} here yet.`}
              </p>
            )
          : (
              <div
                aria-busy={list.outdated}
                className={`transition-opacity ${list.outdated ? "opacity-50 delay-150" : ""}`}
              >
                {children(items)}
              </div>
            )}

      {total > 0 && (
        <div className="label flex min-h-[60px] items-center justify-between gap-4 border-t border-line text-muted">
          <span role="status">
            {total}{" "}
            {total === 1 ? noun.replace(/ies$/, "y").replace(/s$/, "") : noun}
          </span>
          {pages > 1 && (
            <nav aria-label="Pages" className="flex items-center gap-3">
              <button
                type="button"
                className="chip font-sans normal-case text-ink"
                disabled={page <= 1}
                onClick={() => list.setPage(page - 1)}
              >
                Previous
              </button>
              <span>
                {page} of {pages}
              </span>
              <button
                type="button"
                className="chip font-sans normal-case text-ink"
                disabled={page >= pages}
                onClick={() => list.setPage(page + 1)}
              >
                Next
              </button>
            </nav>
          )}
        </div>
      )}
    </section>
  );
}

/** Turns while it loads, then shows a tick for a moment. */
function ReloadButton<T>({ list }: { list: List<T> }) {
  const { loading, failed, reload } = list;
  // Only a press shows it: the ideas list also reloads by itself
  const [pressed, setPressed] = useState(false);
  useEffect(() => {
    if (!pressed || loading) return;
    const timer = setTimeout(() => setPressed(false), 1500);
    return () => clearTimeout(timer);
  }, [pressed, loading]);

  const busy = pressed && loading;
  const done = pressed && !loading && !failed;
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setPressed(true);
          reload();
        }}
        aria-label="Reload"
        title="Reload"
        className="chip w-[34px] px-0"
      >
        {done ? (
          <Check size={16} className="text-accent" aria-hidden />
        ) : (
          <RefreshCw
            size={15}
            className={
              busy
                ? "animate-spin text-accent motion-reduce:animate-none"
                : undefined
            }
            aria-hidden
          />
        )}
      </button>
      <span role="status" className="sr-only">
        {busy ? "Reloading" : done ? "Up to date" : ""}
      </span>
    </>
  );
}

interface FilterProps {
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
}

export function StatusFilter({ value, onChange, options }: FilterProps) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      aria-label="Status"
      className="input h-[34px] text-[15px]"
    >
      <option value="">Any status</option>
      {options.map((option) => (
        <option key={option} value={option}>
          {statusName(option)}
        </option>
      ))}
    </select>
  );
}

/** Live states get the filled dot, everything else an empty one. */
export function Status({ value }: { value: string }) {
  const live = value === "PUBLISHED" || value === "APPROVED";
  return (
    <span className="label inline-flex items-center gap-2 whitespace-nowrap">
      <span
        className={live ? "dot" : "size-[7px] rounded-full border border-muted"}
      />
      {statusName(value)}
    </span>
  );
}

export interface Action {
  label: string;
  onSelect?: () => void;
  href?: string;
  danger?: boolean;
  disabled?: boolean;
}

/** The "…" menu at the end of a row. */
export function RowMenu({
  name,
  actions,
}: {
  name: string;
  actions: Action[];
}) {
  return (
    <Dropdown.Root modal={false}>
      <Dropdown.Trigger
        className="chip w-[34px] px-0"
        aria-label={`Actions for ${name}`}
      >
        <MoreHorizontal size={16} aria-hidden />
      </Dropdown.Trigger>
      <Dropdown.Portal>
        <Dropdown.Content className="menu" align="end" sideOffset={6}>
          {actions.map(({ label, href, onSelect, danger, disabled }) => (
            <Dropdown.Item
              key={label}
              disabled={disabled}
              onSelect={onSelect}
              asChild={!!href}
              className={`menu-item ${danger ? "text-danger" : ""}`}
            >
              {href ? <a href={href}>{label}</a> : label}
            </Dropdown.Item>
          ))}
        </Dropdown.Content>
      </Dropdown.Portal>
    </Dropdown.Root>
  );
}

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** Render it only while it should be open. The browser traps the focus. */
export function Modal({ title, onClose, children }: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      className="modal"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <h2
        id={titleId}
        className="mb-4 pr-10 text-[22px] leading-tight font-semibold tracking-[-0.02em]"
      >
        {title}
      </h2>
      {children}
      {/* Last, so the first field gets the focus when it opens. A click
          outside does nothing: it would lose what was typed. */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        title="Close"
        className="chip absolute top-4 right-4 w-[34px] px-0"
      >
        <X size={16} aria-hidden />
      </button>
    </dialog>
  );
}

interface ConfirmProps {
  title: string;
  text: string;
  busy: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmDelete({
  title,
  text,
  busy,
  onConfirm,
  onClose,
}: ConfirmProps) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="text-body">{text}</p>
      <div className="mt-6 flex justify-end gap-3">
        <button type="button" className="btn" onClick={onClose}>
          Cancel
        </button>
        <button
          type="button"
          className="btn border-danger text-danger"
          disabled={busy}
          onClick={onConfirm}
        >
          {busy ? "Deleting…" : "Delete"}
        </button>
      </div>
    </Modal>
  );
}
