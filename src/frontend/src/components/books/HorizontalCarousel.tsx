import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

const SKELETON_KEYS = [
  "sk-a",
  "sk-b",
  "sk-c",
  "sk-d",
  "sk-e",
  "sk-f",
  "sk-g",
  "sk-h",
  "sk-i",
  "sk-j",
  "sk-k",
  "sk-l",
] as const;

interface HorizontalCarouselProps {
  title: string;
  seeAllHref?: string;
  isLoading?: boolean;
  children: React.ReactNode;
  className?: string;
  ocidPrefix?: string;
}

export function HorizontalCarousel({
  title,
  seeAllHref,
  isLoading = false,
  children,
  className,
  ocidPrefix = "carousel",
}: HorizontalCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    containScroll: "trimSnaps",
    dragFree: true,
  });

  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(true);

  const updateScrollState = useCallback(() => {
    if (!emblaApi) return;
    setCanScrollPrev(emblaApi.canScrollPrev());
    setCanScrollNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on("select", updateScrollState);
    emblaApi.on("init", updateScrollState);
    emblaApi.on("reInit", updateScrollState);
    return () => {
      emblaApi.off("select", updateScrollState);
      emblaApi.off("reInit", updateScrollState);
    };
  }, [emblaApi, updateScrollState]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  return (
    <section
      className={cn("space-y-4", className)}
      data-ocid={`${ocidPrefix}.section`}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 sm:px-6 lg:px-8">
        <h2 className="text-xl font-display font-bold text-foreground tracking-tight">
          {title}
        </h2>
        <div className="flex items-center gap-2">
          {seeAllHref && (
            <Link
              to={seeAllHref as "/"}
              className="text-sm font-medium text-accent hover:text-accent/80 transition-colors duration-200"
              data-ocid={`${ocidPrefix}.see_all_link`}
            >
              See All
            </Link>
          )}
          <div className="hidden sm:flex gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={scrollPrev}
              disabled={!canScrollPrev}
              aria-label="Scroll left"
              data-ocid={`${ocidPrefix}.pagination_prev`}
              className="h-8 w-8 rounded-full disabled:opacity-30"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={scrollNext}
              disabled={!canScrollNext}
              aria-label="Scroll right"
              data-ocid={`${ocidPrefix}.pagination_next`}
              className="h-8 w-8 rounded-full disabled:opacity-30"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Carousel */}
      <div className="overflow-hidden pl-4 sm:pl-6 lg:pl-8" ref={emblaRef}>
        <div className="flex gap-3 sm:gap-4">
          {isLoading
            ? SKELETON_KEYS.slice(0, 6).map((k) => (
                <div key={k} className="flex-shrink-0 w-[140px] sm:w-[160px]">
                  <Skeleton className="aspect-[2/3] w-full rounded-md" />
                  <Skeleton className="h-4 w-3/4 mt-2 rounded" />
                  <Skeleton className="h-3 w-1/2 mt-1 rounded" />
                </div>
              ))
            : children}
        </div>
      </div>
    </section>
  );
}

interface CarouselSkeletonProps {
  count?: number;
}

export function CarouselSkeleton({ count = 6 }: CarouselSkeletonProps) {
  return (
    <div className="flex gap-3 sm:gap-4 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {SKELETON_KEYS.slice(0, count).map((k) => (
        <div key={k} className="flex-shrink-0 w-[140px] sm:w-[160px]">
          <Skeleton className="aspect-[2/3] w-full rounded-md" />
          <Skeleton className="h-4 w-3/4 mt-2 rounded" />
          <Skeleton className="h-3 w-1/2 mt-1 rounded" />
        </div>
      ))}
    </div>
  );
}
