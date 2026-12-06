"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Camera,
  Loader2,
} from "lucide-react";
import { useAdmin } from "@/context/AdminContext";
import { AdminGalleryItem } from "@/lib/admin-data";

const INITIAL_BATCH_SIZE = 12;
const BATCH_LOAD_SIZE = 8;

export default function GalleryPage() {
  const { galleryItems, pageContents } = useAdmin();
  const [activeImageId, setActiveImageId] = useState<string | null>(null);
  const [liveItems, setLiveItems] = useState<AdminGalleryItem[]>([]);
  const [hasFetchedLive, setHasFetchedLive] = useState<boolean>(false);
  const [visibleCount, setVisibleCount] = useState<number>(INITIAL_BATCH_SIZE);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    fetch("/api/gallery")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success && Array.isArray(data.galleryItems)) {
          setLiveItems(data.galleryItems);
          setHasFetchedLive(true);
        }
      })
      .catch(() => { });
  }, []);

  const galleryPage = pageContents.find((p) => p.pageKey === "gallery");
  const heroTitle = galleryPage?.heroTitle || "Photo & Safari Gallery";
  const heroSubtitle =
    galleryPage?.heroSubtitle ||
    "Immerse yourself in authentic moments from our luxury boat safaris, Royal Bengal Tiger sightings, Hotel Sonar Bangla resort stays, and cultural evenings.";
  const heroBgImage =
    galleryPage?.heroBackgroundImage ||
    "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=2000&q=80";

  // Once fetch is done, always use liveItems (respects deletions even if list is empty)
  // Before fetch completes, use galleryItems from context as a loading placeholder
  const itemsToUse = hasFetchedLive ? liveItems : galleryItems;
  const activeItems = useMemo(() => {
    return itemsToUse.filter((g) => g.status === "Active");
  }, [itemsToUse]);

  const hasMore = visibleCount < activeItems.length;

  const loadMore = useCallback(() => {
    if (isLoadingMore || !hasMore) return;
    setIsLoadingMore(true);
    setTimeout(() => {
      setVisibleCount((prev) => Math.min(prev + BATCH_LOAD_SIZE, activeItems.length));
      setIsLoadingMore(false);
    }, 350);
  }, [isLoadingMore, hasMore, activeItems.length]);

  // Intersection Observer for Infinite Scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const target = entries[0];
        if (target.isIntersecting && hasMore && !isLoadingMore) {
          loadMore();
        }
      },
      {
        root: null,
        rootMargin: "200px",
        threshold: 0.1,
      }
    );

    const currentTarget = loadMoreRef.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [hasMore, isLoadingMore, loadMore]);

  const visibleItems = useMemo(() => {
    return activeItems.slice(0, visibleCount);
  }, [activeItems, visibleCount]);

  // Lightbox handlers
  const activeIndex = activeItems.findIndex((img) => img.id === activeImageId);
  const activeImage = activeIndex !== -1 ? activeItems[activeIndex] : null;

  const handleNext = useCallback(() => {
    if (activeIndex !== -1) {
      const nextIndex = (activeIndex + 1) % activeItems.length;
      setActiveImageId(activeItems[nextIndex].id);
    }
  }, [activeIndex, activeItems]);

  const handlePrev = useCallback(() => {
    if (activeIndex !== -1) {
      const prevIndex = (activeIndex - 1 + activeItems.length) % activeItems.length;
      setActiveImageId(activeItems[prevIndex].id);
    }
  }, [activeIndex, activeItems]);

  const handleClose = useCallback(() => {
    setActiveImageId(null);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!activeImage) return;
      if (e.key === "Escape") handleClose();
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeImage, handleClose, handleNext, handlePrev]);

  return (
    <div className="bg-slate-50/70 min-h-screen text-[#0f172a] font-sans">
      {/* 1. HERO SECTION */}
      <section className="relative bg-black text-white py-20 lg:py-28 overflow-hidden">
        {/* Background Image with Dark Black Overlay */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-all duration-700"
          style={{
            backgroundImage: `url('${heroBgImage}')`,
          }}
        />

        {/* Black 50% Overlay Layer */}
        <div className="absolute inset-0 bg-black/50" />

        <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-4xl">
          {/* Title */}
          <h1 className="text-2xl sm:text-4xl font-black text-white leading-snug drop-shadow-md mb-2">
            {heroTitle}
          </h1>

          {/* Subtitle */}
          {heroSubtitle && (
            <p className="max-w-2xl mx-auto text-slate-200 text-sm sm:text-base font-light leading-relaxed mb-6 drop-shadow-sm">
              {heroSubtitle}
            </p>
          )}

          {/* Breadcrumbs */}
          <div className="inline-flex items-center gap-2.5 text-base sm:text-base font-bold text-white flex-wrap justify-center">
            <Link href="/" className="text-white hover:text-[#fbbf24] transition-colors">
              Home
            </Link>
            <span className="text-white font-bold">»</span>
            <span className="text-[#fbbf24]">Photo Gallery</span>
          </div>
        </div>
      </section>

      {/* 2. GALLERY GRID (Images Only) */}
      <section className="py-8 md:py-16">
        <div className="container ">
          {/* Pinterest-style Masonry Grid */}
          <div className="columns-2 md:columns-4 gap-3">
            {visibleItems.map((item, idx) => (
              <div
                key={item.id || idx}
                onClick={() => setActiveImageId(item.id)}
                className="break-inside-avoid mb-3 sm:mb-5 lg:mb-6 group relative overflow-hidden rounded-2xl bg-slate-200/50 shadow-xs hover:shadow-xl transition-all duration-300 cursor-pointer w-full"
                role="button"
                tabIndex={0}
                aria-label="View gallery photo"
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveImageId(item.id);
                  }
                }}
              >
                <Image
                  src={item.src}
                  alt={item.alt || item.title || "Sundarban gallery photo"}
                  width={800}
                  height={600}
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  unoptimized={item.src?.startsWith("data:")}
                  className="w-full h-auto block object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />

                {/* Subtle Hover Zoom Icon Overlay (No text / No photo name) */}
                <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center z-20">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-primary text-white flex items-center justify-center shadow-lg border border-[#fbbf24]/40 scale-75 opacity-0 group-hover:scale-100 group-hover:opacity-100 transition-all duration-300 ease-out">
                    <Maximize2 className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Empty State */}
          {activeItems.length === 0 && (
            <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
              <Camera className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-slate-700">No photos found</h3>
              <p className="text-sm text-slate-500 mt-1">
                Photos will appear here once added.
              </p>
            </div>
          )}

          {/* Infinite Scroll Trigger Sentry Element */}
          <div ref={loadMoreRef} className="h-6 w-full my-4" />

          {/* Loading Indicator for Next Batch */}
          {isLoadingMore && (
            <div className="flex items-center justify-center py-6 gap-3 text-primary font-bold text-sm">
              <Loader2 className="w-6 h-6 animate-spin" />
              <span>Loading more photos...</span>
            </div>
          )}
        </div>
      </section>

      {/* 3. FULLSCREEN LIGHTBOX MODAL */}
      {activeImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 md:p-8 backdrop-blur-md transition-opacity duration-300 animate-in fade-in"
          onClick={handleClose}
          role="dialog"
          aria-modal="true"
        >
          {/* Close button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleClose();
            }}
            className="absolute top-5 right-5 z-50 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/30 backdrop-blur-md transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-6 w-6" />
          </button>

          {/* Previous button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              handlePrev();
            }}
            className="absolute left-3 sm:left-6 top-1/2 z-50 -translate-y-1/2 flex h-11 w-11 sm:h-13 sm:w-13 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/30 backdrop-blur-md transition-colors cursor-pointer"
            aria-label="Previous image"
          >
            <ChevronLeft className="h-6 w-6 sm:h-7 sm:w-7" />
          </button>

          {/* Next button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
            className="absolute right-3 sm:right-6 top-1/2 z-50 -translate-y-1/2 flex h-11 w-11 sm:h-13 sm:w-13 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/30 backdrop-blur-md transition-colors cursor-pointer"
            aria-label="Next image"
          >
            <ChevronRight className="h-6 w-6 sm:h-7 sm:w-7" />
          </button>

          {/* Modal Content (Image Only) */}
          <div
            className="relative max-w-4xl max-h-[85vh] w-full h-[75vh] flex flex-col items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative w-full h-full rounded-2xl overflow-hidden shadow-2xl">
              <Image
                src={activeImage.src}
                alt={activeImage.alt || activeImage.title || "Sundarban gallery photo"}
                fill
                className="object-contain"
                sizes="(max-width: 1200px) 100vw, 1200px"
                priority
                unoptimized={activeImage.src?.startsWith("data:")}
              />
            </div>
            <p className="text-xs text-zinc-400 mt-3 text-center">
              {activeIndex + 1} / {activeItems.length}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
