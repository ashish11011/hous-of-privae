import Link from "next/link";
import type { BreadcrumbItem } from "@/lib/storefrontBreadcrumbs";

export default function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  const trail = [{ label: "Home", href: "/" }, ...items];

  return (
    <nav
      aria-label="Breadcrumb"
      className="container mx-auto mt-4 px-4 py-4 font-body text-xs leading-6 text-muted-foreground md:mt-6 md:px-6 md:py-5"
    >
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 sm:gap-x-3">
        {trail.map((item, index) => {
          const isCurrent = index === trail.length - 1;

          return (
            <li key={index} className="flex min-w-0 max-w-full items-start gap-2 sm:gap-3">
              {index > 0 && <span aria-hidden="true" className="shrink-0 text-muted-foreground/50">/</span>}
              {!isCurrent && item.href ? (
                <Link
                  href={item.href}
                  className="break-words transition-colors hover:text-primary focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isCurrent ? "page" : undefined}
                  className="min-w-0 break-words text-foreground"
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
