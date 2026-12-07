import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { build } from "esbuild";

const require = createRequire(import.meta.url);
let products = [];
const fixtures = {
  "@/lib": "exports.getProdcutInfoBySlug = (...args) => globalThis.loadMetadataProduct(...args);",
  "./ProductInformation": "export default function ProductInformation() { return null; }",
  "@/components/Breadcrumbs": "export default function Breadcrumbs() { return null; }",
};
const result = await build({
  entryPoints: ["src/app/(user)/product/[slug]/page.tsx"],
  bundle: true, write: false, platform: "node", format: "cjs", packages: "external",
  plugins: [{ name: "metadata-fixtures", setup(builder) {
    builder.onResolve({ filter: /.*/ }, args => fixtures[args.path] ? { path: args.path, namespace: "fixture" } : undefined);
    builder.onLoad({ filter: /.*/, namespace: "fixture" }, args => ({ contents: fixtures[args.path], loader: "js" }));
  } }],
});
globalThis.loadMetadataProduct = async () => products;
const module = { exports: {} };
new Function("require", "module", "exports", result.outputFiles[0].text)(
  id => id === "react" ? { ...require(id), cache: fn => fn } : require(id), module, module.exports,
);
const { generateMetadata } = module.exports;
const props = variant => ({ params: Promise.resolve({ slug: "silk-saree" }), searchParams: Promise.resolve(variant ? { variant } : {}) });
const product = {
  slug: "silk-saree", name: "The Silk Saree", description: "<p>Handcrafted silk.</p>", isArchived: false,
  variants: [
    { id: "purple", bannerImage: "https://codeframe-ashish-harshit.s3.ap-south-1.amazonaws.com/haus-of-privae/silk+purple.jpg" },
    { id: "gold", bannerImage: "https://ik.imagekit.io/hop/haus-of-privae/silk-gold.jpg" },
  ],
};
products = [product];
const first = await generateMetadata(props());
assert.equal(first.openGraph.images[0].url, "https://ik.imagekit.io/hop/haus-of-privae/silk%20purple.jpg");
assert.deepEqual(first.twitter.images, first.openGraph.images);
assert.equal(first.twitter.card, "summary_large_image");
assert.equal(first.openGraph.images[0].alt, "The Silk Saree");
assert.equal(first.description, "Handcrafted silk.");
assert.equal(new URL(first.alternates.canonical).pathname, "/product/silk-saree/");
const selected = await generateMetadata(props("gold"));
assert.equal(selected.openGraph.images[0].url, "https://ik.imagekit.io/hop/haus-of-privae/silk-gold.jpg");
assert.deepEqual(selected.twitter.images, selected.openGraph.images);
assert.equal(new URL(selected.openGraph.url).searchParams.get("variant"), "gold");
console.log("PASS default and selected variant previews, S3 space conversion, title, description and canonical URL");

for (const [source, expected] of [
  ["/refined/saree.jpg", "/refined/saree.jpg"],
  ["/haus-of-privae/saree.jpg", "https://ik.imagekit.io/hop/haus-of-privae/saree.jpg"],
  ["https://images.example.com/saree.jpg", "https://images.example.com/saree.jpg"],
]) {
  products = [{ ...product, variants: [{ id: "purple", bannerImage: source }] }];
  const metadata = await generateMetadata(props());
  if (expected.startsWith("/")) assert.equal(new URL(metadata.openGraph.images[0].url).pathname, expected);
  else assert.equal(metadata.openGraph.images[0].url, expected);
  assert.match(metadata.openGraph.images[0].url, /^https?:\/\//);
}
console.log("PASS absolute preview URLs for local assets, catalog paths and external images");

for (const [rows, variant] of [[[], undefined], [[{ ...product, isArchived: true }], undefined], [[product], "missing"], [[{ ...product, variants: [] }], undefined]]) {
  products = rows;
  const metadata = await generateMetadata(props(variant));
  assert.equal(metadata.robots.index, false);
  assert.deepEqual(metadata.openGraph.images, []);
  assert.deepEqual(metadata.twitter.images, []);
}
delete globalThis.loadMetadataProduct;
console.log("PASS unavailable, archived and invalid variant pages do not inherit logo preview images");
