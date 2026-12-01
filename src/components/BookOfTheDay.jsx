"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { HiSparkles, HiRefresh, HiStar, HiArrowRight } from "react-icons/hi";

export default function BookOfTheDay() {
  const [books, setBooks] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadBooks() {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
        let res;
        try {
          res = await fetch(`${apiUrl}/books`);
        } catch {
          res = await fetch("http://localhost:5001/books");
        }

        if (res.ok) {
          const data = await res.json();
          const list = Array.isArray(data) ? data : [];
          setBooks(list);
          if (list.length > 0) {
            const dayIndex = new Date().getDate() % list.length;
            setSelectedIndex(dayIndex);
          }
        }
      } catch (err) {
        console.error("Failed to fetch Book of the Day:", err);
      } finally {
        setLoading(false);
      }
    }

    loadBooks();
  }, []);

  const handleShuffle = () => {
    if (books.length <= 1) return;
    setSelectedIndex((prev) => (prev + 1) % books.length);
  };

  const book = books[selectedIndex];

  if (!loading && !book) return null;

  return (
    <section className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-600 via-purple-500 to-indigo-600 p-6 sm:p-10 text-white shadow-xl">
        {/* Decorative blurs */}
        <div className="absolute -top-20 -right-20 w-72 h-72 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-72 h-72 bg-indigo-900/30 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-xs font-bold uppercase tracking-wider text-yellow-200">

              <span>Book of the Day</span>
            </div>

            {books.length > 1 && (
              <button
                onClick={handleShuffle}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-bold transition cursor-pointer"
              >
                <HiRefresh className="w-4 h-4" />
                <span>Next Pick</span>
              </button>
            )}
          </div>

          {loading ? (
            <div className="h-56 flex items-center justify-center">
              <div className="w-10 h-10 border-4 border-white/30 border-t-white rounded-full animate-spin" />
            </div>
          ) : (
            <div className="flex flex-col md:flex-row gap-8 items-center">
              {/* Cover */}
              <div className="relative w-44 sm:w-52 h-64 sm:h-72 rounded-2xl overflow-hidden bg-white/10 border-2 border-white/30 shadow-2xl shrink-0">
                {book.image ? (
                  <Image
                    src={book.image}
                    alt={book.title || "Book Cover"}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white/70 text-xs">
                    No Image
                  </div>
                )}
              </div>

              {/* Details */}
              <div className="flex-1 space-y-4 text-center md:text-left">
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
                  {book.category && (
                    <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold">
                      {book.category}
                    </span>
                  )}
                  {book.rating && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-900/40 text-amber-300 text-xs font-bold">
                      <HiStar className="w-3.5 h-3.5" />
                      {Number(book.rating).toFixed(1)}
                    </span>
                  )}
                  <span className="px-3 py-1 rounded-full bg-emerald-500/25 border border-emerald-300/30 text-emerald-100 text-xs font-bold">
                    {typeof book.stock === "number"
                      ? book.stock > 0
                        ? `${book.stock} Copies Available`
                        : "Out of Stock"
                      : "Available"}
                  </span>
                </div>

                <div>
                  <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                    {book.title}
                  </h2>
                  <p className="text-purple-100 text-sm font-medium mt-1">
                    By <span className="text-white font-bold">{book.author || "Unknown"}</span>
                  </p>
                </div>

                <p className="text-purple-100/90 text-sm leading-relaxed max-w-2xl line-clamp-3">
                  {book.description || "A handpicked recommendation from our library collection."}
                </p>

                <div className="pt-2">
                  <Link
                    href={`/books/${book._id}`}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white text-purple-700 hover:bg-purple-50 font-extrabold text-sm shadow-lg transition active:scale-95"
                  >
                    <span>View &amp; Borrow Book</span>
                    <HiArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
