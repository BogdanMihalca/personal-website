"use client";

import { useCallback, useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  createCategory,
  deleteCategory,
  getAllCategories,
  updateCategory,
} from "@/lib/db-actions/category-actions";
import {
  createTag,
  deleteTag,
  getAllTags,
  updateTag,
} from "@/lib/db-actions/tag-actions";
import type { BaseFormState } from "@/lib/types/form-types";
import { slugify } from "@/lib/utils";
import { ConfirmDelete, ListFrame, Modal, RowMenu } from "./ui";
import { useList, type PageRequest } from "./use-list";

interface Item {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  _count: { posts: number };
}

const empty = { success: false, message: "" };

const kinds = {
  category: {
    plural: "categories",
    load: async (request: PageRequest) => {
      const result = await getAllCategories(request);
      return {
        items: result.categories as Item[],
        total: result.totalCategories,
      };
    },
    create: (data: FormData): Promise<BaseFormState> => createCategory(data),
    update: (id: number, data: FormData): Promise<BaseFormState> =>
      updateCategory(id, data),
    remove: deleteCategory,
  },
  tag: {
    plural: "tags",
    load: async (request: PageRequest) => {
      const result = await getAllTags(request);
      return { items: result.tags as Item[], total: result.totalTags };
    },
    create: (data: FormData): Promise<BaseFormState> => createTag(empty, data),
    update: (id: number, data: FormData): Promise<BaseFormState> =>
      updateTag(id, empty, data),
    remove: deleteTag,
  },
};

/** Categories and tags work the same way; categories have two more fields. */
export function TaxonomyTable({ kind }: { kind: keyof typeof kinds }) {
  const { plural, load, remove } = kinds[kind];
  const list = useList<Item>(useCallback((request) => load(request), [load]));
  const [editing, setEditing] = useState<Item | "new" | null>(null);
  const [deleting, setDeleting] = useState<Item | null>(null);
  const [busy, setBusy] = useState(false);

  async function confirmDelete(item: Item) {
    setBusy(true);
    const result = await remove(item.id).catch(() => null);
    setBusy(false);
    setDeleting(null);
    if (result?.success) {
      toast.success(`Deleted “${item.name}”`);
      list.reload();
    } else {
      toast.error(result?.message ?? "That didn't work. Try again.");
    }
  }

  return (
    <>
      <ListFrame
        list={list}
        noun={plural}
        tools={
          <button
            type="button"
            className="chip border-ink bg-ink text-page"
            onClick={() => setEditing("new")}
          >
            New {kind}
          </button>
        }
      >
        {(items) => (
          <table className="data">
            <thead className="label">
              <tr>
                <th>Name</th>
                <th>Slug</th>
                <th>Notes</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <button
                      type="button"
                      className="min-h-6 cursor-pointer text-left font-medium underline-offset-4 hover:underline"
                      onClick={() => setEditing(item)}
                    >
                      {item.name}
                    </button>
                    {item.description && (
                      <p className="max-w-[60ch] text-muted">
                        {item.description}
                      </p>
                    )}
                  </td>
                  <td className="num text-[13px] text-body">{item.slug}</td>
                  <td className="num text-[13px] text-body">
                    {item._count.posts}
                    <span className="lg:hidden"> notes</span>
                  </td>
                  <td>
                    <RowMenu
                      name={item.name}
                      actions={[
                        { label: "Edit", onSelect: () => setEditing(item) },
                        {
                          label: item._count.posts
                            ? "Delete (still in use)"
                            : "Delete",
                          danger: true,
                          disabled: item._count.posts > 0,
                          onSelect: () => setDeleting(item),
                        },
                      ]}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </ListFrame>

      {editing && (
        <TaxonomyForm
          kind={kind}
          item={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            list.reload();
          }}
        />
      )}
      {deleting && (
        <ConfirmDelete
          title={`Delete “${deleting.name}”?`}
          text={`No note uses this ${kind}, so nothing else changes.`}
          busy={busy}
          onClose={() => setDeleting(null)}
          onConfirm={() => confirmDelete(deleting)}
        />
      )}
    </>
  );
}

interface TaxonomyFormProps {
  kind: keyof typeof kinds;
  item: Item | null;
  onClose: () => void;
  onSaved: () => void;
}

function TaxonomyForm({ kind, item, onClose, onSaved }: TaxonomyFormProps) {
  const [name, setName] = useState(item?.name ?? "");
  // A new item's slug follows its name until someone types a slug
  const [slug, setSlug] = useState<string | null>(item?.slug ?? null);
  const [state, setState] = useState<BaseFormState>(empty);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    const { create, update } = kinds[kind];
    const result = await (item ? update(item.id, data) : create(data)).catch(
      () => ({ success: false, message: "That didn't work. Try again." })
    );
    setBusy(false);
    if (result.success) {
      toast.success(item ? "Saved" : `Created “${name}”`);
      onSaved();
    } else {
      setState(result);
    }
  }

  const error = (field: string) =>
    state.errors?.[field] && (
      <span className="mt-1 block text-[14px] font-normal text-danger">
        {state.errors[field].join(" ")}
      </span>
    );

  return (
    <Modal title={item ? `Edit ${kind}` : `New ${kind}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <label className="field">
          Name
          <input
            name="name"
            required
            minLength={2}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          {error("name")}
        </label>
        <label className="field">
          Slug
          <input
            name="slug"
            required
            minLength={2}
            value={slug ?? slugify(name)}
            onChange={(event) => setSlug(event.target.value)}
          />
          {error("slug")}
        </label>
        {kind === "category" && (
          <>
            <label className="field">
              Description (optional)
              <input
                name="description"
                maxLength={200}
                defaultValue={item?.description ?? ""}
              />
              {error("description")}
            </label>
            <label className="field">
              Image URL (optional)
              <input
                name="image"
                type="url"
                defaultValue={item?.image ?? ""}
                placeholder="https://"
              />
              {error("image")}
            </label>
          </>
        )}
        {state.message && (
          <p role="alert" className="text-danger">
            {state.message}
          </p>
        )}
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? "Saving…" : "Save"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
