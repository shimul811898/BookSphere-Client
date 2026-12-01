"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { FaQuoteLeft, FaStar } from "react-icons/fa";

function AvatarCircle({ name, image, light = false }) {
  if (image) {
    return (
      <Image
        src={image}
        alt={name || "User"}
        width={40}
        height={40}
        unoptimized
        className={`w-10 h-10 rounded-full object-cover shrink-0 border ${
          light ? "border-white/60" : "border-purple-200"
        }`}
      />
    );
  }

  const initial = name?.trim()?.[0]?.toUpperCase() || "U";
  return (
    <div
      className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 border ${
        light
          ? "bg-white/25 text-white border-white/50"
          : "bg-purple-100 text-purple-700 border-purple-200"
      }`}
    >
      {initial}
    </div>
  );
}

function StarRow({ count = 5 }) {
  const stars = Math.max(1, Math.min(5, Math.round(Number(count) || 5)));
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: stars }).map((_, idx) => (
        <FaStar key={idx} className="w-3.5 h-3.5 text-amber-400" />
      ))}
    </div>
  );
}

export default function UserReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadReviews() {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
        let res;
        try {
          res = await fetch(`${apiUrl}/reviews`);
        } catch {
          res = await fetch("http://localhost:5001/reviews");
        }
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            setReviews(data.slice(0, 4));
          }
        }
      } catch (err) {
        console.error("Failed to fetch reviews:", err);
      } finally {
        setLoading(false);
      }
    }
    loadReviews();
  }, []);

  const avgRating =
    reviews.length > 0
      ? (
          reviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) /
          reviews.length
        ).toFixed(1)
      : "5.0";

  const featured = reviews[0];
  const restReviews = reviews.slice(1, 4);

  return (
    <section className="max-w-7xl mx-auto py-14 px-4 sm:px-6 lg:px-8 space-y-10">
      {/* Section Header */}
      <div className="text-center space-y-4">
        <span className="inline-block px-4 py-1 rounded-full bg-purple-100/80 border border-purple-200 text-purple-700 text-xs font-bold uppercase tracking-wider">
          User Reviews
        </span>

        <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Happy{" "}
          <span className="bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 bg-clip-text text-transparent">
            Readers&apos; Experiences
          </span>
        </h2>

        <p className="text-slate-500 text-sm max-w-xl mx-auto">
          See what readers and students have to say about their experience using BookSphere!
        </p>

        {reviews.length > 0 && (
          <div className="inline-flex flex-wrap items-center justify-center gap-2 sm:gap-3 px-4 py-2 rounded-full bg-white/75 backdrop-blur-md border border-slate-200 shadow-xs">
            <div className="flex -space-x-2">
              {reviews.slice(0, 4).map((r, i) =>
                r.userImage ? (
                  <Image
                    key={r._id || i}
                    src={r.userImage}
                    alt={r.userName || "User"}
                    width={28}
                    height={28}
                    unoptimized
                    className="w-7 h-7 rounded-full object-cover ring-2 ring-white"
                  />
                ) : (
                  <div
                    key={r._id || i}
                    className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 text-white text-[11px] font-bold flex items-center justify-center ring-2 ring-white"
                  >
                    {r.userName?.[0]?.toUpperCase() || "U"}
                  </div>
                )
              )}
            </div>
            <StarRow count={5} />
            <span className="text-xs font-bold text-slate-700">{avgRating} Rating</span>
          </div>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-9 h-9 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" />
        </div>
      ) : reviews.length === 0 ? (
        <div className="max-w-lg mx-auto bg-white/55 backdrop-blur-xl rounded-3xl border border-white/80 p-8 text-center shadow-sm space-y-3">
          <FaQuoteLeft className="w-7 h-7 text-purple-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No Reader Reviews Yet</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            When members return a borrowed book and share a review from their dashboard, their experience will appear right here.
          </p>
          <div className="pt-1">
            <Link
              href="/books"
              className="inline-block px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-500 text-white text-xs font-bold shadow-sm hover:opacity-95 transition"
            >
              Explore Books
            </Link>
          </div>
        </div>
      ) : (
        <div className={`grid grid-cols-1 ${restReviews.length > 0 ? "lg:grid-cols-3" : "max-w-2xl mx-auto"} gap-6 items-stretch`}>
          {/* Featured Card */}
          <div className="rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 text-white p-7 sm:p-8 shadow-xl flex flex-col justify-between space-y-8">
            <div className="space-y-5">
              <FaQuoteLeft className="w-8 h-8 text-white/35" />
              <p className="text-sm sm:text-[15px] leading-relaxed text-white/95 font-medium">
                {featured.review}
              </p>
            </div>

            <div className="flex items-center gap-3.5 pt-4 border-t border-white/20">
              <AvatarCircle name={featured.userName} image={featured.userImage} light />
              <div className="space-y-1">
                <h4 className="font-bold text-sm text-white">{featured.userName}</h4>
                {featured.bookTitle && (
                  <p className="text-[11px] text-purple-100 font-medium">{featured.bookTitle}</p>
                )}
                <StarRow count={featured.rating} />
              </div>
            </div>
          </div>

          {/* Remaining Cards */}
          {restReviews.length > 0 && (
            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {restReviews.map((item, idx) => {
                const isWideBottom = restReviews.length === 3 && idx === 2;
                return (
                  <div
                    key={item._id || idx}
                    className={`${
                      isWideBottom ? "sm:col-span-2" : ""
                    } bg-white/60 backdrop-blur-xl rounded-2xl border border-white/80 p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-5`}
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <FaQuoteLeft className="w-6 h-6 text-purple-300" />
                        <StarRow count={item.rating} />
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {item.review}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
                      <AvatarCircle name={item.userName} image={item.userImage} />
                      <div>
                        <h4 className="font-bold text-sm text-slate-800">{item.userName}</h4>
                        {item.bookTitle && (
                          <p className="text-[11px] text-purple-600 font-semibold">{item.bookTitle}</p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
