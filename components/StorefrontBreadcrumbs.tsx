"use client";

import { usePathname } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import { breadcrumbsForPath } from "@/lib/storefrontBreadcrumbs";

export default function StorefrontBreadcrumbs() {
  const pathname = usePathname();
  const items = breadcrumbsForPath(pathname);

  return items ? <Breadcrumbs items={items} /> : null;
}
