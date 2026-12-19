import { coordinates, person, station } from "@/site.config";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="wrap label flex flex-col gap-1.5 py-[18px] text-muted md:flex-row md:justify-between md:py-[22px]">
        <span>
          © {new Date().getFullYear()} {person.name}
        </span>
        <span>
          {station} · {coordinates} · signal ok
        </span>
      </div>
    </footer>
  );
}
