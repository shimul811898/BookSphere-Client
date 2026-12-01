"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

export default function TopRatedBooks() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTopRated() {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
        let res;
        try {
          res = await fetch(`${apiUrl}/books/top-rated`);
        } catch {
          res = await fetch("http://localhost:5001/books/top-rated");
        }

        if (res.ok) {
          const data = await res.json();
          setBooks(Array.isArray(data) ? data.slice(0, 4) : []);
        }
      } catch (err) {
        console.error("Failed to fetch top rated books:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchTopRated();
  }, []);

  return (
    <section className="relative overflow-hidden py-14 px-4 sm:px-6 lg:px-8">
      {/* Subtle ambient background blobs so glass cards shine */}
      <div className="absolute top-10 left-10 w-72 h-72 bg-purple-300/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-indigo-300/20 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Top Rated <span className="text-purple-600">Books</span>
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              Readers' highest-rated books in our library collection.
            </p>
          </div>

          <Link
            href="/books"
            className="text-sm font-bold text-purple-600 hover:text-purple-800 transition"
          >
            View All Books &rarr;
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="bg-white/50 backdrop-blur-xl rounded-3xl h-80 border border-white/70 p-4 animate-pulse flex flex-col justify-between shadow-sm"
              >
                <div className="w-full h-48 bg-slate-200/70 rounded-2xl" />
                <div className="space-y-2 mt-4">
                  <div className="h-4 bg-slate-200/70 rounded w-3/4" />
                  <div className="h-3 bg-slate-200/70 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : books.length === 0 ? (
          <div className="bg-white/50 backdrop-blur-xl rounded-3xl p-8 text-center border border-white/70 text-sm text-slate-500 shadow-sm">
            No books available right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {books.map((book) => (
              <div
                key={book._id || book.title}
                className="group bg-white/45 backdrop-blur-xl rounded-3xl overflow-hidden border border-white/75 shadow-[0_8px_32px_rgba(147,51,234,0.08)] hover:shadow-[0_14px_40px_rgba(147,51,234,0.16)] hover:bg-white/60 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
              >
                <div className="relative w-full h-56 bg-slate-100/70 overflow-hidden">
                  {book.image ? (
                    <Image
                      src={book.image}
                      alt={book.title || "Book"}
                      fill
                      unoptimized
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">
                      No Image
                    </div>
                  )}
                  {book.category && (
                    <span className="absolute top-3 left-3 px-3 py-1 bg-white/75 backdrop-blur-md border border-white/80 rounded-full text-xs font-semibold text-purple-700 shadow-xs">
                      {book.category}
                    </span>
                  )}
                  {book.rating && (
                    <span className="absolute top-3 right-3 px-2.5 py-1 bg-slate-900/70 backdrop-blur-md border border-white/20 rounded-full text-xs font-bold text-amber-300">
                      ★ {Number(book.rating).toFixed(1)}
                    </span>
                  )}
                </div>

                <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-slate-800 text-base line-clamp-1 group-hover:text-purple-700 transition-colors" title={book.title}>
                      {book.title}
                    </h3>
                    <p className="text-xs text-slate-500">
                      By {book.author || "Unknown"}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-white/60 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-lg backdrop-blur-sm ${
                          typeof book.stock === "number" && book.stock <= 0
                            ? "bg-red-50/80 text-red-600 border border-red-100"
                            : "bg-emerald-50/80 text-emerald-700 border border-emerald-100"
                        }`}
                      >
                        {typeof book.stock === "number"
                          ? book.stock > 0
                            ? `${book.stock} Available`
                            : "Out of Stock"
                          : "Available"}
                      </span>
                      {book.rating && (
                        <span className="text-xs font-semibold text-amber-500">
                          ★ {Number(book.rating).toFixed(1)}
                          {book.ratingCount ? ` (${book.ratingCount})` : ""}
                        </span>
                      )}
                    </div>

                    <Link
                      href={`/books/${book._id}`}
                      className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-500 hover:opacity-95 text-white text-xs font-semibold transition shadow-sm"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
