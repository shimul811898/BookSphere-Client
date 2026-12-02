"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import AdminDashboard from "@/components/AdminDashboard";
import ImagePickerField from "@/components/ImagePickerField";
import {
  HiOutlineUser,
  HiOutlinePencilAlt,
  HiOutlineX,
  HiOutlineLogout,
  HiOutlineBookOpen,
  HiOutlineCalendar,
  HiOutlineClock,
  HiOutlineLockClosed,
  HiOutlineArrowRight,
  HiOutlineCheckCircle,
  HiStar,
} from "react-icons/hi";
import { FaBookReader } from "react-icons/fa";

const DashboardPage = () => {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editImage, setEditImage] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [profileError, setProfileError] = useState("");

  // Private collected books state
  const [collectedBooks, setCollectedBooks] = useState([]);
  const [loadingBooks, setLoadingBooks] = useState(true);
  const [returningId, setReturningId] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  // Return + Rating modal state
  const [returnModalItem, setReturnModalItem] = useState(null);
  const [returnRating, setReturnRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [returnReview, setReturnReview] = useState("");

  // Filter tabs: "all" | "active" | "returned"
  const [activeTab, setActiveTab] = useState("all");

  const isAdmin = user?.role === "admin" || user?.email === "booksphere@gmail.com";

  const fetchMyBorrows = async () => {
    if (!user?.email || isAdmin) return;
    setLoadingBooks(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      let res;
      try {
        res = await fetch(`${apiUrl}/borrows?email=${encodeURIComponent(user.email)}`);
      } catch {
        res = await fetch(`http://localhost:5001/borrows?email=${encodeURIComponent(user.email)}`);
      }

      if (res.ok) {
        const data = await res.json();
        setCollectedBooks(Array.isArray(data) ? data : []);
      } else {
        setCollectedBooks([]);
      }
    } catch (err) {
      console.error("Failed to load user collected books:", err);
    } finally {
      setLoadingBooks(false);
    }
  };

  useEffect(() => {
    fetchMyBorrows();
  }, [user?.email]);

  const handleOpenReturnModal = (item) => {
    setReturnModalItem(item);
    setReturnRating(5);
    setHoverRating(0);
    setReturnReview("");
  };

  const handleReturnBook = async (e) => {
    if (e) e.preventDefault();
    if (!returnModalItem) return;

    const borrowId = returnModalItem._id;
    setReturningId(borrowId);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      let res;
      const payload = {
        userEmail: user?.email,
        userImage: user?.image || "",
        rating: returnRating,
        review: returnReview.trim(),
      };

      try {
        res = await fetch(`${apiUrl}/borrows/${borrowId}/return`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } catch {
        res = await fetch(`http://localhost:5001/borrows/${borrowId}/return`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      const result = await res.json();
      if (res.ok) {
        setReturnModalItem(null);
        const feeText = result.lateFee > 0 ? ` (Late Fee: ৳${result.lateFee})` : "";
        setToastMessage(`Book returned with ★ ${returnRating}/5 rating!${feeText}`);
        setTimeout(() => setToastMessage(null), 4000);
        await fetchMyBorrows();
      } else {
        alert(result.message || "Failed to return book");
      }
    } catch (err) {
      console.error("Return error:", err);
      alert("Error contacting server to return book.");
    } finally {
      setReturningId(null);
    }
  };

  const handleOpenEdit = () => {
    setEditName(user?.name || "");
    setEditImage(user?.image || "");
    setProfileError("");
    setIsEditModalOpen(true);
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileError("");
    setIsUpdating(true);

    try {
      if (typeof authClient.updateUser === "function") {
        const res = await authClient.updateUser({
          name: editName,
          image: editImage,
        });
        if (res?.error) {
          setProfileError(res.error.message || "Failed to update profile. Please try again.");
          return;
        }
      }
      setIsEditModalOpen(false);
      setToastMessage("Profile updated successfully!");
      setTimeout(() => {
        window.location.reload();
      }, 600);
    } catch (err) {
      console.error(err);
      setProfileError("Failed to update profile. Please try again.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleLogout = async () => {
    try {
      await authClient.signOut();
      window.location.href = "/";
    } catch (err) {
      console.error(err);
    }
  };

  const LATE_FEE_PER_DAY = 20;

  const getBorrowFeeInfo = (item) => {
    if (typeof item.lateFee === "number" && typeof item.overdueDays === "number") {
      return { overdueDays: item.overdueDays, lateFee: item.lateFee };
    }
    const todayStr = new Date().toISOString().split("T")[0];
    const refDate = item.status === "Returned" ? item.returnedAt || todayStr : todayStr;
    if (!item.returnDate || item.returnDate >= refDate) {
      return { overdueDays: 0, lateFee: 0 };
    }
    const diffMs = new Date(refDate).getTime() - new Date(item.returnDate).getTime();
    const overdueDays = Math.max(1, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
    return { overdueDays, lateFee: overdueDays * LATE_FEE_PER_DAY };
  };

  // Filtered books
  const activeBorrows = collectedBooks.filter((b) => b.status !== "Returned");
  const returnedBorrows = collectedBooks.filter((b) => b.status === "Returned");
  const overdueBorrows = activeBorrows.filter((b) => getBorrowFeeInfo(b).overdueDays > 0);
  const totalPendingFee = overdueBorrows.reduce((sum, b) => sum + getBorrowFeeInfo(b).lateFee, 0);

  const displayedBooks =
    activeTab === "active"
      ? activeBorrows
      : activeTab === "returned"
      ? returnedBorrows
      : collectedBooks;

  if (!isPending && user && isAdmin) {
    return <AdminDashboard user={user} />;
  }

  return (
    <div className="min-h-screen bg-slate-50/70 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Toast Notification */}
        {toastMessage && (
          <div className="fixed top-6 right-6 z-50 p-4 bg-emerald-600 text-white rounded-2xl shadow-xl flex items-center gap-2 text-sm font-bold animate-fadeIn">
            <HiOutlineCheckCircle className="w-5 h-5 text-emerald-200" />
            <span>{toastMessage}</span>
          </div>
        )}

        {isPending ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-3">
            <div className="w-12 h-12 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" />
            <p className="text-slate-500 font-medium text-sm">Loading your dashboard...</p>
          </div>
        ) : !user ? (
          <div className="max-w-md mx-auto my-16 bg-white p-8 sm:p-10 rounded-3xl shadow-xl border border-slate-100 text-center space-y-5">
            <div className="w-16 h-16 bg-purple-100 text-purple-600 rounded-2xl flex items-center justify-center mx-auto text-2xl">
              <HiOutlineUser />
            </div>
            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-slate-800">Sign in Required</h2>
              <p className="text-slate-500 text-sm">
                Please sign in to access your BookSphere dashboard and view your collected books.
              </p>
            </div>
            <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/login"
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 via-purple-500 to-purple-400 text-white font-bold shadow-md hover:opacity-95 transition cursor-pointer"
              >
                Sign In
              </Link>
              <Link
                href="/"
                className="px-6 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 transition cursor-pointer"
              >
                Go Home
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Top User Profile Banner */}
            <div className="relative overflow-hidden bg-gradient-to-r from-purple-600 via-purple-500 to-purple-400 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
              <div className="absolute -top-16 -right-16 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
              <div className="absolute -bottom-16 -left-16 w-64 h-64 bg-purple-900/20 rounded-full blur-2xl pointer-events-none" />

              <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
                
                <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
                  {user.image ? (
                    <Image
                      src={user.image}
                      alt={user.name || "User Avatar"}
                      width={90}
                      height={90}
                      unoptimized
                      className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border-2 border-white/40 shadow-lg object-cover"
                    />
                  ) : (
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white/20 backdrop-blur-md text-white font-extrabold text-3xl flex items-center justify-center border-2 border-white/40 shadow-lg">
                      {user.name?.[0]?.toUpperCase() || "U"}
                    </div>
                  )}

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                      <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                        {user.name}
                      </h1>
                      <span className="px-3 py-0.5 rounded-full text-xs font-semibold bg-white/20 backdrop-blur-md border border-white/30 text-yellow-200">
                        Library Member
                      </span>
                    </div>
                    <p className="text-purple-100 text-sm">{user.email}</p>
                    <p className="text-purple-200 text-xs pt-1 flex items-center justify-center sm:justify-start gap-1">
                      <FaBookReader className="inline" /> Welcome back to your reading sanctuary!
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={handleOpenEdit}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-purple-700 font-bold text-sm shadow hover:bg-purple-50 transition active:scale-95 cursor-pointer"
                  >
                    <HiOutlinePencilAlt className="w-4 h-4" />
                    <span>Edit Profile</span>
                  </button>

                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white font-semibold text-sm backdrop-blur-md transition cursor-pointer"
                    title="Logout"
                  >
                    <HiOutlineLogout className="w-4 h-4" />
                    <span className="hidden sm:inline">Logout</span>
                  </button>
                </div>

              </div>
            </div>

            {/* Private Collected Books Section */}
            <div className="space-y-6">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <HiOutlineBookOpen className="w-6 h-6 text-purple-600" />
                    <h2 className="text-xl sm:text-2xl font-bold text-slate-800">
                      My Collected Books
                    </h2>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                    <HiOutlineLockClosed className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Library Account ({user.email}) &bull; duplicate borrowings are prevented</span>
                  </p>
                </div>

                <Link
                  href="/books"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-600 hover:text-purple-800 transition"
                >
                  <span>Browse More Books</span>
                  <HiOutlineArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Overdue Late Fee Warning */}
              {overdueBorrows.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-xl bg-red-100 text-red-600 shrink-0">
                      <HiOutlineClock className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-red-800">
                        Late Return Fee Applicable ({overdueBorrows.length} overdue {overdueBorrows.length === 1 ? "book" : "books"})
                      </p>
                      <p className="text-xs text-red-700 mt-0.5">
                        Books kept past the due date incur ৳{LATE_FEE_PER_DAY}/day. Return soon to stop additional fees.
                      </p>
                    </div>
                  </div>
                  <div className="px-4 py-2 rounded-xl bg-white border border-red-200 text-center shrink-0">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-red-500">Pending Late Fee</p>
                    <p className="text-lg font-extrabold text-red-700">৳{totalPendingFee}</p>
                  </div>
                </div>
              )}

              {/* Filter Tabs */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setActiveTab("all")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    activeTab === "all"
                      ? "bg-purple-600 text-white shadow"
                      : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
                  }`}
                >
                  All ({collectedBooks.length})
                </button>
                <button
                  onClick={() => setActiveTab("active")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    activeTab === "active"
                      ? "bg-purple-600 text-white shadow"
                      : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
                  }`}
                >
                  Currently Borrowed ({activeBorrows.length})
                </button>
                <button
                  onClick={() => setActiveTab("returned")}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    activeTab === "returned"
                      ? "bg-purple-600 text-white shadow"
                      : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
                  }`}
                >
                  Returned ({returnedBorrows.length})
                </button>
              </div>

              {/* Loading State */}
              {loadingBooks ? (
                <div className="flex justify-center items-center py-16">
                  <div className="w-8 h-8 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" />
                </div>
              ) : displayedBooks.length === 0 ? (
                /* Empty State */
                <div className="bg-white rounded-3xl p-10 border border-slate-100 shadow-sm text-center space-y-3 max-w-lg mx-auto">
                  <div className="w-14 h-14 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center mx-auto text-2xl">
                    <HiOutlineBookOpen />
                  </div>
                  <h3 className="font-bold text-slate-800 text-lg">
                    {activeTab === "returned" ? "No Returned Books" : "No Books Found"}
                  </h3>
                  <p className="text-slate-500 text-xs">
                    {activeTab === "active"
                      ? "You currently have no active borrowed books. All books are returned!"
                      : "You have not collected any books in this category."}
                  </p>
                  <div className="pt-2">
                    <Link
                      href="/books"
                      className="inline-block px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow transition"
                    >
                      Browse Books Item
                    </Link>
                  </div>
                </div>
              ) : (
                /* Collected Books Grid */
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {displayedBooks.map((item) => {
                    const isReturned = item.status === "Returned";
                    const { overdueDays, lateFee } = getBorrowFeeInfo(item);
                    const isOverdue = !isReturned && overdueDays > 0;

                    return (
                      <div
                        key={item._id}
                        className={`bg-white rounded-2xl p-5 border shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-4 ${
                          isReturned
                            ? "border-slate-200 bg-slate-50/50 opacity-85"
                            : isOverdue
                            ? "border-red-200 bg-red-50/20"
                            : "border-slate-100"
                        }`}
                      >
                        <div className="flex gap-4 items-start">
                          {/* Book Image */}
                          <div className="relative w-20 h-28 bg-slate-100 rounded-xl overflow-hidden shrink-0 border border-slate-200">
                            {item.bookImage ? (
                              <Image
                                src={item.bookImage}
                                alt={item.bookTitle || "Book"}
                                fill
                                unoptimized
                                className="object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-slate-400 text-[10px] text-center p-1">
                                No Cover
                              </div>
                            )}
                          </div>

                          {/* Title and details */}
                          <div className="space-y-1.5 flex-1">
                            <span
                              className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                                isReturned
                                  ? "bg-slate-200 text-slate-700"
                                  : isOverdue
                                  ? "bg-red-100 text-red-700"
                                  : "bg-emerald-100 text-emerald-800"
                              }`}
                            >
                              {isReturned
                                ? "Returned"
                                : isOverdue
                                ? `Overdue (${overdueDays}d)`
                                : "Active Borrow"}
                            </span>
                            <h4 className="font-bold text-slate-800 text-sm line-clamp-2" title={item.bookTitle}>
                              {item.bookTitle}
                            </h4>
                            {item.memberId && (
                              <p className="text-[11px] text-slate-500">
                                ID: <span className="font-semibold text-slate-700">{item.memberId}</span>
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Dates Box */}
                        <div className="p-3 bg-purple-50/60 rounded-xl border border-purple-100 space-y-1.5 text-xs">
                          <div className="flex items-center justify-between text-slate-600">
                            <span className="flex items-center gap-1 text-[11px]">
                              <HiOutlineCalendar className="w-3.5 h-3.5 text-purple-600" />
                              Collected:
                            </span>
                            <span className="font-semibold text-slate-800">{item.borrowDate}</span>
                          </div>

                          {isReturned ? (
                            <div className="space-y-1 pt-1 border-t border-purple-200/60">
                              <div className="flex items-center justify-between text-emerald-700 font-semibold">
                                <span className="flex items-center gap-1 text-[11px]">
                                  <HiOutlineCheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                                  Returned:
                                </span>
                                <span className="text-xs font-bold">{item.returnedAt || "Completed"}</span>
                              </div>
                              {lateFee > 0 && (
                                <div className="flex items-center justify-between text-red-600 font-semibold">
                                  <span className="text-[11px]">Late Fee ({overdueDays}d late):</span>
                                  <span className="text-xs font-bold">৳{lateFee}</span>
                                </div>
                              )}
                              {item.userRating && (
                                <div className="flex items-center justify-between text-amber-600 font-semibold">
                                  <span className="text-[11px]">Your Rating:</span>
                                  <span className="text-xs font-bold">★ {item.userRating} / 5</span>
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="space-y-1.5 pt-1 border-t border-purple-200/60">
                              <div className="flex items-center justify-between">
                                <span className="flex items-center gap-1 text-[11px] font-bold text-purple-900">
                                  <HiOutlineClock className="w-3.5 h-3.5 text-red-500" />
                                  Return By:
                                </span>
                                <span className="font-extrabold text-red-600 bg-white px-2 py-0.5 rounded border border-red-200 shadow-2xs">
                                  {item.returnDate}
                                </span>
                              </div>
                              {isOverdue ? (
                                <div className="flex items-center justify-between bg-red-100/80 text-red-700 px-2.5 py-1 rounded-lg">
                                  <span className="text-[11px] font-bold">
                                    Late Fee ({overdueDays}d × ৳{LATE_FEE_PER_DAY}):
                                  </span>
                                  <span className="text-xs font-extrabold">৳{lateFee}</span>
                                </div>
                              ) : (
                                <p className="text-[10px] text-slate-500 text-right">
                                  Late fee: ৳{LATE_FEE_PER_DAY}/day after due date
                                </p>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Actions: Return Book or View Details */}
                        <div className="pt-2 flex items-center justify-between gap-2 border-t border-slate-100">
                          {item.bookId ? (
                            <Link
                              href={`/books/${item.bookId}`}
                              className="text-xs font-semibold text-purple-600 hover:text-purple-800 transition"
                            >
                              View Book &rarr;
                            </Link>
                          ) : <span />}

                          {!isReturned ? (
                            <button
                              onClick={() => handleOpenReturnModal(item)}
                              disabled={returningId === item._id}
                              className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition active:scale-95 disabled:opacity-50 cursor-pointer"
                            >
                              {returningId === item._id ? "Returning..." : "Return Book"}
                            </button>
                          ) : (
                            item.bookId && (
                              <Link
                                href={`/books/${item.bookId}`}
                                className="px-3.5 py-1.5 rounded-lg bg-purple-100 hover:bg-purple-200 text-purple-700 font-bold text-xs transition"
                              >
                                Borrow Again &rarr;
                              </Link>
                            )
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}

      </div>

      {/* Edit Profile Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 sm:p-8 shadow-2xl border border-slate-100 space-y-5 relative">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">Update Profile</h3>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                <HiOutlineX className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              {profileError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-semibold">
                  {profileError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                  placeholder="Enter your name"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm text-slate-800"
                />
              </div>

              <ImagePickerField
                label="Profile Photo (Gallery or URL)"
                value={editImage}
                onChange={setEditImage}
                preset="avatar"
                previewShape="circle"
                urlPlaceholder="https://example.com/avatar.jpg"
              />

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 font-semibold text-sm hover:bg-slate-100 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 via-purple-500 to-purple-400 text-white font-bold text-sm shadow hover:opacity-95 transition disabled:opacity-50 cursor-pointer"
                >
                  {isUpdating ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Return & Rate Book Modal */}
      {returnModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 sm:p-8 shadow-2xl border border-slate-100 space-y-5 relative">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Return & Rate Book</h3>
                <p className="text-xs text-slate-500 line-clamp-1">{returnModalItem.bookTitle}</p>
              </div>
              <button
                onClick={() => setReturnModalItem(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                <HiOutlineX className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleReturnBook} className="space-y-5">
              {getBorrowFeeInfo(returnModalItem).lateFee > 0 && (
                <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">Overdue Late Fee</span>
                    <span className="text-sm font-extrabold text-red-700">
                      ৳{getBorrowFeeInfo(returnModalItem).lateFee}
                    </span>
                  </div>
                  <p className="text-[11px] text-red-700">
                    Due date was <span className="font-bold">{returnModalItem.returnDate}</span> (
                    {getBorrowFeeInfo(returnModalItem).overdueDays} day(s) overdue @ ৳{LATE_FEE_PER_DAY}/day).
                  </p>
                </div>
              )}

              <div className="text-center space-y-3 py-2">
                <p className="text-sm font-semibold text-slate-700">
                  How would you rate this book?
                </p>

                <div className="flex items-center justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = star <= (hoverRating || returnRating);
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReturnRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="p-1 transition-transform hover:scale-110 cursor-pointer focus:outline-none"
                        aria-label={`Rate ${star} stars`}
                      >
                        <HiStar
                          className={`w-9 h-9 transition-colors ${
                            active ? "text-amber-400" : "text-slate-200"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                <p className="text-xs font-bold text-amber-600">
                  Selected Rating: ★ {returnRating} / 5
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Write a Review (Optional - shown on Home Page)
                </label>
                <textarea
                  rows={3}
                  value={returnReview}
                  onChange={(e) => setReturnReview(e.target.value)}
                  placeholder="Share your reading experience with other BookSphere members..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 text-xs text-slate-800 resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setReturnModalItem(null)}
                  className="px-4 py-2 rounded-xl text-slate-600 font-semibold text-sm hover:bg-slate-100 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={returningId === returnModalItem._id}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow transition disabled:opacity-50 cursor-pointer"
                >
                  {returningId === returnModalItem._id ? "Submitting..." : "Confirm Return & Rate"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default DashboardPage;
