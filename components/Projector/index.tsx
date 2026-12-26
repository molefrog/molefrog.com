"use client";

import React, { useState, useRef } from "react";
import Image, { StaticImageData } from "next/image";
import clsx from "clsx";

import { BlossomCarousel } from "@blossom-carousel/react";
import "@blossom-carousel/core/style.css";

import { play } from "cuelume";

interface ProjectorProps {
  slides: StaticImageData[];
  title: string;
}

export const Projector: React.FC<ProjectorProps> = ({ slides, title }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const carousel = useRef<React.ComponentRef<typeof BlossomCarousel>>(null);
  const scrollingToSlide = useRef<number | null>(null);

  const scrollToNextSlide = () => {
    const el = carousel.current?.element;
    if (!el?.clientWidth || slides.length < 2) return;

    // Rapid clicks advance from the pending target until scrolling settles.
    const next = ((scrollingToSlide.current ?? currentSlide) + 1) % slides.length;
    scrollingToSlide.current = next;
    play("navigate", { emphasis: "subtle", direction: next === 0 ? "back" : "forward" });
    el.scrollTo({
      left: el.clientWidth * next,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  const shouldDisplayProgress = slides.length > 1;

  return (
    <div className="projector" style={{ "--slides-n": slides.length } as React.CSSProperties}>
      <BlossomCarousel
        ref={carousel}
        className="projector__slides"
        onScroll={({ currentTarget: el }) => {
          if (!el.clientWidth) return;
          const position = el.scrollLeft / el.clientWidth;
          // WebKit versions without scrollend still report the final snap.
          if (position === scrollingToSlide.current) scrollingToSlide.current = null;
          setCurrentSlide(Math.max(0, Math.min(Math.round(position), slides.length - 1)));
        }}
        onScrollEnd={() => {
          scrollingToSlide.current = null;
        }}
      >
        {slides.slice().map((slide, i) => (
          <div className="projector__slide-step" key={slide.src + String(i)}>
            <button
              type="button"
              className="projector__slide appearance-none border-none p-0 bg-transparent cursor-pointer"
              onClick={scrollToNextSlide}
            >
              <Image
                className="projector__slide-img"
                placeholder="blur"
                alt={`${title} Slide #${i + 1}`}
                fill
                src={slide}
              />
            </button>
          </div>
        ))}
      </BlossomCarousel>

      {shouldDisplayProgress && (
        <button
          type="button"
          className="projector__progress-control appearance-none border-none p-0 bg-transparent cursor-pointer"
          aria-label="Next slide"
          onClick={scrollToNextSlide}
        >
          <div
            className="projector__progress"
            style={{ "--total": slides.length, "--current": currentSlide } as React.CSSProperties}
          >
            <div className={clsx("projector__progress-step")} />
          </div>
        </button>
      )}
    </div>
  );
};

export default Projector;
