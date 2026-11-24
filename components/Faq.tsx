"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./ui/accordion";

const faqs = [
  {
    question: "What is Haus of Privae?",
    answer: "Haus of Privae is a luxury clothing label where timeless craftsmanship meets contemporary elegance. We specialise in modern occasionwear for women — suits, sarees, lehengas, co-ords and more — designed and hand-crafted in Jaipur.",
  },
  {
    question: "How do I find my correct size?",
    answer: "Each product page features a detailed size guide with body measurements in inches and centimetres. For ready-to-wear, we recommend ordering your usual size based on the chart. For a perfectly tailored fit, choose Privae Fit at checkout and we'll craft the piece to your measurements.",
  },
  {
    question: "Can I commission a fully bespoke piece?",
    answer: "Yes. The Privae Bespoke service lets you commission a one-of-one creation — your fabric, your colour palette, your silhouette. Submit a request through our bespoke form and a senior stylist will respond within 24 hours to begin the design conversation. Bespoke pieces are typically crafted over 6–12 weeks.",
  },
  {
    question: "What is Privae Fit?",
    answer: "Privae Fit is our made-to-measure service for ready-to-wear styles. Choose any piece, share your measurements at checkout, and our atelier will tailor it specifically for you. Privae Fit pieces typically take 3–4 weeks to craft.",
  },
  {
    question: "Are your pieces sustainably made?",
    answer: "Yes. We work in small batches with home-grown silks and fine cottons, hand cut and embroidered by karigars whose families have practised these crafts for generations. Every piece is built to last beyond a season.",
  },
  {
    question: "How long will my order take to arrive?",
    answer: "Stitched pieces are dispatched within 10–12 business days for domestic orders and 12–15 business days for international orders, post payment confirmation. The estimated delivery date is shared via email once your order ships. Privae Fit pieces are crafted over 3–4 weeks and bespoke commissions over 6–12 weeks; exact timelines are confirmed at consultation.",
  },
  {
    question: "Do you ship internationally?",
    answer: "Yes — we deliver worldwide. Shipping is calculated at checkout based on your destination. Customs duties and import fees, where applicable, are borne by the recipient.",
  },
  {
    question: "What payment methods do you accept?",
    answer: "We accept all major credit and debit cards, UPI, net banking and popular wallets for Indian orders. International orders are processed via secure card payments. All transactions are encrypted and PCI-compliant.",
  },
  {
    question: "Can I return or exchange my order?",
    answer: "For Indian orders: returns and size exchanges are accepted within 5 days of delivery for unworn ready-to-ship pieces, with tags attached and in their original packaging. International orders, and all custom, bespoke and Privae Fit pieces, are non-returnable and non-exchangeable as they are crafted exclusively for you — for sizing queries, a consultation can be arranged before ordering.",
  },
  {
    question: "How should I care for my Privae piece?",
    answer: "Each garment arrives with care instructions on its label. As a rule, we recommend dry cleaning only with a trusted couture cleaner. Store in a breathable cotton bag, away from direct sunlight, and refresh occasionally with a steamer rather than a hot iron — especially on embroidered surfaces.",
  },
  {
    question: "Do you offer gift cards?",
    answer: "Yes — the Privae Experience gift card lets your loved ones explore the maison and choose what speaks to them. Cards are available in custom values and never expire. Browse our Gifting page to send one.",
  },
  {
    question: "What is Privae Circle?",
    answer: "Privae Circle is our membership programme that rewards your relationship with the maison through exclusive access, personal styling, early collection previews and tailored privileges. Tiers evolve naturally as you shop — there are no points to track or codes to redeem.",
  },
  {
    question: "Can I visit your atelier in person?",
    answer: "Absolutely — we welcome you. Book a private appointment at our Jaipur atelier for an unhurried styling experience, fabric consultation or bespoke design conversation. Visit the Book Appointment page to choose a time.",
  },
];

export default function FaqSection() {
  return (
    <section aria-labelledby="contact-faq-heading" className="bg-[#e8e1d7] px-5 py-16 md:py-24">
      <div className="mx-auto max-w-2xl">
        <div className="mb-9 text-center">
          <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-[#855b1d]">We’re here to help</p>
          <h2 id="contact-faq-heading" className="heading-rule font-heading text-3xl md:text-5xl">Frequently Asked Questions</h2>
        </div>

        <Accordion type="single" collapsible className="space-y-2">
          {faqs.map(({ question, answer }) => (
            <AccordionItem key={question} value={question} className="border-0 bg-[#f7f4ef]">
              <AccordionTrigger className="rounded-none px-5 py-4 font-heading text-lg font-normal leading-tight sm:px-6">
                {question}
              </AccordionTrigger>
              <AccordionContent className="px-5 leading-relaxed text-muted-foreground sm:px-6">
                {answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
