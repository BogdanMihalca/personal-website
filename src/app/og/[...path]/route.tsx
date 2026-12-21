import { formatDate } from "@/lib/format-date";
import { pages, type PagePath } from "@/content/pages";
import { findWork } from "@/content/work";
import { getCategory, getNote } from "@/lib/data/notes";
import { shareCard } from "@/lib/share-card";
import { home, person } from "@/site.config";

// Drawn once per page, then cached. Editing a post refreshes its image.
export const revalidate = 86400;
export const generateStaticParams = () => [];

/** /og/<page path>: the share image of that page. Only real pages have one. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  const card = await findCard(path);
  return card ? shareCard(card) : new Response("Not found", { status: 404 });
}

async function findCard(path: string[]) {
  const page = `/${path.join("/")}`;
  if (page === "/home") {
    return { label: `${person.role} · ${home.city}`, title: person.name };
  }
  if (Object.hasOwn(pages, page)) {
    const { label, title } = pages[page as PagePath];
    return { label, title };
  }

  const [section, slug, child] = path;
  if (section === "work" && path.length === 2) {
    const item = findWork(slug);
    return (
      item && {
        label:
          item.role ?? (item.kind === "product" ? "Product" : "Case study"),
        title: item.name,
      }
    );
  }
  if (section === "blog" && path.length === 2) {
    const note = await getNote(slug);
    return (
      note && {
        label: note.category?.name ?? "Note",
        title: note.title,
        value: formatDate(note.publishedAt ?? note.createdAt),
        image: note.mainImage,
      }
    );
  }
  if (section === "blog" && slug === "category" && path.length === 3) {
    const category = await getCategory(child);
    return category && { label: "Notes", title: category.name };
  }
  return null;
}
