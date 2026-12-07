"use client";

import { Children, useCallback, useEffect, useId, useRef, useState } from "react";
import { CaretLeft as ChevronLeft, CaretRight as ChevronRight } from "@phosphor-icons/react";

type CarouselProps = {
  children: React.ReactNode;
  label: string;
  showControlsAfter: number;
  slideClassName: string;
};

export function Carousel({
  children,
  label,
  showControlsAfter,
  slideClassName,
}: CarouselProps) {
  const slides = Children.toArray(children);
  const trackId = useId();
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScrollBack, setCanScrollBack] = useState(false);
  const [canScrollForward, setCanScrollForward] = useState(false);
  const hasControls = slides.length > 1;
  const desktopControlsHidden =
    slides.length <= showControlsAfter ? "lg:hidden" : "";

  const updateControls = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    setCanScrollBack(track.scrollLeft > 1);
    setCanScrollForward(track.scrollLeft + track.clientWidth < track.scrollWidth - 1);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    updateControls();
    track.addEventListener("scroll", updateControls, { passive: true });

    const resizeObserver = new ResizeObserver(updateControls);
    resizeObserver.observe(track);

    return () => {
      track.removeEventListener("scroll", updateControls);
      resizeObserver.disconnect();
    };
  }, [updateControls]);

  const scroll = (direction: -1 | 1) => {
    const track = trackRef.current;
    const firstSlide = track?.firstElementChild;
    if (!(firstSlide instanceof HTMLElement) || !track) return;

    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
    track.scrollBy({
      left: direction * (firstSlide.getBoundingClientRect().width + gap),
      behavior: "smooth",
    });
  };

  return (
    <div className="flex flex-col gap-gutter-md">
      {hasControls && (
        <div
          role="group"
          aria-label={`${label} carousel controls`}
          className={`flex justify-end gap-gutter-sm ${desktopControlsHidden}`}
        >
          <button
            type="button"
            aria-label={`Previous ${label.toLowerCase()}`}
            aria-controls={trackId}
            disabled={!canScrollBack}
            onClick={() => scroll(-1)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-royal-purple/20 bg-light-surface text-royal-purple shadow-sm transition-colors hover:bg-lavender-tint disabled:pointer-events-none disabled:opacity-40"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={`Next ${label.toLowerCase()}`}
            aria-controls={trackId}
            disabled={!canScrollForward}
            onClick={() => scroll(1)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-royal-purple/20 bg-light-surface text-royal-purple shadow-sm transition-colors hover:bg-lavender-tint disabled:pointer-events-none disabled:opacity-40"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      )}

      <div
        id={trackId}
        ref={trackRef}
        role="region"
        aria-label={label}
        aria-roledescription="carousel"
        tabIndex={0}
        className="flex snap-x snap-mandatory gap-gutter-lg overflow-x-auto overscroll-x-contain scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, index) => (
          <div
            key={index}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${slides.length}`}
            className={`min-w-0 shrink-0 snap-start ${slideClassName}`}
          >
            {slide}
          </div>
        ))}
      </div>
    </div>
  );
}
