"use client";

import React, { useRef, useState, useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Star,
  Tag,
  BookCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay, Pagination } from "swiper/modules";
import type { Swiper as SwiperClass } from "swiper";
import { BookingModal } from "@/components/tour/BookingModal";
import { PackageCardImageSlider } from "@/components/tour/PackageCardImageSlider";
import { FaBinoculars, FaVanShuttle, FaUtensils, FaHotel } from "react-icons/fa6";
import { useAdmin } from "@/context/AdminContext";
import { initialAdminPackages, isSonarBanglaPackage } from "@/lib/admin-data";

// Import Swiper styles
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

const DEFAULT_HOTEL_IMAGES = [
  "/assets/images/sonarbanglahotel.webp",
  "/assets/images/sonar-bangla-hotel-cottage.webp",
];

const RESORT_HIGHLIGHTS = [
  "5-Star AC Deluxe Rooms & Heritage Cottages",
  "Guided Boat Safari to Core Watchtowers & Canopy Walk",
  "All-Inclusive Bengali Buffet Meals & Evening Baul Show",
  "Infinity Swimming Pool, Riverfront Lawn & Transfers",
];

export function HotelSonarBanglaSection() {
  const swiperRef = useRef<SwiperClass | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTour, setSelectedTour] = useState(
    "Sundarban 1 Night / 2 Days Tour Package with Sonar Bangla Hotel"
  );
  const [selectedPrice, setSelectedPrice] = useState(10500);
  const { packages, hotelPhotos } = useAdmin();

  const displayPackages = useMemo(() => {
    const hasAnySonarPackage = packages.some((p) => isSonarBanglaPackage(p));
    const sourceList = hasAnySonarPackage ? packages : initialAdminPackages;
    return sourceList.filter(
      (p) =>
        p.status !== "Draft" &&
        p.status !== "Archived" &&
        isSonarBanglaPackage(p)
    );
  }, [packages]);

  const resortImages = useMemo(() => {
    const urls = (hotelPhotos || [])
      .filter((p) => p && p.imageUrl)
      .map((p) => p.imageUrl);
    return urls.length > 0 ? urls : DEFAULT_HOTEL_IMAGES;
  }, [hotelPhotos]);

  const handleOpenBooking = (tourName: string, price?: number) => {
    setSelectedTour(tourName);
    if (price) setSelectedPrice(price);
    setIsModalOpen(true);
  };

  if (displayPackages.length === 0) {
    return null;
  }

  return (
    <section className="py-12 md:py-20 bg-gradient-to-br from-[#031d0e] via-[#052e16] to-[#063e1f] text-white relative overflow-hidden">
      {/* Subtle Ambient Deep Glows */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-amber-500/10 blur-3xl" />

      <div className="container relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Side: Editorial Text & Highlights */}
          <div className="lg:col-span-4 space-y-5 text-left">


            <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-black text-white leading-tight tracking-tight">
              Sundarban Hotel{" "}
              <span className="text-amber-400">Sonar Bangla</span> Packages
            </h2>

            <p className="text-sm sm:text-base text-emerald-100/85 leading-relaxed">
              Enjoy 5-star riverfront luxury at Hotel Sonar Bangla Sundarban combined with guided forest boat safaris, all-inclusive Bengali gourmet dining, and live Baul evenings.
            </p>

            <ul className="space-y-2.5 pt-1">
              {RESORT_HIGHLIGHTS.map((highlight) => (
                <li key={highlight} className="flex items-start gap-2.5 text-xs sm:text-sm text-emerald-50/95">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>

            <div className="pt-3 hidden lg:flex flex-wrap items-center gap-3">
              <Link
                href="/packages"
                className="btn btn-secondary rounded-full !py-2.5 !px-5 text-sm font-bold inline-flex items-center gap-2 shadow-lg shadow-amber-950/30"
              >
                <span>View All Packages</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              {displayPackages.length > 2 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => swiperRef.current?.slidePrev()}
                    aria-label="Previous Sonar Bangla package"
                    className="w-9 h-9 rounded-full border border-white/25 bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => swiperRef.current?.slideNext()}
                    aria-label="Next Sonar Bangla package"
                    className="w-9 h-9 rounded-full border border-white/25 bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Side: Package Box Carousel */}
          <div className="lg:col-span-8 w-full min-w-0">
            <Swiper
              onBeforeInit={(swiper) => {
                swiperRef.current = swiper;
              }}
              modules={[Navigation, Autoplay, Pagination]}
              spaceBetween={24}
              slidesPerView={1}
              loop={displayPackages.length > 2}
              speed={600}
              autoplay={
                displayPackages.length > 2
                  ? {
                    delay: 4000,
                    disableOnInteraction: false,
                    pauseOnMouseEnter: true,
                  }
                  : false
              }
              breakpoints={{
                640: {
                  slidesPerView: Math.min(displayPackages.length, 2),
                  spaceBetween: 20,
                },
                1024: {
                  slidesPerView: Math.min(displayPackages.length, 2),
                  spaceBetween: 24,
                },
              }}
              pagination={{
                clickable: true,
                bulletClass: "custom-bullet",
                bulletActiveClass: "custom-bullet-active",
              }}
              className="hotel-sonar-packages-swiper pb-2 [&_.swiper-wrapper]:flex [&_.swiper-wrapper]:items-stretch [&_.swiper-slide]:h-auto [&_.swiper-slide]:flex"
            >
              {displayPackages.map((item, index) => {
                const cardImages =
                  item.gallery && item.gallery.length > 0
                    ? (item.gallery.includes(item.image)
                      ? item.gallery
                      : [item.image, ...item.gallery]
                    ).filter(Boolean)
                    : item.image
                      ? [item.image]
                      : resortImages;
                const href = `/tour/${item.slug}`;
                const discountPercent =
                  item.originalPrice && item.originalPrice > item.price
                    ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
                    : 15;
                const bookingCount = 41 + ((item.name.length * 3 + index * 17) % 34);

                return (
                  <SwiperSlide key={item.id} className="!h-auto flex flex-col w-full">
                    <div className="bg-white border border-white/15 overflow-hidden shadow-2xl shadow-black/35 hover:shadow-amber-950/30 transition-all duration-300 flex flex-col justify-between flex-1 h-full w-full group rounded-xl">
                      {/* Card Image Slider */}
                      <div className="relative w-full h-[220px] sm:h-[240px] bg-slate-900 overflow-hidden flex-shrink-0">
                        <PackageCardImageSlider
                          images={cardImages}
                          alt={item.name}
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        />

                        {/* Top-Left Offer Badge */}
                        <div className="absolute top-3 left-3 z-10 pointer-events-none">
                          <div className="offer-shine-badge inline-flex items-center gap-1.5 px-3 py-1 rounded-[4px] bg-red-600 text-white text-[11px] sm:text-xs font-black uppercase tracking-wider shadow-md shadow-red-950/30">
                            <Tag className="w-3 h-3 text-white" />
                            <span>{discountPercent}% OFF</span>
                          </div>
                        </div>

                        {/* Top-Right Star Rating Badge */}
                        <div className="absolute top-3 right-3 bg-amber-500/95 text-white text-xs font-semibold px-2.5 py-1 rounded-full shadow-md flex items-center gap-1 backdrop-blur-xs z-10 pointer-events-none">
                          <Star className="w-3 h-3 fill-white" />
                          <span>{item.rating || 4.9}</span> Google Rating
                        </div>
                      </div>

                      {/* Full Width Booking Indicator (Under Image) */}
                      <div className="offer-shine-badge w-full bg-red-600 text-white py-1.5 px-4 flex items-center justify-center gap-1.5 shadow-inner">
                        <BookCheck className="w-3.5 h-3.5 text-amber-300" />
                        <span className="text-[11px] font-bold tracking-wide">
                          Last 30 days {bookingCount} people booked
                        </span>
                      </div>

                      {/* Card Body */}
                      <div className="p-5 flex-1 flex flex-col justify-between text-foreground">
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="text-xs font-bold text-[#b45309] flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-secondary" />
                              {item.duration}
                            </span>
                            <div className="text-right">
                              <span className="text-base md:text-xl font-extrabold text-foreground">
                                ₹{item.price.toLocaleString("en-IN")}
                              </span>
                              {item.originalPrice && item.originalPrice > item.price && (
                                <span className="text-xs text-slate-400 line-through ml-1.5 font-medium">
                                  ₹{item.originalPrice.toLocaleString("en-IN")}
                                </span>
                              )}
                            </div>
                          </div>

                          <h3 className="text-base md:text-lg font-bold text-foreground group-hover:text-primary transition-colors mb-2 line-clamp-2 min-h-[3.25rem]">
                            {item.name}
                          </h3>

                          {/* Package Inclusions */}
                          <div className="grid grid-cols-2 gap-x-2 gap-y-2 my-2 pt-2.5 border-t border-slate-100">
                            <div className="flex items-center gap-1.5 text-slate-700">
                              <FaHotel className="w-3.5 h-3.5 text-secondary flex-shrink-0" />
                              <span className="text-xs font-medium truncate">5-Star Resort</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-slate-700">
                              <FaVanShuttle className="w-3.5 h-3.5 text-secondary flex-shrink-0" />
                              <span className="text-xs font-medium truncate">Pick &amp; Drop</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-slate-700">
                              <FaUtensils className="w-3.5 h-3.5 text-secondary flex-shrink-0" />
                              <span className="text-xs font-medium truncate">All Meals</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-slate-700">
                              <FaBinoculars className="w-3.5 h-3.5 text-secondary flex-shrink-0" />
                              <span className="text-xs font-medium truncate">Boat Safari</span>
                            </div>
                          </div>
                        </div>

                        {/* Card Footer */}
                        <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                          <Link
                            href={href}
                            className="text-sm font-bold text-slate-700 hover:text-primary transition-colors inline-flex items-center gap-1"
                          >
                            <span>View Day Plan &amp; Menu</span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>

                          <button
                            onClick={() => handleOpenBooking(item.name, item.price)}
                            className="btn btn-secondary !py-1.5 !px-3.5 sm:!text-sm shadow-xs rounded-full flex items-center gap-1 font-bold cursor-pointer"
                          >
                            <span>Book now</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </SwiperSlide>
                );
              })}
            </Swiper>

            {/* Mobile View: View All Packages Button Under Packages Box */}
            <div className="mt-5 flex justify-center lg:hidden">
              <Link
                href="/packages"
                className="btn btn-secondary rounded-full !py-2.5 !px-6 text-sm font-bold inline-flex items-center gap-2 shadow-lg shadow-amber-950/30"
              >
                <span>View All Packages</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Booking Modal (Same as Normal Packages) */}
        <BookingModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          packageName={selectedTour}
          pricePerPerson={selectedPrice}
        />
      </div>

      {/* Global CSS for Swiper pagination bullets */}
      <style jsx global>{`
        .hotel-sonar-packages-swiper .swiper-wrapper {
          display: flex !important;
          align-items: stretch !important;
        }
        .hotel-sonar-packages-swiper .swiper-slide {
          height: auto !important;
          display: flex !important;
        }
        .hotel-sonar-packages-swiper .swiper-pagination {
          position: relative !important;
          margin-top: 1.25rem !important;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }
        .hotel-sonar-packages-swiper .swiper-pagination.swiper-pagination-lock,
        .hotel-sonar-packages-swiper .swiper-pagination:empty,
        .hotel-sonar-packages-swiper .swiper-pagination:has(> :only-child) {
          display: none !important;
        }
        .hotel-sonar-packages-swiper .custom-bullet {
          width: 0.55rem;
          height: 0.55rem;
          border-radius: 9999px;
          border: none !important;
          outline: none !important;
          background-color: rgba(251, 191, 36, 0.35) !important;
          display: inline-block;
          cursor: pointer;
          transition: all 0.3s ease;
          opacity: 1 !important;
        }
        .hotel-sonar-packages-swiper .custom-bullet:hover {
          background-color: #fbbf24 !important;
          border: none !important;
        }
        .hotel-sonar-packages-swiper .custom-bullet-active {
          width: 1.75rem !important;
          background-color: #f59e0b !important;
          border: none !important;
          outline: none !important;
          opacity: 1 !important;
        }

        /* Smooth Moving Light Shine Effect on Offer Badge */
        @keyframes offerShine {
          0% {
            transform: translateX(-150%) skewX(-20deg);
          }
          35%, 100% {
            transform: translateX(250%) skewX(-20deg);
          }
        }
        .offer-shine-badge {
          position: relative;
          overflow: hidden;
        }
        .offer-shine-badge::after {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 55%;
          height: 100%;
          background: linear-gradient(
            90deg,
            rgba(255, 255, 255, 0) 0%,
            rgba(255, 255, 255, 0.55) 50%,
            rgba(255, 255, 255, 0) 100%
          );
          animation: offerShine 2.8s ease-in-out infinite;
          pointer-events: none;
        }
      `}</style>
    </section>
  );
}

export default HotelSonarBanglaSection;
