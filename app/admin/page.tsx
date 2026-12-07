"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Compass,
  CalendarCheck,
  TrendingUp,
  Users,
  IndianRupee,
  Star,
  RefreshCw,
  Phone,
  ArrowRight,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { StatCard } from "@/components/admin/StatCard";
import { RevenueChart } from "@/components/admin/RevenueChart";
import { useAdmin } from "@/context/AdminContext";

export function AdminDashboardPage() {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [liveGoogleStats, setLiveGoogleStats] = useState<{
    rating: number;
    reviewsCount: number;
  } | null>(null);
  const {
    bookings,
    packages,
    inquiries,
    blogPostsList,
    testimonialSettings,
    isAdminLoading,
    refreshDashboard,
    showToast,
  } = useAdmin();

  const fetchLiveGoogleStats = async () => {
    try {
      const res = await fetch("/api/google-reviews");
      if (!res.ok) return;
      const data = await res.json();
      if (data?.success && typeof data.rating === "number") {
        setLiveGoogleStats({
          rating: data.rating,
          reviewsCount: Number(data.reviewsCount) || 0,
        });
      }
    } catch {
      // Ignore transient network failures
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/google-reviews")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.success && typeof data.rating === "number") {
          setLiveGoogleStats({
            rating: data.rating,
            reviewsCount: Number(data.reviewsCount) || 0,
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // 1. Strictly Confirmed Bookings (Confirmed / Checked In / Completed)
  const confirmedBookings = useMemo(
    () =>
      bookings.filter(
        (b) =>
          b.bookingStatus === "Confirmed" ||
          b.bookingStatus === "Checked In" ||
          b.bookingStatus === "Completed"
      ),
    [bookings]
  );

  // 2. Live Financial Metrics from Confirmed Bookings Only
  const totalGrossRevenue = confirmedBookings.reduce((acc, b) => acc + (b.totalAmount || 0), 0);
  const totalPaidAmount = confirmedBookings.reduce((acc, b) => acc + (b.paidAmount || 0), 0);
  const pendingPaymentAmount = Math.max(0, totalGrossRevenue - totalPaidAmount);

  // 3. Booking Status Distribution
  const pendingBookings = useMemo(
    () => bookings.filter((b) => b.bookingStatus === "Pending"),
    [bookings]
  );
  const pendingCount = pendingBookings.length;
  const completedCount = bookings.filter((b) => b.bookingStatus === "Completed").length;

  // 4. Total Inquiries (Booking Inquiries + Contact Form Inquiries)
  const newInquiriesCount = inquiries.filter((i) => i.status === "New").length;
  const totalInquiriesCount = bookings.length + inquiries.length;
  const pendingInquiriesCount = pendingCount + newInquiriesCount;

  // Combined recent unconfirmed/lead items for Recent Inquiries panel
  const recentInquiryFeed = useMemo(() => {
    const bookingLeads = pendingBookings.map((b) => ({
      id: `bk-lead-${b.id}`,
      name: b.guestName,
      source: b.type || "Booking Inquiry",
      summary: `${b.packageOrRoom} (${b.guestsCount} Guests • ${b.travelDate})`,
      phone: b.phone,
      status: "Pending",
      createdAt: b.createdAt || "",
    }));

    const contactLeads = inquiries.map((inq) => ({
      id: `ct-lead-${inq.id}`,
      name: inq.name,
      source: inq.source || "Contact Form",
      summary: inq.subject || inq.message,
      phone: inq.phone,
      status: inq.status,
      createdAt: inq.date || "",
    }));

    return [...bookingLeads, ...contactLeads]
      .sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1))
      .slice(0, 5);
  }, [pendingBookings, inquiries]);

  // 5. Total Travelers Serviced (Confirmed bookings)
  const totalGuestsServiced = confirmedBookings.reduce((acc, b) => acc + (b.guestsCount || 1), 0);

  // 6. Live Google Reviews Reputation
  const googleRating = liveGoogleStats?.rating ?? testimonialSettings?.googleRating ?? 0;
  const googleReviewsCount =
    liveGoogleStats?.reviewsCount ?? testimonialSettings?.googleReviewsCount ?? 0;

  // 7. Active Packages & Published Blog Metrics
  const activePackages = packages.filter((p) => p.status === "Active").length;
  const publishedBlogsCount = blogPostsList.filter((p) => p.status === "Published").length;

  // Manual Refresh Handler
  const handleManualRefresh = async () => {
    try {
      setIsRefreshing(true);
      await Promise.all([refreshDashboard(), fetchLiveGoogleStats()]);
      showToast("Dashboard synchronized with live database.", "success");
    } catch {
      showToast("Unable to refresh dashboard data.", "danger");
    } finally {
      setTimeout(() => setIsRefreshing(false), 400);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-50/50">
      <AdminHeader
        title="Operations Command Center"
        subtitle="Sundarban Luxury Expeditions &amp; Live Database Operations"
      />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-semibold text-slate-500">
            {isAdminLoading ? "Syncing live database records..." : "Showing live PostgreSQL & Google Business data"}
          </p>
          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[3px] bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-2xs transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-blue-600 ${isRefreshing ? "animate-spin" : ""}`} />
            <span>{isRefreshing ? "Syncing..." : "Sync Live Data"}</span>
          </button>
        </div>

        {/* 4 Primary KPI Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Revenue"
            value={isAdminLoading ? "..." : `₹${totalGrossRevenue.toLocaleString("en-IN")}`}
            change={isAdminLoading ? "Loading..." : `₹${totalPaidAmount.toLocaleString("en-IN")} Paid`}
            isPositive={true}
            subtext={
              isAdminLoading
                ? "Fetching confirmed ledger"
                : `₹${pendingPaymentAmount.toLocaleString("en-IN")} Balance • Confirmed only`
            }
            icon={IndianRupee}
            iconBg="bg-emerald-50"
            iconColor="text-emerald-700"
          />

          <StatCard
            title="Confirmed Bookings"
            value={isAdminLoading ? "..." : `${confirmedBookings.length} Confirmed`}
            change={isAdminLoading ? "Loading..." : `${completedCount} Completed`}
            isPositive={confirmedBookings.length > 0}
            subtext={isAdminLoading ? "Fetching reservations" : `${pendingCount} Pending Confirmation`}
            icon={CalendarCheck}
            iconBg="bg-blue-50"
            iconColor="text-blue-700"
          />

          <StatCard
            title="Total Inquiries"
            value={isAdminLoading ? "..." : `${totalInquiriesCount} Inquiries`}
            change={isAdminLoading ? "Loading..." : `${pendingInquiriesCount} Pending`}
            isPositive={pendingInquiriesCount === 0}
            subtext={
              isAdminLoading
                ? "Fetching inquiries"
                : `${bookings.length} Booking • ${inquiries.length} Contact`
            }
            icon={Users}
            iconBg="bg-purple-50"
            iconColor="text-purple-700"
          />

          <StatCard
            title="Google Reputation"
            value={googleRating > 0 ? `${googleRating.toFixed(1)} ★` : "..."}
            change={googleReviewsCount > 0 ? `${googleReviewsCount} Reviews` : "Syncing..."}
            isPositive={true}
            subtext={liveGoogleStats ? "Live Google Business Sync" : "Verified Google Rating"}
            icon={Star}
            iconBg="bg-amber-50"
            iconColor="text-amber-500"
          />
        </div>

        {/* Operational Modules Navigation Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-3 rounded-[4px] border border-slate-200/90 shadow-2xs">
          <Link
            href="/admin/packages"
            className="flex items-center gap-3 p-2 rounded hover:bg-slate-50 transition-colors group"
          >
            <div className="w-8 h-8 rounded bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
              <Compass className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider truncate">
                Tour Packages
              </div>
              <div className="text-sm font-extrabold text-slate-900 group-hover:text-blue-700 transition-colors truncate">
                {activePackages} Safaris Active
              </div>
            </div>
          </Link>

          <div className="flex items-center gap-3 p-2">
            <div className="w-8 h-8 rounded bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <Users className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider truncate">
                Travelers Served
              </div>
              <div className="text-sm font-extrabold text-slate-900 truncate">
                {isAdminLoading ? "..." : `${totalGuestsServiced} Guests`}
              </div>
            </div>
          </div>

          <Link
            href="/admin/blog"
            className="flex items-center gap-3 p-2 rounded hover:bg-slate-50 transition-colors group"
          >
            <div className="w-8 h-8 rounded bg-purple-50 text-purple-700 flex items-center justify-center shrink-0">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider truncate">
                Wild Stories
              </div>
              <div className="text-sm font-extrabold text-slate-900 group-hover:text-purple-700 transition-colors truncate">
                {publishedBlogsCount} Published
              </div>
            </div>
          </Link>
        </div>

        {/* Main Grid: Revenue & Bookings Velocity (8 cols) & Live Inquiries / Quick Actions (4 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Revenue Chart & Recent Bookings Table (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* 1. Dynamic Revenue & Booking Velocity Chart */}
            <RevenueChart />

            {/* 2. Live Confirmed Bookings Table */}
            <div className="bg-white border border-slate-200/90 rounded-[4px] p-5 shadow-2xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">
                    Confirmed Bookings &amp; Reservations
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Confirmed safari expeditions &amp; resort reservations from live database
                  </p>
                </div>
                <Link
                  href="/admin/bookings"
                  className="text-xs font-bold text-blue-700 hover:underline flex items-center gap-1"
                >
                  <span>View All Bookings ({bookings.length})</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              {confirmedBookings.length === 0 ? (
                <div className="py-8 text-center text-slate-400 text-xs">
                  {isAdminLoading
                    ? "Loading confirmed bookings..."
                    : "No confirmed bookings yet. Confirm pending inquiries from Bookings Ledger."}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-400 uppercase text-[10px] font-bold tracking-wider">
                        <th className="pb-2.5 font-bold">Booking Code</th>
                        <th className="pb-2.5 font-bold">Guest Name</th>
                        <th className="pb-2.5 font-bold">Package / Room</th>
                        <th className="pb-2.5 font-bold">Travel Date</th>
                        <th className="pb-2.5 font-bold">Amount</th>
                        <th className="pb-2.5 font-bold">Payment</th>
                        <th className="pb-2.5 font-bold text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {confirmedBookings.slice(0, 6).map((b) => (
                        <tr key={b.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 font-mono font-bold text-slate-900">
                            {b.bookingCode}
                          </td>
                          <td className="py-3">
                            <div className="font-bold text-slate-900">{b.guestName}</div>
                            <div className="text-[11px] text-slate-400">{b.phone}</div>
                          </td>
                          <td className="py-3 max-w-[200px]">
                            <div className="truncate font-medium text-slate-700" title={b.packageOrRoom}>
                              {b.packageOrRoom}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {b.guestsCount} {b.guestsCount === 1 ? "Guest" : "Guests"} &bull; {b.type}
                            </div>
                          </td>
                          <td className="py-3 font-medium text-slate-600 whitespace-nowrap">
                            {b.travelDate}
                          </td>
                          <td className="py-3 font-bold text-slate-900 whitespace-nowrap">
                            ₹{b.totalAmount.toLocaleString("en-IN")}
                          </td>
                          <td className="py-3 whitespace-nowrap">
                            <span
                              className={`px-2 py-0.5 rounded-[2px] font-bold text-[10px] ${b.paymentStatus === "Paid"
                                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                : b.paymentStatus === "Partial"
                                  ? "bg-amber-50 text-amber-800 border border-amber-200"
                                  : "bg-rose-50 text-rose-800 border border-rose-200"
                                }`}
                            >
                              {b.paymentStatus}
                            </span>
                          </td>
                          <td className="py-3 text-right whitespace-nowrap">
                            <span
                              className={`px-2 py-0.5 rounded-[2px] font-bold text-[10px] inline-flex items-center gap-1 ${b.bookingStatus === "Confirmed"
                                ? "bg-blue-50 text-blue-800 border border-blue-200"
                                : b.bookingStatus === "Completed"
                                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                  : b.bookingStatus === "Cancelled"
                                    ? "bg-slate-100 text-slate-600"
                                    : "bg-amber-50 text-amber-800 border border-amber-200"
                                }`}
                            >
                              {b.bookingStatus === "Confirmed" && <CheckCircle2 className="w-2.5 h-2.5 text-blue-600" />}
                              {b.bookingStatus === "Pending" && <Clock className="w-2.5 h-2.5 text-amber-600" />}
                              <span>{b.bookingStatus}</span>
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Recent Inquiries & Operational Shortcuts (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            {/* New Inquiries Stream */}
            <div className="bg-white border border-slate-200/90 rounded-[4px] p-5 shadow-2xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">
                    Recent Inquiries
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Pending bookings &amp; customer leads ({totalInquiriesCount} total)
                  </p>
                </div>
                <Link
                  href="/admin/bookings"
                  className="text-xs font-bold text-blue-700 hover:underline"
                >
                  View All ({totalInquiriesCount})
                </Link>
              </div>

              <div className="space-y-3">
                {recentInquiryFeed.length === 0 ? (
                  <p className="text-slate-400 text-center py-6 text-xs">
                    {isAdminLoading ? "Loading live inquiries..." : "No pending inquiries received yet."}
                  </p>
                ) : (
                  recentInquiryFeed.map((inq) => (
                    <div
                      key={inq.id}
                      className="p-3 rounded-[3px] bg-slate-50 border border-slate-200/60 space-y-1.5 hover:bg-slate-100/70 transition-colors text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-900 truncate">
                          {inq.name}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono shrink-0">
                          {inq.source}
                        </span>
                      </div>
                      <p className="text-slate-600 text-[11px] line-clamp-2 leading-relaxed">
                        {inq.summary}
                      </p>
                      <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500">
                        <a
                          href={`tel:${inq.phone}`}
                          className="font-semibold text-blue-700 hover:underline flex items-center gap-1"
                        >
                          <Phone className="w-2.5 h-2.5" />
                          <span>{inq.phone}</span>
                        </a>
                        <span
                          className={`px-1.5 py-0.2 rounded-[2px] font-bold text-[10px] ${inq.status === "New" || inq.status === "Pending"
                            ? "bg-rose-50 text-rose-700 border border-rose-200"
                            : inq.status === "In Progress" || inq.status === "Contacted"
                              ? "bg-amber-50 text-amber-800 border border-amber-200"
                              : inq.status === "Converted"
                                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                : "bg-blue-50 text-blue-700"
                            }`}
                        >
                          {inq.status}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Quick Operational Shortcuts */}
            <div className="bg-white border border-slate-200/90 rounded-[4px] p-5 shadow-2xs space-y-3">
              <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider pb-2 border-b border-slate-100">
                Quick Shortcuts
              </h3>

              <div className="space-y-2">
                <Link
                  href="/admin/bookings"
                  className="flex items-center justify-between p-2.5 rounded-[3px] bg-slate-50 hover:bg-blue-50/70 border border-slate-200/60 hover:border-blue-200 transition-colors group"
                >
                  <div className="flex items-center gap-2.5">
                    <CalendarCheck className="w-4 h-4 text-blue-600" />
                    <span className="text-xs font-bold text-slate-800 group-hover:text-blue-700">
                      Manage Bookings &amp; Payments
                    </span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 transition-transform group-hover:translate-x-0.5" />
                </Link>

                <Link
                  href="/admin/packages"
                  className="flex items-center justify-between p-2.5 rounded-[3px] bg-slate-50 hover:bg-amber-50/70 border border-slate-200/60 hover:border-amber-200 transition-colors group"
                >
                  <div className="flex items-center gap-2.5">
                    <Compass className="w-4 h-4 text-amber-600" />
                    <span className="text-xs font-bold text-slate-800 group-hover:text-amber-800">
                      Update Tour Packages &amp; Pricing
                    </span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-600 transition-transform group-hover:translate-x-0.5" />
                </Link>

                {/* <Link
                  href="/admin/hotel"
                  className="flex items-center justify-between p-2.5 rounded-[3px] bg-slate-50 hover:bg-emerald-50/70 border border-slate-200/60 hover:border-emerald-200 transition-colors group"
                >
                  <div className="flex items-center gap-2.5">
                    <Building2 className="w-4 h-4 text-emerald-600" />
                    <span className="text-xs font-bold text-slate-800 group-hover:text-emerald-800">
                      Hotel Sonar Bangla Rooms &amp; Rates
                    </span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 transition-transform group-hover:translate-x-0.5" />
                </Link> */}

                <Link
                  href="/admin/pages"
                  className="flex items-center justify-between p-2.5 rounded-[3px] bg-slate-50 hover:bg-purple-50/70 border border-slate-200/60 hover:border-purple-200 transition-colors group"
                >
                  <div className="flex items-center gap-2.5">
                    <Star className="w-4 h-4 text-purple-600" />
                    <span className="text-xs font-bold text-slate-800 group-hover:text-purple-800">
                      Google Reviews &amp; Testimonial Settings
                    </span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-purple-600 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default AdminDashboardPage;
