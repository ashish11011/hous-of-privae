// Older category links used several spellings. They all open the product-flag listing.
const legacyNames = new Set([
  "newarrival", "newarrivals", "newarival", "newarivals", "newaravials",
]);

export function isNewArrivalCategory(category: { slug?: string; name?: string }) {
  return [category.slug, category.name].some(value =>
    value && legacyNames.has(value.toLowerCase().replace(/[^a-z]/g, "")),
  );
}

export function categoryHref(category: { slug: string; name?: string }) {
  return isNewArrivalCategory(category) ? "/new-arrivals" : `/category/${category.slug}`;
}
