"use client";
import React, { useEffect, useState, useMemo, useRef, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { HiSearch, HiX, HiRefresh } from "react-icons/hi";

function BooksItemContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "All";
  const initialSearch = searchParams.get("search") || "";

  const [books, setBooks] = useState([]);
  const [categoryStats, setCategoryStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState("default");
  const lastTrackedQuery = useRef("");

  useEffect(() => {
    const cat = searchParams.get("category");
    const q = searchParams.get("search");
    if (cat) setSelectedCategory(cat);
    if (q !== null) setSearchTerm(q);
  }, [searchParams]);

  useEffect(() => {
    async function fetchBooksAndStats() {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
        let res;
        let baseUrl = apiUrl;
        try {
          res = await fetch(`${apiUrl}/books`);
        } catch {
          baseUrl = "http://localhost:5001";
          res = await fetch(`${baseUrl}/books`);
        }

        if (!res.ok) {
          throw new Error("Failed to fetch books from server");
        }

        const data = await res.json();
        setBooks(Array.isArray(data) ? data : data.data || []);

        try {
          const statsRes = await fetch(`${baseUrl}/books/stats/categories`);
          if (statsRes.ok) {
            const statsData = await statsRes.json();
            if (Array.isArray(statsData)) {
              setCategoryStats(statsData);
            }
          }
        } catch (err) {
          console.error("Failed to fetch category stats:", err);
        }
      } catch (err) {
        console.error("Error fetching books:", err);
        setError("Could not load books from the server.");
      } finally {
        setLoading(false);
      }
    }

    fetchBooksAndStats();
  }, []);

  // Track searched books/categories (debounced) so most-searched appears in Category
  useEffect(() => {
    const q = searchTerm.trim().toLowerCase();
    if (q.length < 2 || books.length === 0 || lastTrackedQuery.current === q) {
      return;
    }

    const timer = setTimeout(async () => {
      const matchedBooks = books.filter(
        (b) =>
          b.title?.toLowerCase().includes(q) ||
          b.author?.toLowerCase().includes(q) ||
          b.category?.toLowerCase().includes(q)
      );

      const matchedCategories = Array.from(
        new Set(matchedBooks.map((b) => b.category).filter(Boolean))
      );

      if (matchedCategories.length === 0) return;

      lastTrackedQuery.current = q;

      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
        let res;
        try {
          res = await fetch(`${apiUrl}/books/track-search`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ categories: matchedCategories }),
          });
        } catch {
          res = await fetch("http://localhost:5001/books/track-search", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ categories: matchedCategories }),
          });
        }

        if (res.ok) {
          const result = await res.json();
          if (Array.isArray(result.data)) {
            setCategoryStats(result.data);
          }
        }
      } catch (err) {
        console.error("Error tracking search:", err);
      }
    }, 700);

    return () => clearTimeout(timer);
  }, [searchTerm, books]);

  // "All" is always default; only the most-searched categories appear next to it
  const categories = useMemo(() => {
    const searched = categoryStats
      .filter((s) => s.category && s.searchCount > 0)
      .map((s) => ({ name: s.category, count: s.searchCount }));
    return [{ name: "All", count: null }, ...searched];
  }, [categoryStats]);

  const filteredBooks = useMemo(() => {
    let result = [...books];

    if (selectedCategory && selectedCategory !== "All") {
      result = result.filter(
        (b) => b.category?.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase().trim();
      result = result.filter(
        (b) =>
          b.title?.toLowerCase().includes(q) ||
          b.author?.toLowerCase().includes(q) ||
          b.category?.toLowerCase().includes(q)
      );
    }

    if (sortBy === "title-asc") {
      result.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
    } else if (sortBy === "stock-desc") {
      result.sort((a, b) => Number(b.stock ?? 0) - Number(a.stock ?? 0));
    } else if (sortBy === "rating-desc" || sortBy === "default") {
      result.sort((a, b) => {
        const aHasClientRating = Number(a.ratingCount || 0) > 0 ? 1 : 0;
        const bHasClientRating = Number(b.ratingCount || 0) > 0 ? 1 : 0;
        if (bHasClientRating !== aHasClientRating) {
          return bHasClientRating - aHasClientRating;
        }
        const ratingDiff = Number(b.rating || 0) - Number(a.rating || 0);
        if (ratingDiff !== 0) return ratingDiff;
        return Number(b.ratingCount || 0) - Number(a.ratingCount || 0);
      });
    }

    return result;
  }, [books, selectedCategory, searchTerm, sortBy]);

  const isDefaultTopView =
    !searchTerm.trim() && selectedCategory === "All" && sortBy === "default";
  const displayedBooks = isDefaultTopView
    ? filteredBooks.slice(0, 12)
    : filteredBooks;

  const handleResetFilters = () => {
    setSearchTerm("");
    setSelectedCategory("All");
    setSortBy("default");
  };

  const hasActiveFilters =
    searchTerm.trim() !== "" || selectedCategory !== "All" || sortBy !== "default";

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-purple-50/70 via-slate-50 to-indigo-50/70 py-12 px-4 sm:px-6 lg:px-8">
      <div className="absolute top-20 left-10 w-80 h-80 bg-purple-300/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-indigo-300/20 rounded-full blur-3xl pointer-events-none" />
      <div className="relative z-10 max-w-7xl mx-auto space-y-8">
        
        <div className="text-center space-y-2">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            Books <span className="text-purple-600">Item</span>
          </h1>
          <p className="text-slate-500 text-sm">
            Explore and filter books directly from our library database.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-sm space-y-5">
          
          <div className="flex flex-col md:flex-row items-center gap-4">
            
            <div className="relative flex-1 w-full">
              <HiSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search by book title or author..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-10 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 transition"
                  title="Clear search"
                >
                  <HiX className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="w-full md:w-56 shrink-0">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition cursor-pointer"
              >
                <option value="default">Sort by: Default</option>
                <option value="title-asc">Title: A to Z</option>
                <option value="stock-desc">Availability: Most Copies</option>
                <option value="rating-desc">Rating: High to Low</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                onClick={handleResetFilters}
                className="px-4 py-3 rounded-2xl bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <HiRefresh className="w-4 h-4" />
                <span>Reset</span>
              </button>
            )}

          </div>

          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-1">
              Category:
            </span>
            {categories.map((cat) => {
              const active = selectedCategory.toLowerCase() === cat.name.toLowerCase();
              return (
                <button
                  key={cat.name}
                  onClick={() => setSelectedCategory(cat.name)}
                  className={`px-4 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    active
                      ? "bg-purple-600 text-white shadow-sm"
                      : "bg-slate-100 hover:bg-slate-200 text-slate-600"
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>

        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 px-2 text-xs font-semibold text-slate-500">
          <span>
            Showing <strong className="text-slate-800">{displayedBooks.length}</strong> of {books.length} books
            {isDefaultTopView && books.length > 12 ? " (Top client-rated — search to view all)" : ""}
          </span>
          {selectedCategory !== "All" && (
            <span className="text-purple-600">Category: {selectedCategory}</span>
          )}
        </div>

        {loading && (
          <div className="flex justify-center items-center py-20">
            <div className="w-10 h-10 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" />
          </div>
        )}

        {error && (
          <div className="max-w-md mx-auto text-center p-6 bg-white rounded-2xl shadow-sm border border-red-100 text-red-600 text-sm">
            {error}
          </div>
        )}

        {!loading && !error && displayedBooks.length === 0 && (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-sm max-w-md mx-auto space-y-4">
            <div className="w-14 h-14 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center mx-auto text-2xl font-bold">
              🔍
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-slate-800 text-lg">No Books Found</h3>
              <p className="text-xs text-slate-500">
                No books match your current search and filter criteria.
              </p>
            </div>
            <button
              onClick={handleResetFilters}
              className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow transition cursor-pointer"
            >
              Clear All Filters
            </button>
          </div>
        )}

        {!loading && !error && displayedBooks.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedBooks.map((book) => (
              <div
                key={book._id || book.title}
                className="group bg-white/45 backdrop-blur-xl rounded-3xl overflow-hidden border border-white/75 shadow-[0_8px_32px_rgba(147,51,234,0.08)] hover:shadow-[0_14px_40px_rgba(147,51,234,0.16)] hover:bg-white/60 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
              >
                <div className="relative w-full h-52 bg-slate-100/70 overflow-hidden">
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
                    <span className="absolute top-3 left-3 px-2.5 py-1 bg-white/75 backdrop-blur-md border border-white/80 rounded-full text-xs font-semibold text-purple-700 shadow-xs">
                      {book.category}
                    </span>
                  )}
                </div>

                <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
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
                        className={`text-xs font-bold px-2 py-0.5 rounded-lg backdrop-blur-sm ${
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
                      className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-500 hover:opacity-95 text-white text-xs font-semibold transition shadow-sm"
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
    </div>
  );
}

export default function BooksItemPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center py-24">
          <div className="w-10 h-10 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" />
        </div>
      }
    >
      <BooksItemContent />
    </Suspense>
  );
}
