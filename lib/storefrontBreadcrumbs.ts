export type BreadcrumbItem = { label: string; href?: string };

const pageLabels: Record<string, string> = {
  "/about-us": "About Us",
  "/appointment": "Book an Appointment",
  "/atelier/glossary": "Atelier Glossary",
  "/auth/forgot-password": "Forgot Password",
  "/auth/login": "Sign In",
  "/auth/signup": "Create Account",
  "/auth/sso-callback": "Completing Sign In",
  "/bespoke": "Privae Bespoke",
  "/bestsellers": "Bestsellers",
  "/blog": "Blog",
  "/category": "Category",
  "/checkout": "Checkout",
  "/collection": "Collections",
  "/collections": "Collections",
  "/contact-us": "Contact Us",
  "/faqs": "FAQs",
  "/gifting": "Gifting",
  "/lookbook": "Lookbook",
  "/loyalty-points": "Privae Circle",
  "/magazine": "Magazine",
  "/my-wishlist": "Wishlist",
  "/new-arivals": "New Arrivals",
  "/new-arrivals": "New Arrivals",
  "/order-and-shipping": "Shipping & Delivery",
  "/orders": "My Orders",
  "/privacy": "Privacy Policy",
  "/privacy-policy": "Privacy Policy",
  "/privae-fit": "Privae Fit",
  "/product": "Product",
  "/profile": "My Account",
  "/returns": "Returns & Exchange",
  "/returns-and-refunds": "Returns & Exchange",
  "/search": "Search",
  "/shipping": "Shipping & Delivery",
  "/terms": "Terms & Conditions",
  "/terms-and-conditions": "Terms & Conditions",
  "/track": "Track Order",
};

export function breadcrumbsForPath(pathname: string): BreadcrumbItem[] | null {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 0) return null;

  // Detail pages render their breadcrumb using the name loaded for that page.
  if (segments.length === 2 && ["category", "product", "collection", "blog"].includes(segments[0])) {
    return null;
  }

  const path = `/${segments.join("/")}`;
  const label = pageLabels[path] ?? segments[segments.length - 1]
    .replace(/-/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

  return [{ label }];
}
