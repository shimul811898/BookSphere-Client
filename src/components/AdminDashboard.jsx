"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import { authClient } from "@/lib/auth-client";
import {
  UserPlus,
  Users,
  BookPlus,
  Library,
  BookUp,
  BookDown,
  History,
  UserCog,
  MessageSquareQuote,
  Eye,
  EyeOff,
  Gauge,
  User,
  ArrowLeft,
  Trash2,
  CheckCircle2,
  BookOpen,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

async function apiFetch(path, options = {}) {
  try {
    const res = await fetch(`${API_URL}${path}`, options);
    return res;
  } catch {
    return await fetch(`http://localhost:5001${path}`, options);
  }
}

export default function AdminDashboard({ user }) {
  const [activeSection, setActiveSection] = useState("dashboard");
  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);
  const [borrows, setBorrows] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState(null);

  // Edit Profile form
  const [editName, setEditName] = useState(user?.name || "");
  const [editImage, setEditImage] = useState(user?.image || "");

  // Add Member form
  const [memberForm, setMemberForm] = useState({
    name: "",
    email: "",
    phone: "",
    memberId: "",
    department: "",
  });

  // Add Book form
  const [bookForm, setBookForm] = useState({
    title: "",
    author: "",
    category: "Programming",
    stock: "10",
    rating: "4.8",
    image: "",
    description: "",
  });

  const showNotice = (type, text) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 3500);
  };

  const loadBooks = async () => {
    setLoading(true);
    try {
      const res = await apiFetch("/books");
      if (res.ok) setBooks(await res.json());
    } finally {
      setLoading(false);
    }
  };

  const loadMembers = async () => {
    setLoading(true);
    try {
      const res = await apiFetch("/admin/members");
      if (res.ok) setMembers(await res.json());
    } finally {
      setLoading(false);
    }
  };

  const loadBorrows = async () => {
    setLoading(true);
    try {
      const res = await apiFetch("/admin/borrows");
      if (res.ok) setBorrows(await res.json());
    } finally {
      setLoading(false);
    }
  };

  const loadReviews = async () => {
    setLoading(true);
    try {
      const res = await apiFetch("/admin/reviews");
      if (res.ok) setReviews(await res.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeSection === "view-books") loadBooks();
    if (activeSection === "view-members") loadMembers();
    if (
      activeSection === "issued-books" ||
      activeSection === "returned-books" ||
      activeSection === "book-history"
    ) {
      loadBorrows();
    }
    if (activeSection === "user-reviews") loadReviews();
    if (activeSection === "edit-profile") {
      setEditName(user?.name || "");
      setEditImage(user?.image || "");
    }
  }, [activeSection, user?.name, user?.image]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (typeof authClient.updateUser === "function") {
        await authClient.updateUser({
          name: editName,
          image: editImage,
        });
      }
      showNotice("success", "Admin profile updated successfully!");
      setTimeout(() => {
        window.location.reload();
      }, 800);
    } catch (err) {
      console.error(err);
      showNotice("error", "Failed to update profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiFetch("/admin/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(memberForm),
      });
      const data = await res.json();
      if (res.ok) {
        showNotice("success", "Member added successfully!");
        setMemberForm({ name: "", email: "", phone: "", memberId: "", department: "" });
      } else {
        showNotice("error", data.message || "Failed to add member");
      }
    } catch {
      showNotice("error", "Server connection error");
    } finally {
      setLoading(false);
    }
  };

  const handleAddBook = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiFetch("/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookForm),
      });
      const data = await res.json();
      if (res.ok) {
        showNotice("success", "Book added to library successfully!");
        setBookForm({
          title: "",
          author: "",
          category: "Programming",
          stock: "10",
          rating: "4.8",
          image: "",
          description: "",
        });
      } else {
        showNotice("error", data.message || "Failed to add book");
      }
    } catch {
      showNotice("error", "Server connection error");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBook = async (id) => {
    try {
      const res = await apiFetch(`/books/${id}`, { method: "DELETE" });
      if (res.ok) {
        showNotice("success", "Book deleted successfully");
        loadBooks();
      }
    } catch {
      showNotice("error", "Failed to delete book");
    }
  };

  const handleMarkReturned = async (id) => {
    try {
      const res = await apiFetch(`/borrows/${id}/return`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      if (res.ok) {
        showNotice("success", "Book marked as returned!");
        loadBorrows();
      }
    } catch {
      showNotice("error", "Failed to return book");
    }
  };

  const handleToggleReviewVisibility = async (reviewItem) => {
    const nextVisible = reviewItem.showOnHome === false ? true : false;
    try {
      const res = await apiFetch(`/admin/reviews/${reviewItem._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ showOnHome: nextVisible }),
      });
      if (res.ok) {
        showNotice(
          "success",
          nextVisible
            ? "Review is now visible on Home Page!"
            : "Review hidden from Home Page."
        );
        loadReviews();
      }
    } catch {
      showNotice("error", "Failed to update review visibility");
    }
  };

  const handleDeleteReview = async (id) => {
    try {
      const res = await apiFetch(`/admin/reviews/${id}`, { method: "DELETE" });
      if (res.ok) {
        showNotice("success", "Review deleted successfully");
        loadReviews();
      }
    } catch {
      showNotice("error", "Failed to delete review");
    }
  };

  const tiles = [
    {
      id: "add-members",
      title: "Add Members",
      bg: "bg-[#9c9ee0] hover:bg-[#8e90d8]",
      icon: UserPlus,
    },
    {
      id: "view-members",
      title: "View Members",
      bg: "bg-[#6fd952] hover:bg-[#61ca44]",
      icon: Users,
    },
    {
      id: "add-books",
      title: "Add Books",
      bg: "bg-[#c6d11e] hover:bg-[#b8c215]",
      icon: BookPlus,
    },
    {
      id: "view-books",
      title: "View Books",
      bg: "bg-[#f17b51] hover:bg-[#e56d42]",
      icon: Library,
    },
    {
      id: "issued-books",
      title: "Issued Books",
      bg: "bg-[#da534f] hover:bg-[#cb4541]",
      icon: BookUp,
    },
    {
      id: "returned-books",
      title: "Returned Books",
      bg: "bg-[#7c7b84] hover:bg-[#6e6d76]",
      icon: BookDown,
    },
    {
      id: "book-history",
      title: "Book History",
      bg: "bg-[#5f7b67] hover:bg-[#526d5a]",
      icon: History,
    },
    {
      id: "edit-profile",
      title: "Edit Profile",
      bg: "bg-[#7b9263] hover:bg-[#6d8356]",
      icon: UserCog,
    },
    {
      id: "user-reviews",
      title: "User Reviews",
      bg: "bg-[#ce30a5] hover:bg-[#bc2695]",
      icon: MessageSquareQuote,
    },
  ];

  const sectionLabelMap = {
    dashboard: "Dashboard",
    "add-members": "Add Members",
    "view-members": "View Members",
    "add-books": "Add Books",
    "view-books": "View Books",
    "issued-books": "Issued Books",
    "returned-books": "Returned Books",
    "book-history": "Book History",
    "edit-profile": "Edit Profile",
    "user-reviews": "User Reviews",
  };

  const issuedList = borrows.filter((b) => b.status !== "Returned");
  const returnedList = borrows.filter((b) => b.status === "Returned");

  return (
    <div className="min-h-screen bg-[#e6e6e6] py-6 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Top Bar matching reference design */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-2">
          {/* Left: Dashboard Title */}
          <div className="flex items-center gap-2 text-[#6b3fa0] font-bold text-lg">
            <Gauge className="w-5 h-5" />
            <span>{sectionLabelMap[activeSection] || "Dashboard"}</span>
          </div>

          {/* Center: Welcome */}
          <div className="text-center select-none">
            <p className="text-2xl sm:text-3xl font-serif italic text-[#c4b5d6] leading-none -mb-2">
              BookSphere
            </p>
            <h1 className="text-xl sm:text-2xl font-bold tracking-[0.2em] text-[#6b3fa0]">
              WELCOME
            </h1>
          </div>

          {/* Right: Breadcrumb */}
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#6b3fa0]">
            <User className="w-3.5 h-3.5" />
            <span>Admin</span>
            <span>&gt;</span>
            <Gauge className="w-3.5 h-3.5" />
            <span>{sectionLabelMap[activeSection] || "Dashboard"}</span>
          </div>
        </div>

        {/* Notice Banner */}
        {notice && (
          <div
            className={`p-3.5 rounded-xl text-sm font-semibold flex items-center gap-2 shadow-sm ${
              notice.type === "success"
                ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                : "bg-red-100 text-red-800 border border-red-200"
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{notice.text}</span>
          </div>
        )}

        {/* Main Tiles Grid */}
        {activeSection === "dashboard" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {tiles.map((tile) => {
              const Icon = tile.icon;
              return (
                <button
                  key={tile.id}
                  onClick={() => setActiveSection(tile.id)}
                  className={`${tile.bg} relative overflow-hidden h-44 sm:h-48 p-6 text-left shadow-md border border-black/10 transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 active:scale-[0.99] cursor-pointer flex items-end`}
                >
                  <span className="relative z-10 text-white font-bold text-xl sm:text-2xl tracking-tight">
                    {tile.title}
                  </span>
                  <Icon
                    strokeWidth={1.6}
                    className="absolute right-6 top-1/2 -translate-y-1/2 w-28 h-28 sm:w-32 sm:h-32 text-black/20 pointer-events-none"
                  />
                </button>
              );
            })}
          </div>
        ) : (
          /* Sub-Section Panel */
          <div className="bg-white rounded-2xl shadow-md border border-slate-200 p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <button
                onClick={() => setActiveSection("dashboard")}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#6b3fa0] hover:bg-[#593287] text-white text-xs font-bold transition cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Admin Dashboard</span>
              </button>
              <span className="text-xs font-semibold text-slate-500">
                Logged in as: <strong className="text-slate-800">{user?.email}</strong>
              </span>
            </div>

            {/* ADD MEMBERS */}
            {activeSection === "add-members" && (
              <form onSubmit={handleAddMember} className="max-w-xl space-y-4">
                <h2 className="text-xl font-bold text-slate-800">Add New Library Member</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={memberForm.name}
                      onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
                      placeholder="e.g. Rahim Uddin"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Email *</label>
                    <input
                      type="email"
                      required
                      value={memberForm.email}
                      onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })}
                      placeholder="member@gmail.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Phone</label>
                    <input
                      type="tel"
                      value={memberForm.phone}
                      onChange={(e) => setMemberForm({ ...memberForm, phone: e.target.value })}
                      placeholder="017XXXXXXXX"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Member ID</label>
                    <input
                      type="text"
                      value={memberForm.memberId}
                      onChange={(e) => setMemberForm({ ...memberForm, memberId: e.target.value })}
                      placeholder="LIB-2026-01"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Department</label>
                  <input
                    type="text"
                    value={memberForm.department}
                    onChange={(e) => setMemberForm({ ...memberForm, department: e.target.value })}
                    placeholder="e.g. Computer Science"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2.5 rounded-xl bg-[#6b3fa0] hover:bg-[#593287] text-white font-bold text-sm cursor-pointer disabled:opacity-50"
                >
                  {loading ? "Adding..." : "Add Member"}
                </button>
              </form>
            )}

            {/* VIEW MEMBERS */}
            {activeSection === "view-members" && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-slate-800">All Members ({members.length})</h2>
                {loading ? (
                  <p className="text-sm text-slate-500">Loading members...</p>
                ) : members.length === 0 ? (
                  <p className="text-sm text-slate-500">No members found.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500 text-xs uppercase">
                          <th className="py-3 px-3">Name</th>
                          <th className="py-3 px-3">Email</th>
                          <th className="py-3 px-3">Member ID</th>
                          <th className="py-3 px-3">Phone</th>
                          <th className="py-3 px-3">Type</th>
                        </tr>
                      </thead>
                      <tbody>
                        {members.map((m) => (
                          <tr key={m._id} className="border-b border-slate-100 hover:bg-slate-50">
                            <td className="py-3 px-3 font-semibold text-slate-800">{m.name}</td>
                            <td className="py-3 px-3 text-slate-600">{m.email}</td>
                            <td className="py-3 px-3 text-purple-700 font-semibold">{m.memberId}</td>
                            <td className="py-3 px-3 text-slate-600">{m.phone || "-"}</td>
                            <td className="py-3 px-3">
                              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
                                {m.source}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* ADD BOOKS */}
            {activeSection === "add-books" && (
              <form onSubmit={handleAddBook} className="max-w-2xl space-y-4">
                <h2 className="text-xl font-bold text-slate-800">Add New Book</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Book Title *</label>
                    <input
                      type="text"
                      required
                      value={bookForm.title}
                      onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
                      placeholder="Enter book title"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Author *</label>
                    <input
                      type="text"
                      required
                      value={bookForm.author}
                      onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
                      placeholder="Author name"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                    <select
                      value={bookForm.category}
                      onChange={(e) => setBookForm({ ...bookForm, category: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800"
                    >
                      <option value="Programming">Programming</option>
                      <option value="Fiction">Fiction</option>
                      <option value="Self-Help">Self-Help</option>
                      <option value="Sci-Fi">Sci-Fi</option>
                      <option value="History">History</option>
                      <option value="General">General</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Rating (1-5)</label>
                    <input
                      type="number"
                      step="0.1"
                      min="1"
                      max="5"
                      value={bookForm.rating}
                      onChange={(e) => setBookForm({ ...bookForm, rating: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Copies / Stock</label>
                    <input
                      type="number"
                      value={bookForm.stock}
                      onChange={(e) => setBookForm({ ...bookForm, stock: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Cover Image URL</label>
                    <input
                      type="url"
                      value={bookForm.image}
                      onChange={(e) => setBookForm({ ...bookForm, image: e.target.value })}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={bookForm.description}
                    onChange={(e) => setBookForm({ ...bookForm, description: e.target.value })}
                    placeholder="Book summary..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2.5 rounded-xl bg-[#6b3fa0] hover:bg-[#593287] text-white font-bold text-sm cursor-pointer disabled:opacity-50"
                >
                  {loading ? "Saving..." : "Add Book"}
                </button>
              </form>
            )}

            {/* VIEW BOOKS */}
            {activeSection === "view-books" && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-slate-800">All Library Books ({books.length})</h2>
                {loading ? (
                  <p className="text-sm text-slate-500">Loading books...</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500 text-xs uppercase">
                          <th className="py-3 px-3">Book</th>
                          <th className="py-3 px-3">Author</th>
                          <th className="py-3 px-3">Category</th>
                          <th className="py-3 px-3">Copies</th>
                          <th className="py-3 px-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {books.map((b) => (
                          <tr key={b._id} className="border-b border-slate-100 hover:bg-slate-50">
                            <td className="py-3 px-3 font-semibold text-slate-800 flex items-center gap-3">
                              {b.image ? (
                                <Image
                                  src={b.image}
                                  alt={b.title}
                                  width={36}
                                  height={48}
                                  unoptimized
                                  className="w-9 h-12 object-cover rounded"
                                />
                              ) : (
                                <BookOpen className="w-6 h-6 text-slate-400" />
                              )}
                              <span className="line-clamp-1">{b.title}</span>
                            </td>
                            <td className="py-3 px-3 text-slate-600">{b.author}</td>
                            <td className="py-3 px-3">
                              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-700">
                                {b.category}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-slate-700">{b.stock ?? "-"}</td>
                            <td className="py-3 px-3 text-right">
                              <button
                                onClick={() => handleDeleteBook(b._id)}
                                className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition cursor-pointer"
                                title="Delete Book"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* ISSUED BOOKS / RETURNED BOOKS / BOOK HISTORY */}
            {(activeSection === "issued-books" ||
              activeSection === "returned-books" ||
              activeSection === "book-history") && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-slate-800">
                  {sectionLabelMap[activeSection]} (
                  {activeSection === "issued-books"
                    ? issuedList.length
                    : activeSection === "returned-books"
                    ? returnedList.length
                    : borrows.length}
                  )
                </h2>
                {loading ? (
                  <p className="text-sm text-slate-500">Loading records...</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500 text-xs uppercase">
                          <th className="py-3 px-3">Book Title</th>
                          <th className="py-3 px-3">Member Name</th>
                          <th className="py-3 px-3">Email</th>
                          <th className="py-3 px-3">Collected</th>
                          <th className="py-3 px-3">Due / Returned</th>
                          <th className="py-3 px-3">Status</th>
                          {activeSection === "issued-books" && <th className="py-3 px-3 text-right">Action</th>}
                        </tr>
                      </thead>
                      <tbody>
                        {(activeSection === "issued-books"
                          ? issuedList
                          : activeSection === "returned-books"
                          ? returnedList
                          : borrows
                        ).map((item) => (
                          <tr key={item._id} className="border-b border-slate-100 hover:bg-slate-50">
                            <td className="py-3 px-3 font-semibold text-slate-800">{item.bookTitle}</td>
                            <td className="py-3 px-3 text-slate-700">{item.userName}</td>
                            <td className="py-3 px-3 text-slate-500 text-xs">{item.userEmail}</td>
                            <td className="py-3 px-3 text-slate-600">{item.borrowDate}</td>
                            <td className="py-3 px-3 font-semibold text-red-600">
                              {item.status === "Returned" ? item.returnedAt || item.returnDate : item.returnDate}
                            </td>
                            <td className="py-3 px-3">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                  item.status === "Returned"
                                    ? "bg-slate-200 text-slate-700"
                                    : "bg-red-100 text-red-700"
                                }`}
                              >
                                {item.status || "Borrowed"}
                              </span>
                            </td>
                            {activeSection === "issued-books" && (
                              <td className="py-3 px-3 text-right">
                                <button
                                  onClick={() => handleMarkReturned(item._id)}
                                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                                >
                                  Mark Returned
                                </button>
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* EDIT PROFILE */}
            {activeSection === "edit-profile" && (
              <form onSubmit={handleUpdateProfile} className="max-w-lg space-y-4">
                <h2 className="text-xl font-bold text-slate-800">Edit Admin Profile</h2>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="Enter admin name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Profile Photo URL
                  </label>
                  <input
                    type="url"
                    value={editImage}
                    onChange={(e) => setEditImage(e.target.value)}
                    placeholder="https://example.com/avatar.jpg"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    disabled
                    value={user?.email || ""}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-sm text-slate-500 cursor-not-allowed"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2.5 rounded-xl bg-[#6b3fa0] hover:bg-[#593287] text-white font-bold text-sm cursor-pointer disabled:opacity-50"
                >
                  {loading ? "Saving..." : "Save Changes"}
                </button>
              </form>
            )}

            {/* USER REVIEWS MANAGEMENT */}
            {activeSection === "user-reviews" && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-800">
                    User Reviews ({reviews.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Control which client reviews are shown on the Home Page or remove unwanted reviews.
                  </p>
                </div>

                {loading ? (
                  <p className="text-sm text-slate-500">Loading reviews...</p>
                ) : reviews.length === 0 ? (
                  <div className="p-8 bg-slate-50 rounded-2xl border border-slate-200 text-center text-sm text-slate-500">
                    No client reviews submitted yet. When members return a book and write a review, it will appear here.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {reviews.map((rev) => {
                      const isShown = rev.showOnHome !== false;
                      return (
                        <div
                          key={rev._id}
                          className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="space-y-1.5 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              {rev.userImage ? (
                                <Image
                                  src={rev.userImage}
                                  alt={rev.userName || "User"}
                                  width={28}
                                  height={28}
                                  unoptimized
                                  className="w-7 h-7 rounded-full object-cover border border-purple-200"
                                />
                              ) : (
                                <div className="w-7 h-7 rounded-full bg-purple-100 text-purple-700 text-xs font-bold flex items-center justify-center">
                                  {rev.userName?.[0]?.toUpperCase() || "U"}
                                </div>
                              )}
                              <span className="font-bold text-slate-900 text-sm">
                                {rev.userName || "Library Member"}
                              </span>
                              {rev.userEmail && (
                                <span className="text-xs text-slate-400">({rev.userEmail})</span>
                              )}
                              {rev.bookTitle && (
                                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-100 text-purple-700">
                                  {rev.bookTitle}
                                </span>
                              )}
                              <span className="text-xs font-bold text-amber-500">
                                ★ {rev.rating || 5} / 5
                              </span>
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                  isShown
                                    ? "bg-emerald-100 text-emerald-700"
                                    : "bg-slate-200 text-slate-600"
                                }`}
                              >
                                {isShown ? "Shown on Home" : "Hidden"}
                              </span>
                            </div>

                            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                              {rev.review}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              onClick={() => handleToggleReviewVisibility(rev)}
                              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                                isShown
                                  ? "bg-amber-100 hover:bg-amber-200 text-amber-800"
                                  : "bg-emerald-600 hover:bg-emerald-700 text-white"
                              }`}
                            >
                              {isShown ? (
                                <>
                                  <EyeOff className="w-3.5 h-3.5" />
                                  <span>Hide from Home</span>
                                </>
                              ) : (
                                <>
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>Show on Home</span>
                                </>
                              )}
                            </button>

                            <button
                              onClick={() => handleDeleteReview(rev._id)}
                              className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition cursor-pointer"
                              title="Delete Review"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
