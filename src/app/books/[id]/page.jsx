"use client";
import React, { useEffect, useState, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import {
  HiOutlineCalendar,
  HiOutlineUser,
  HiOutlineMail,
  HiOutlinePhone,
  HiOutlineIdentification,
  HiOutlineCheckCircle,
  HiOutlineX,
  HiOutlineExclamationCircle,
} from "react-icons/hi";

function BookDetailContent() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id;

  const { data: session, isPending: isSessionPending } = authClient.useSession();
  const currentUser = session?.user;

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [activeBorrow, setActiveBorrow] = useState(null);
  const [previouslyReturned, setPreviouslyReturned] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successData, setSuccessData] = useState(null);
  const [formError, setFormError] = useState(null);

  const today = new Date().toISOString().split("T")[0];
  const defaultReturnDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];

  const [formData, setFormData] = useState({
    userName: "",
    userEmail: "",
    phone: "",
    memberId: "",
    borrowDate: today,
    returnDate: defaultReturnDate,
    notes: "",
  });

  useEffect(() => {
    if (currentUser) {
      setFormData((prev) => ({
        ...prev,
        userName: currentUser.name || prev.userName,
        userEmail: currentUser.email || prev.userEmail,
      }));
    }
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser?.email || !id) return;

    async function checkUserBorrow() {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
        let res;
        try {
          res = await fetch(`${apiUrl}/borrows?email=${encodeURIComponent(currentUser.email)}`);
        } catch {
          res = await fetch(`http://localhost:5001/borrows?email=${encodeURIComponent(currentUser.email)}`);
        }

        if (res.ok) {
          const list = await res.json();
          if (Array.isArray(list)) {
            const currentActive = list.find(
              (b) => String(b.bookId) === String(id) && b.status === "Borrowed"
            );
            const hasReturnedBefore = list.some(
              (b) => String(b.bookId) === String(id) && b.status === "Returned"
            );
            setActiveBorrow(currentActive || null);
            setPreviouslyReturned(!currentActive && hasReturnedBefore);
          }
        }
      } catch (err) {
        console.error("Failed to check existing borrow:", err);
      }
    }

    checkUserBorrow();
  }, [currentUser?.email, id]);

  useEffect(() => {
    async function fetchBookDetail() {
      if (!id) return;
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
        let res;
        try {
          res = await fetch(`${apiUrl}/books/${id}`);
        } catch {
          res = await fetch(`http://localhost:5001/books/${id}`);
        }

        if (!res.ok) {
          throw new Error("Failed to fetch book detail");
        }

        const data = await res.json();
        setBook(data);
      } catch (err) {
        console.error("Error loading book detail:", err);
        setError("Could not load book detail from server.");
      } finally {
        setLoading(false);
      }
    }

    fetchBookDetail();
  }, [id]);

  const handleOpenModal = () => {
    if (isSessionPending) return;
    if (!currentUser) {
      router.push("/login");
      return;
    }
    if (activeBorrow) return;
    setSuccessData(null);
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setFormError(null);
  };

  const handleSubmitBorrow = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      router.push("/login");
      return;
    }
    setSubmitting(true);
    setFormError(null);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const payload = {
        bookId: book?._id,
        bookTitle: book?.title,
        bookImage: book?.image,
        ...formData,
      };

      let res;
      try {
        res = await fetch(`${apiUrl}/borrows`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } catch {
        res = await fetch("http://localhost:5001/borrows", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      const result = await res.json();

      if (res.ok) {
        setSuccessData(result.data || payload);
        setActiveBorrow(result.data || payload);
      } else {
        setFormError(result.message || "Failed to collect book. Please try again.");
      }
    } catch (err) {
      console.error("Borrow error:", err);
      setFormError("Server connection error. Please ensure the server is running.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        
        <div>
          <Link
            href="/books"
            className="inline-flex items-center text-sm font-semibold text-purple-600 hover:text-purple-800 transition"
          >
            &larr; Back to Books Item
          </Link>
        </div>

        {loading && (
          <div className="flex justify-center items-center py-24">
            <div className="w-10 h-10 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" />
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="p-6 bg-white rounded-2xl border border-red-100 text-center text-red-600 text-sm shadow-sm">
            {error}
          </div>
        )}

        {/* Book Details */}
        {!loading && !error && book && (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden p-6 sm:p-8 flex flex-col md:flex-row gap-8 items-start">
            
            <div className="relative w-full md:w-72 h-80 sm:h-96 rounded-xl overflow-hidden bg-slate-100 shrink-0">
              {book.image ? (
                <Image
                  src={book.image}
                  alt={book.title || "Book Cover"}
                  fill
                  unoptimized
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">
                  No Image Available
                </div>
              )}

              {book.category && (
                <span className="absolute top-3 left-3 px-3 py-1 bg-white/90 backdrop-blur-md rounded-full text-xs font-semibold text-purple-700 shadow-sm">
                  {book.category}
                </span>
              )}
            </div>

            {/* Book Info */}
            <div className="space-y-4 flex-1 w-full">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {book.title}
                </h1>
                <p className="text-sm font-medium text-slate-500 mt-1">
                  By <span className="text-slate-800 font-semibold">{book.author || "Unknown"}</span>
                </p>
              </div>

              <div className="flex items-center gap-4 py-2 border-y border-slate-100">
                <div>
                  <span className="text-xs text-slate-400 block font-medium">Availability</span>
                  <span
                    className={`text-lg font-extrabold ${
                      typeof book.stock === "number" && book.stock <= 0
                        ? "text-red-600"
                        : "text-emerald-600"
                    }`}
                  >
                    {typeof book.stock === "number"
                      ? book.stock > 0
                        ? `${book.stock} Copies Available`
                        : "Currently Out of Stock"
                      : "Available in Library"}
                  </span>
                </div>

                {book.rating && (
                  <div className="pl-4 border-l border-slate-100">
                    <span className="text-xs text-slate-400 block font-medium">Rating</span>
                    <span className="text-base font-bold text-amber-500">
                      ★ {Number(book.rating).toFixed(1)} / 5.0
                      {book.ratingCount ? ` (${book.ratingCount})` : ""}
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-1.5 pt-1">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Description
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  {book.description || "No description available for this book."}
                </p>
              </div>

              {activeBorrow ? (
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl space-y-2 animate-fadeIn">
                  <div className="flex items-center gap-2 text-amber-800 font-bold text-sm">
                    <HiOutlineExclamationCircle className="w-5 h-5 text-amber-600 shrink-0" />
                    <span>You already have this book in your collection!</span>
                  </div>
                  <p className="text-xs text-amber-700 leading-relaxed">
                    According to library rules, one member cannot collect the same book twice simultaneously. 
                    Please return your current copy (Due by: <span className="font-bold underline text-red-600">{activeBorrow.returnDate}</span>) before collecting it again.
                  </p>
                  <div className="pt-1">
                    <Link
                      href="/dashboard"
                      className="inline-flex items-center gap-1 text-xs font-bold text-purple-700 hover:text-purple-900 underline"
                    >
                      <span>Manage or Return this book in your Dashboard &rarr;</span>
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="pt-4 space-y-3">
                  {previouslyReturned && (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-semibold flex items-center gap-2">
                      <HiOutlineCheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>You previously returned this book. You can borrow it again now!</span>
                    </div>
                  )}

                  <button
                    onClick={handleOpenModal}
                    disabled={isSessionPending}
                    className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold text-sm shadow-md hover:shadow-lg transition active:scale-95 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    <HiOutlineCalendar className="w-5 h-5" />
                    <span>
                      {!isSessionPending && !currentUser
                        ? "Login to Collect / Borrow Book"
                        : previouslyReturned
                        ? "Borrow This Book Again"
                        : "Collect / Borrow This Book"}
                    </span>
                  </button>
                </div>
              )}

            </div>

          </div>
        )}

      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl w-full max-w-lg p-6 sm:p-8 shadow-2xl border border-slate-100 space-y-5 relative max-h-[92vh] overflow-y-auto">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Library Book Collection
                </h3>
                <p className="text-xs text-slate-500 line-clamp-1">
                  Book: <span className="font-semibold text-purple-700">{book?.title}</span>
                </p>
              </div>
              <button
                onClick={handleCloseModal}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                <HiOutlineX className="w-5 h-5" />
              </button>
            </div>

            {/* Success View */}
            {successData ? (
              <div className="space-y-5 py-4 text-center animate-fadeIn">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-3xl">
                  <HiOutlineCheckCircle />
                </div>

                <div className="space-y-1">
                  <h4 className="text-xl font-bold text-slate-900">
                    Book Collected Successfully!
                  </h4>
                  <p className="text-xs text-slate-500">
                    Your collection record has been saved in the library database.
                  </p>
                </div>

                <div className="p-4 bg-purple-50 rounded-2xl border border-purple-100 text-left space-y-2 text-xs">
                  <div className="flex justify-between py-1 border-b border-purple-100">
                    <span className="text-slate-500">Borrower:</span>
                    <span className="font-bold text-slate-800">{successData.userName}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-purple-100">
                    <span className="text-slate-500">Email:</span>
                    <span className="font-bold text-slate-800">{successData.userEmail}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-purple-100">
                    <span className="text-slate-500">Collection Date:</span>
                    <span className="font-bold text-slate-800">{successData.borrowDate}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500 font-bold text-purple-800">Must Return By:</span>
                    <span className="font-extrabold text-red-600 text-sm">
                      {successData.returnDate}
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleCloseModal}
                  className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm shadow transition cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              /* Borrow Form */
              <form onSubmit={handleSubmitBorrow} className="space-y-4">
                
                {formError && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-semibold">
                    {formError}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                    <HiOutlineUser className="w-4 h-4 text-purple-600" />
                    Borrower Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your full name"
                    value={formData.userName}
                    onChange={(e) => setFormData({ ...formData, userName: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm text-slate-800"
                  />
                </div>

                {/* Email and Phone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                      <HiOutlineMail className="w-4 h-4 text-purple-600" />
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="name@example.com"
                      value={formData.userEmail}
                      onChange={(e) => setFormData({ ...formData, userEmail: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                      <HiOutlinePhone className="w-4 h-4 text-purple-600" />
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. 017XXXXXXXX"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm text-slate-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                    <HiOutlineIdentification className="w-4 h-4 text-purple-600" />
                    Library Member / Student ID (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. LIB-2026-042"
                    value={formData.memberId}
                    onChange={(e) => setFormData({ ...formData, memberId: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm text-slate-800"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-purple-50/60 rounded-2xl border border-purple-100">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Collection Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.borrowDate}
                      onChange={(e) => setFormData({ ...formData, borrowDate: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-purple-200 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-purple-900 mb-1">
                      Return / Due Date *
                    </label>
                    <input
                      type="date"
                      required
                      min={formData.borrowDate || today}
                      value={formData.returnDate}
                      onChange={(e) => setFormData({ ...formData, returnDate: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-purple-300 bg-white text-xs font-bold text-red-600 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Note / Purpose (Optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Research, exam preparation, etc."
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 text-xs text-slate-800"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="px-4 py-2.5 rounded-xl text-slate-600 font-semibold text-xs hover:bg-slate-100 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow hover:opacity-95 transition disabled:opacity-50 cursor-pointer"
                  >
                    {submitting ? "Processing..." : "Confirm & Collect Book"}
                  </button>
                </div>

              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
}

export default function BookDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center py-24">
          <div className="w-10 h-10 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" />
        </div>
      }
    >
      <BookDetailContent />
    </Suspense>
  );
}
