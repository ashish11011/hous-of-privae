import type { Metadata } from "next";
import { getAllCategories } from "@/lib/categoryHelper";
import { Categories } from "../Categories";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop by Category | Haus of Privae",
  description: "Explore all Haus of Privae categories and find pieces for every occasion.",
  alternates: { canonical: "https://www.hausofprivae.com/category" },
};

export default async function CategoryPage() {
  const allCategories = await getAllCategories();
  const categories = allCategories
    .filter((category) => category.isActive)
    .map(({ id, name, slug, image, tagline }) => ({ id, name, slug, image, tagline }));

  return (
    <main className="min-h-[60vh] bg-background">
      <Categories categories={categories} isPage />
    </main>
  );
}
