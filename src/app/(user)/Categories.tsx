"use client";

import ImageWithSkeleton from "@/components/ImageWithSkeleton";
import Link from "next/link";
import { categoryHref } from "@/lib/newArrivals";

interface Category {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  tagline: string | null;
}

interface CategoriesProps {
  categories: Category[];
  isPage?: boolean;
}

export function Categories({ categories, isPage = false }: CategoriesProps) {
  const Heading = isPage ? "h1" : "h2";
  const CategoryHeading = isPage ? "h2" : "h3";

  return (
    <section
      id="shop-by-category"
      className={isPage ? "px-4 pt-6 pb-16 md:pt-10 md:pb-24" : "scroll-mt-48 py-16 md:py-24 px-4"}
    >
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <p className="eyebrow mb-3">Curated for every occasion</p>
          <Heading className="font-heading text-3xl md:text-5xl text-foreground heading-rule">
            Shop by Category
          </Heading>
          {/* <div className="section-rule my-2" /> */}
        </div>
        {isPage && categories.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            Our categories are being prepared. Please check back soon.
          </p>
        ) : (
          <div className=" grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-5">
            {categories.map((cat) => {
              const image = cat.image?.trim();

              return (
                <Link
                  key={cat.slug}
                  href={categoryHref(cat)}
                  className="group relative overflow-hidden aspect-[3/4] bg-secondary"
                >
                  {image && (
                    <>
                      <ImageWithSkeleton
                        wrapperClassName="absolute inset-0 w-full h-full"
                        src={image}
                        alt={cat.name}
                        width={640}
                        height={800}
                        className="transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-foreground/20 to-transparent group-hover:from-foreground/80 transition-colors duration-300" />
                    </>
                  )}

                  <div className={image ? "absolute bottom-0 left-0 right-0 p-4 md:p-5" : "flex h-full flex-col items-center justify-center p-4 text-center md:p-5"}>
                    <CategoryHeading className={`font-heading text-lg md:text-xl ${image ? "text-primary-foreground truncate" : "w-full break-words text-foreground"}`}>
                      {cat.name}
                    </CategoryHeading>
                    {cat.tagline && (
                      <p className={`text-[10px] tracking-[0.18em] uppercase font-body mt-1 ${image ? "text-primary-foreground/80 truncate" : "w-full break-words text-muted-foreground"}`}>
                        {cat.tagline}
                      </p>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
