"use client";
import React, { useEffect } from "react";
import {
  Carousel,
  CarouselApi,
  CarouselContent,
  CarouselItem,
} from "./ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import { navBarHeight } from "@/const";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/src/hooks/use-mobile";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

const arrowButtonClassName =
  "absolute top-1/2 z-10 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 bg-black/20 text-white/90 backdrop-blur-sm transition-colors hover:bg-black/35 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:pointer-events-none disabled:opacity-40 md:size-10";

const bannerContent = [
  {
    href: "/product",
    mobLink:
      "https://codeframe-ashish-harshit.s3.ap-south-1.amazonaws.com/haus-of-privae/v1/website-images/1-mob.mp4",
    webLink:
      "https://codeframe-ashish-harshit.s3.ap-south-1.amazonaws.com/haus-of-privae/v1/website-images/1-web.mp4",
    type: "video",
  },
  {
    href: "/collection/aarambh",
    mobLink:
      "https://codeframe-ashish-harshit.s3.ap-south-1.amazonaws.com/haus-of-privae/v1/website-images/2-mob.png",
    webLink:
      "https://codeframe-ashish-harshit.s3.ap-south-1.amazonaws.com/haus-of-privae/v1/website-images/2-web.png",
    type: "img",
  },
  {
    href: "/about-us/",
    mobLink:
      "https://codeframe-ashish-harshit.s3.ap-south-1.amazonaws.com/haus-of-privae/v1/website-images/3-mob.mp4",
    webLink:
      "https://codeframe-ashish-harshit.s3.ap-south-1.amazonaws.com/haus-of-privae/v1/website-images/3-web.mp4",
    type: "video",
  },
];

export default function StackedCarousel() {
  const isMobile = useIsMobile();
  const [api, setApi] = React.useState<CarouselApi>();
  const [current, setCurrent] = React.useState(0);
  const [count, setCount] = React.useState(0);

  useEffect(() => {
    if (!api) {
      return;
    }
    setCount(api.scrollSnapList().length);
    setCurrent(api.selectedScrollSnap() + 1);
    api.on("select", () => {
      setCurrent(api.selectedScrollSnap() + 1);
    });
  }, [api]);

  if (isMobile === null) {
    return null;
  }

  return (
    <Carousel
      className="w-full max-h-screen overflow-hidden"
      setApi={setApi}
      opts={{ loop: true }}
      plugins={[
        Autoplay({
          delay: 3000,
          stopOnInteraction: false,
          stopOnMouseEnter: true,
        }),
      ]}
    >
      <CarouselContent className="h-fit">
        {bannerContent.map((item, idx) => {
          const src = isMobile ? item.mobLink : item.webLink;

          const media =
            item.type === "video" ? (
              <video
                src={src}
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-auto object-contain"
              />
            ) : (
              <Image
                src={src}
                alt={`Banner ${idx + 1}`}
                width={1831}
                height={1448}
                className="w-full h-auto object-contain"
                priority={idx === 0}
              />
            );

          return (
            <CarouselItem className="w-full" key={idx}>
              {item.href ? (
                <Link
                  href={item.href}
                  className="block"
                  aria-label={`Open banner ${idx + 1}`}
                >
                  {media}
                </Link>
              ) : (
                media
              )}
            </CarouselItem>
          );
        })}
      </CarouselContent>
      <button
        type="button"
        aria-label="Previous slide"
        onClick={() => api?.scrollPrev()}
        disabled={!api}
        className={cn(arrowButtonClassName, "left-4 md:left-6")}
      >
        <ChevronLeft size={18} aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label="Next slide"
        onClick={() => api?.scrollNext()}
        disabled={!api}
        className={cn(arrowButtonClassName, "right-4 md:right-6")}
      >
        <ChevronRight size={18} aria-hidden="true" />
      </button>
    </Carousel>
  );
}
