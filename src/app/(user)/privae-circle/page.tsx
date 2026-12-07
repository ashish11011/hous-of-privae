import type { Metadata } from "next";
import Link from "next/link";
import { Crown, Diamond, Feather, Gift, Scissors, Sparkles, Star } from "lucide-react";

export const metadata: Metadata = {
  title: "Privae Circle",
  description:
    "Exclusive access, personal attention and rewards that grow with your relationship with Haus of Privae. Discover the four tiers of Privae Circle.",
  alternates: { canonical: "https://www.hausofprivae.com/privae-circle" },
  openGraph: {
    title: "Privae Circle | Haus of Privae",
    description:
      "A modern luxury loyalty experience. Explore exclusive privileges, personal atelier service and Privae Points.",
    url: "https://www.hausofprivae.com/privae-circle",
  },
};

const tiers = [
  {
    name: "Muse Member",
    range: "₹0 – ₹49,999",
    invitation: "Your invitation to the Circle",
    earning: "Earn 1 point per ₹1",
    icon: Feather,
    privileges: [
      "Privae Circle access",
      "Complimentary standard shipping",
      "Collection news",
      "Member updates",
    ],
  },
  {
    name: "Eclat Member",
    range: "₹50,000 – ₹1,00,000",
    invitation: "A deeper expression of belonging",
    earning: "Earn 1.25 points per ₹1",
    icon: Star,
    privileges: [
      "All Muse privileges",
      "Private previews before public release",
      "Priority atelier appointments",
      "One annual fit refinement session",
      "Personalised birthday accessory",
    ],
  },
  {
    name: "Lumiere Member",
    range: "₹1,00,001 – ₹2,00,000",
    invitation: "Where craftsmanship meets care",
    earning: "Earn 1.5 points per ₹1",
    icon: Sparkles,
    privileges: [
      "All Eclat privileges",
      "Seasonal one-to-one wardrobe consultation",
      "Private collection appointments",
      "Fit refinement on Privae garments",
      "2.5% bonus Circle Points at every additional ₹50,000 milestone",
    ],
  },
  {
    name: "Royale Member",
    range: "₹2,00,001 and above",
    invitation: "An atelier of one",
    earning: "Earn 2 points per ₹1",
    icon: Crown,
    privileges: [
      "All Lumiere service privileges",
      "A named atelier concierge",
      "Private trunk shows and couture previews",
      "Annual personal wardrobe review",
      "Priority reservations and express delivery",
      "5% bonus Circle Points at every additional ₹50,000 milestone, replacing the Lumiere bonus",
    ],
  },
];

const experiences = [
  {
    title: "Personalized Fit Concierge",
    description: "Wardrobe curation and fit assistance from our atelier team.",
    icon: Scissors,
  },
  {
    title: "Exclusive Previews",
    description:
      "Invitations to trunk shows and seasonal previews before public release.",
    icon: Gift,
  },
  {
    title: "Circle Points",
    description:
      "One reward balance, with enhanced earning and milestone bonuses.",
    icon: Diamond,
  },
];

const buttonClass =
  "inline-flex min-h-11 items-center justify-center border px-8 py-3 font-body text-[10px] font-medium uppercase tracking-[0.2em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current";

export default function PrivaeCirclePage() {
  return (
    <main className="bg-background text-foreground">
      <section aria-labelledby="circle-title" className="bg-primary px-6 py-20 text-center text-primary-foreground md:py-24">
        <p className="eyebrow mb-3">A Modern Luxury Loyalty Experience</p>
        <h1 id="circle-title" className="font-heading text-5xl font-normal leading-tight md:text-6xl">
          Privae Circle
        </h1>
        <div className="section-rule my-6" />
        <p className="mx-auto max-w-2xl font-body text-xs leading-7 text-primary-foreground/80 md:text-sm">
          Exclusive access, personal attention and rewards that grow with your
          relationship with Haus of Privae.
        </p>
        <Link href="/auth/signup" className={`${buttonClass} mt-8 border-primary-foreground hover:bg-primary-foreground hover:text-primary`}>
          Join the Circle
        </Link>
      </section>

      <section aria-labelledby="tier-title" className="px-6 py-16 md:py-20">
        <div className="mx-auto max-w-[1060px]">
          <div className="text-center">
            <h2 id="tier-title" className="font-heading text-4xl font-normal md:text-5xl">Tier Overview</h2>
            <p className="mt-3 font-body text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              Four tiers of curated luxury
            </p>
            <p className="mt-10 font-body text-xs leading-6 text-muted-foreground">
              Your tier reflects your eligible purchases over the latest 24 months.
            </p>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {tiers.map(({ name, range, invitation, earning, icon: Icon, privileges }) => (
              <article key={name} className="border border-border px-7 py-8 lg:min-h-[448px]">
                <Icon size={22} strokeWidth={1.25} className="mb-4 text-primary" aria-hidden="true" />
                <h3 className="font-heading text-2xl font-normal leading-tight">{name}</h3>
                <p className="mt-2 font-body text-[10px] tracking-[0.04em] text-muted-foreground">{range}</p>
                <p className="mt-3 font-heading text-sm italic leading-5 text-primary/80">{invitation}</p>
                <p className="mt-4 font-body text-[11px] leading-5 text-foreground/80">{earning}</p>
                <ul className="mt-4 space-y-3">
                  {privileges.map((privilege) => (
                    <li key={privilege} className="flex items-start gap-2 font-body text-[11px] leading-[1.7] text-muted-foreground">
                      <span aria-hidden="true" className="shrink-0 text-[10px] text-[hsl(var(--gold))]">✦</span>
                      <span>{privilege}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="points-title" className="bg-primary px-6 py-16 text-primary-foreground md:py-20">
        <div className="mx-auto max-w-2xl">
          <div className="text-center">
            <p className="eyebrow mb-3">Privae Points</p>
            <h2 id="points-title" className="font-heading text-4xl font-normal md:text-5xl">Earn with every purchase</h2>
            <p className="mt-4 font-body text-xs leading-6 text-primary-foreground/80">
              ₹1 spent = 1 point, rising to 1.25×, 1.5× and 2× as your tier evolves.
              Points unlock five days after delivery and stay valid for 24 months.
            </p>
          </div>
          <div className="mt-8 grid gap-6 border-t border-primary-foreground/40 pt-6 sm:grid-cols-2 sm:gap-10">
            <div>
              <h3 className="font-heading text-xl">Lumiere · 2.5% bonus</h3>
              <p className="mt-2 font-body text-[11px] leading-6 text-primary-foreground/80">
                Every ₹50,000 you spend as a Lumiere member earns 12,500 bonus points (₹1,250 value).
              </p>
            </div>
            <div>
              <h3 className="font-heading text-xl">Royale · 5% bonus</h3>
              <p className="mt-2 font-body text-[11px] leading-6 text-primary-foreground/80">
                Every ₹50,000 you spend as a Royale member earns 25,000 bonus points (₹2,500 value).
              </p>
            </div>
          </div>
          <p className="mt-6 text-center font-body text-[11px] leading-6 text-primary-foreground/80">
            Redeem from 1,000 points — every 100 points is worth ₹10, up to 20% of your order.
            Points can be combined with gift cards.
          </p>
        </div>
      </section>

      <section aria-labelledby="experience-title" className="bg-secondary px-6 py-16 md:py-20">
        <div className="mx-auto max-w-[1060px] text-center">
          <h2 id="experience-title" className="font-heading text-4xl font-normal md:text-5xl">Member Experience Highlights</h2>
          <p className="mt-3 font-body text-[10px] uppercase leading-5 tracking-[0.2em] text-muted-foreground">
            Privileges that grow with your journey
          </p>
          <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {experiences.map(({ title, description, icon: Icon }) => (
              <div key={title}>
                <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Icon size={21} strokeWidth={1.25} aria-hidden="true" />
                </div>
                <h3 className="font-heading text-xl font-medium">{title}</h3>
                <p className="mx-auto mt-2 max-w-xs font-body text-[11px] leading-6 text-muted-foreground">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="journey-title" className="px-6 py-16 text-center md:py-20">
        <h2 id="journey-title" className="font-heading text-3xl font-normal">Begin Your Journey</h2>
        <p className="mt-4 font-body text-xs leading-6 text-muted-foreground">
          Create an account or <Link href="/auth/login" className="underline underline-offset-4 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">sign in</Link> to be enrolled in Privae Circle.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-4">
          <Link href="/auth/signup" className={`${buttonClass} border-primary bg-primary text-primary-foreground hover:bg-primary/90`}>Create Account</Link>
          <Link href="/collection" className={`${buttonClass} border-primary text-primary hover:bg-primary hover:text-primary-foreground`}>Start Shopping</Link>
        </div>
      </section>
    </main>
  );
}
