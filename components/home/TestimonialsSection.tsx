"use client";

import React from "react";
import { useAdmin } from "@/context/AdminContext";
import { GoogleReviewsWidget } from "./GoogleReviewsWidget";

export function TestimonialsSection() {
  const { testimonialSettings } = useAdmin();

  const googleRating = testimonialSettings?.googleRating || 4.9;
  const reviewsCount = testimonialSettings?.googleReviewsCount || 32;
  const googleUrl =
    testimonialSettings?.googlePlaceUrl &&
    (testimonialSettings.googlePlaceUrl.includes("Sundarban") ||
      testimonialSettings.googlePlaceUrl.includes("0x3a018b93c291328f"))
      ? testimonialSettings.googlePlaceUrl
      : "https://www.google.com/maps/place/Sundarban+Luxury+Package/@22.1416837,88.8094906,17z/data=!3m1!4b1!4m6!3m5!1s0x3a018b93c291328f:0x9053b19002605ee0!8m2!3d22.1416837!4d88.8094906!16s%2Fg%2F11zxrs2zsc?entry=ttu&g_ep=EgoyMDI2MDkzMC4wIKXMDSoASAFQAw%3D%3D";

  return (
    <section
      className="py-8 md:py-16 relative overflow-hidden"
      style={{
        backgroundImage: `url('/assets/images/texture-bg.webp')`,
        backgroundRepeat: "repeat",
        backgroundSize: "auto",
        backgroundColor: "#fef8e2",
      }}
    >
      <div className="container relative z-10">
        {/* Section Header */}
        <div className="sec-header text-center">
          <p className="sec-tagline">Testimonial &amp; Reviews</p>
          <h2 className="sec-title">
            What Our Clients Say About Their Experience
          </h2>
        </div>

        {/* Google Reviews Only */}
        <div className="mt-6">
          <GoogleReviewsWidget
            featurableId={testimonialSettings?.featurableId}
            googlePlaceId={testimonialSettings?.googlePlaceId}
            googlePlaceUrl={googleUrl}
            googleRating={googleRating}
            googleReviewsCount={reviewsCount}
          />
        </div>
      </div>
    </section>
  );
}

export default TestimonialsSection;
