import { Metadata } from "next";
import Link from "next/link";
import { getVisibleBlogs } from "@/lib/blogHelper";
import { getImagePreviewUrl } from "@/lib/blogImage";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Blog | Haus of Privae",
  description: "Read editorial stories from Haus of Privae.",
  alternates: { canonical: "https://www.hausofprivae.com/blog" },
};

function formatBlogDate(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default async function BlogPage() {
  const blogs = await getVisibleBlogs();

  return (
    <main className="min-h-screen bg-background">
      <section className="px-4 pb-12 pt-8 md:px-8 md:pb-16 md:pt-12">
        <div className="mx-auto max-w-5xl text-center">
          <p className="eyebrow mb-4">Journal</p>
          <h1 className="font-heading text-4xl md:text-6xl">
            Stories From The Haus
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">
            Notes on craft, occasionwear, styling, and the quiet details behind
            Haus of Privae.
          </p>
        </div>
      </section>

      <section className="px-4 pb-20 md:px-8">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {blogs.length === 0 ? (
            <div className="col-span-full border border-border bg-card p-10 text-center">
              <p className="text-sm text-muted-foreground">
                No blog articles are published yet.
              </p>
            </div>
          ) : (
            blogs.map((blog) => (
              <article key={blog.id} className=" mb-6">
                <Link href={`/blog/${blog.slug}`} className="block">
                  {blog.image ? (
                    <Image
                      height={600}
                      width={600}
                      src={getImagePreviewUrl(blog.image)}
                      alt={blog.title ?? ""}
                      className="h-auto w-full object-cover"
                    />
                  ) : (
                    <div className="aspect-[4/3] w-full bg-secondary" />
                  )}
                  <div className=" pt-4">
                    <p className="mb-2 text-[10px] uppercase tracking-[0.28em] text-gold">
                      {blog.blogCategory || "Blog"}
                    </p>
                    <h2 className=" mb-2 font-heading line-clamp-2 text-2xl">
                      {blog.title}
                    </h2>
                    {blog.metaDescription && (
                      <p className="mb-4 line-clamp-2 text-sm leading-6 text-muted-foreground">
                        {blog.metaDescription}
                      </p>
                    )}
                    <p className="text-xs text-gray-600">
                      {formatBlogDate(blog.date)}
                    </p>
                  </div>
                </Link>
              </article>
            ))
          )}

          <article className="mb-6">
            <Link
              target="_blank"
              href={`https://codeframe-ashish-harshit.s3.ap-south-1.amazonaws.com/haus-of-privae/v1/website-images/Magazine_1.pdf`}
              className="block"
            >
              <Image
                height={600}
                width={600}
                src={
                  "https://codeframe-ashish-harshit.s3.ap-south-1.amazonaws.com/haus-of-privae/v1/website-images/Privae+edit+(magazine)+(1).png"
                }
                alt="Magazine"
                className="h-auto w-full object-cover"
              />

              <div className="pt-4">
                <p className="mb-2 text-[10px] uppercase tracking-[0.28em] text-gold">
                  Magazine
                </p>
                <h2 className="mb-2 font-heading line-clamp-2 text-2xl">
                  Magazine
                </h2>
                <p className="mb-4 line-clamp-2 text-sm leading-6 text-muted-foreground">
                  Read our first ever editorial and brand lookbook
                </p>
                <p className="text-xs text-gray-600">
                  {formatBlogDate("2026-09-13")}
                </p>
              </div>
            </Link>
          </article>
        </div>
      </section>
    </main>
  );
}
