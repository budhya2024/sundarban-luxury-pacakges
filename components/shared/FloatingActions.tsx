"use client";

import React, { useState, useMemo } from "react";
import { usePathname } from "next/navigation";
import { PhoneCall, CalendarCheck, ArrowRight } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { useAdmin } from "@/context/AdminContext";
import { BookingModal } from "@/components/tour/BookingModal";

export function FloatingActions() {
  const pathname = usePathname();
  const { contactGeneralInfo, packages } = useAdmin();
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  const rawPhone =
    contactGeneralInfo?.helpdeskPhone ||
    contactGeneralInfo?.whatsappNumber ||
    "+91 70014 03498";
  const cleanPhone = rawPhone.replace(/[^0-9]/g, "");
  const telUrl = `tel:${cleanPhone.startsWith("91") ? `+${cleanPhone}` : `+91${cleanPhone}`}`;

  const whatsappNumber = cleanPhone.startsWith("91") ? cleanPhone : `91${cleanPhone}`;
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    "Hello! I am interested in booking a Sundarban Luxury Tour Package. Please provide details."
  )}`;

  const selectedPackage = useMemo(() => {
    const tourMatch = pathname?.match(/^\/tour\/([^/]+)/);
    if (tourMatch && tourMatch[1]) {
      const matched = packages.find((p) => p.slug === tourMatch[1]);
      if (matched) return matched;
    }
    return (
      packages.find((p) => p.status === "Active" && p.featured) ||
      packages.find((p) => p.status === "Active") ||
      packages[0]
    );
  }, [pathname, packages]);

  const bookingPkgName =
    selectedPackage?.name || "Sundarban 2 Nights 3 Days Complete Tiger Trail Expedition";
  const bookingPkgPrice = selectedPackage?.price || 5499;

  return (
    <>
      {/* 1. Right-Middle Floating Call & WhatsApp Action Buttons */}
      <div className="fixed right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 flex flex-col items-end gap-3.5 select-none">
        {/* Floating Call Button */}
        <div className="relative group flex items-center justify-end">
          <a
            href={telUrl}
            aria-label={`Call Sundarban Luxury Travel Advisor at ${rawPhone}`}
            className="relative flex items-center justify-center focus:outline-none"
          >
            {/* Animated Ambient Pulse Wave Rings */}
            <span className="absolute -inset-1.5 rounded-full bg-emerald-500/40 animate-ping opacity-75 pointer-events-none" />
            <span className="absolute -inset-3 rounded-full bg-emerald-400/20 animate-pulse opacity-50 pointer-events-none" />

            {/* Main Floating Call Icon Circle */}
            <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-r from-emerald-600 via-emerald-700 to-emerald-800 text-white shadow-[0_8px_25px_rgba(5,122,40,0.45)] border-2 border-white/90 flex items-center justify-center transition-transform duration-300 group-hover:scale-110 active:scale-95">
              <PhoneCall className="w-5 h-5 sm:w-6 sm:h-6 animate-phone-ring stroke-[2.2]" />
            </div>
          </a>
        </div>

        {/* Floating WhatsApp Button */}
        <div className="relative group flex items-center justify-end">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp"
            className="relative flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-[#25D366] hover:bg-[#20ba59] text-white shadow-[0_8px_25px_rgba(37,211,102,0.45)] border-2 border-white/90 transition-transform duration-300 hover:scale-110 active:scale-95"
          >
            <FaWhatsapp className="h-6 w-6 sm:h-7 sm:w-7" />
          </a>
        </div>
      </div>

      {/* 2. Mobile Bottom Floating Navigation Bar: Offer Text & Book Now (Hidden on Desktop) */}
      <nav
        aria-label="Quick booking bar"
        className="fixed bottom-0 inset-x-0 md:hidden z-40 px-3 py-2.5 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-[0_-8px_28px_rgba(15,23,42,0.12)]"
      >
        <div className="flex items-center justify-between gap-3 max-w-md mx-auto">
          <div className="flex-1 min-w-0">
            <p className=" text-xs sm:text-sm font-black leading-snug tracking-tight bg-gradient-to-r from-[#057a28] via-[#d97706] to-[#057a28] bg-[length:200%_auto] bg-clip-text text-transparent">
              sundarban tour package.
              Book Upto 20% Off Winter Offer

            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsBookingOpen(true)}
            className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[4px] bg-[#d97706] hover:bg-[#b45309] text-white text-xs sm:text-sm font-extrabold tracking-wide shadow-sm transition-all active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <CalendarCheck className="w-4 h-4 shrink-0" />
            <span>Book Now</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>
      </nav>

      {/* Booking Modal Triggered by Floating Bottom Bar */}
      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        packageName={bookingPkgName}
        pricePerPerson={bookingPkgPrice}
        allowPackageSelect
      />


    </>
  );
}

export default FloatingActions;
